const Order = require("../models/Order");
const Settlement = require("../models/Settlement");
const Job = require("../models/Job");
const { differenceInDays } = require("date-fns");
const { discrepancyQueue } = require("../queues/notificationQueue");

// We will fully implement the queue in Phase 5, but we prep the array here.
// const { discrepancyQueue } = require('../queues/notificationQueue');

const runReconciliation = async () => {
  const jobId = `JOB-${Date.now()}`;
  const job = await Job.create({
    jobId,
    startTime: new Date(),
    status: "IN_PROGRESS",
  });

  let recordsProcessed = 0;
  let discrepanciesFound = 0;
  let discrepanciesToQueue = [];

  try {
    console.log(`[Reconciler] Starting Job: ${jobId}`);

    // --- STEP 1: Process newly uploaded settlements (Rules 1, 2, 3, 5) ---
    const pendingSettlements = await Settlement.find({
      status: "PENDING_REVIEW",
    });

    for (let settlement of pendingSettlements) {
      recordsProcessed++;
      const discrepancies = [];
      const order = await Order.findOne({ awbNumber: settlement.awbNumber });

      if (!order) {
        discrepancies.push("Order Not Found");
      } else {
        // RULE 1: COD Short-remittance (Tolerance: 2% or ₹10, whichever is lower)
        const tolerance = Math.min(order.codAmount * 0.02, 10);
        if (settlement.settledCodAmount < order.codAmount - tolerance) {
          discrepancies.push("COD Short-remittance");
        }

        // RULE 2: Weight Dispute (Courier charges > 10% more than declared)
        if (settlement.chargedWeight > order.declaredWeight * 1.1) {
          discrepancies.push("Weight Dispute");
        }

        // RULE 3: Phantom RTO Charge
        if (settlement.rtoCharge > 0 && order.orderStatus === "DELIVERED") {
          discrepancies.push("Phantom RTO Charge");
        }

        // RULE 5: Duplicate Settlement
        // Check if this exact AWB exists in a DIFFERENT previously processed batch
        const previousSettlement = await Settlement.findOne({
          awbNumber: settlement.awbNumber,
          _id: { $ne: settlement._id },
        });
        if (previousSettlement) {
          discrepancies.push("Duplicate Settlement");
        }
      }

      // Update Settlement Status
      if (discrepancies.length > 0) {
        settlement.status = "DISCREPANCY";
        settlement.discrepancyTypes = discrepancies;
        discrepanciesFound++;

        // Push to our array so we can send them to the Queue (Phase 5)
        if (order) {
          discrepanciesToQueue.push({
            merchantId: order.merchantId,
            awbNumber: order.awbNumber,
            discrepancyTypes: discrepancies,
            expectedCod: order.codAmount,
            actualCod: settlement.settledCodAmount,
          });
        }
      } else {
        settlement.status = "MATCHED";
      }

      await settlement.save();
    }

    // --- STEP 2: Find Overdue Remittances (Rule 4) ---
    // Rule 4 applies to Orders that have been delivered for > 14 days but have NO settlement record.
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const overdueOrders = await Order.find({
      orderStatus: "DELIVERED",
      deliveryDate: { $lte: fourteenDaysAgo },
    });

    for (let order of overdueOrders) {
      const isSettled = await Settlement.findOne({
        awbNumber: order.awbNumber,
      });
      if (!isSettled) {
        // We found an overdue remittance!
        discrepanciesFound++;
        discrepanciesToQueue.push({
          merchantId: order.merchantId,
          awbNumber: order.awbNumber,
          discrepancyTypes: ["Overdue Remittance"],
          expectedCod: order.codAmount,
          actualCod: 0,
        });
      }
    }

    // --- STEP 3: Complete Job ---
    job.status = "COMPLETED";
    job.endTime = new Date();
    job.recordsProcessed = recordsProcessed;
    job.discrepanciesFound = discrepanciesFound;
    await job.save();

    console.log(
      `[Reconciler] Job ${jobId} Completed. Found ${discrepanciesFound} discrepancies.`,
    );

    // NOTE: In Phase 5, we will loop through 'discrepanciesToQueue'
    // and add them to our BullMQ Redis Queue here!
    // --- STEP 4: Publish to Queue (Decoupling Requirement + Bonus Backoff) ---
    for (let discrepancy of discrepanciesToQueue) {
      await discrepancyQueue.add("send-webhook", discrepancy, {
        attempts: 4, // 1st try + 3 retries
        backoff: {
          type: "exponential",
          delay: 2000, // Waits 2s, then 4s, then 8s
        },
      });
    }
    console.log(
      `[Reconciler] Published ${discrepanciesToQueue.length} events to the notification queue.`,
    );

    return job;
  } catch (error) {
    console.error(`[Reconciler] Job Failed:`, error);
    job.status = "FAILED";
    job.endTime = new Date();
    job.errorLogs = error.message;
    await job.save();
    throw error;
  }
};

module.exports = { runReconciliation };
