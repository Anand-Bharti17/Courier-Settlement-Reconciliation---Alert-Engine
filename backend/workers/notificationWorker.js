const { Worker } = require("bullmq");
const axios = require("axios");
const Notification = require("../models/Notification");
const { connection } = require("../queues/notificationQueue");

const initWorker = () => {
  const worker = new Worker(
    "discrepancy-notifications",
    async (job) => {
      const data = job.data;

      // 1. Create a Pending Notification Record
      const notificationRecord = await Notification.create({
        awbNumber: data.awbNumber,
        merchantId: data.merchantId,
        discrepancyTypes: data.discrepancyTypes,
        status: "PENDING",
        attempts: job.attemptsMade + 1,
        lastAttemptAt: new Date(),
      });

      // 2. Prepare Webhook Payload
      // REPLACE THIS URL WITH YOUR UNIQUE WEBHOOK.SITE URL
      const webhookUrl =
        "https://webhook.site/f817daa4-247a-4d1d-9e98-1bafd7edaf8b";

      const payload = {
        merchantId: data.merchantId,
        awbNumber: data.awbNumber,
        discrepancies: data.discrepancyTypes,
        expectedValue: data.expectedCod,
        actualValue: data.actualCod,
        suggestedAction:
          "Please review the discrepancy on the CleverBooks dashboard and upload proof of delivery/weight if required.",
      };

      try {
        // 3. Send Webhook (Bonus: Idempotency Key via headers)
        const idempotencyKey = `cleverbooks-${data.awbNumber}-${job.id}`;

        await axios.post(webhookUrl, payload, {
          headers: {
            "Content-Type": "application/json",
            "X-Idempotency-Key": idempotencyKey,
          },
        });

        // 4. Update status on success
        notificationRecord.status = "SENT";
        await notificationRecord.save();
        console.log(`✅ [Worker] Notification sent for AWB: ${data.awbNumber}`);
      } catch (error) {
        notificationRecord.status = "FAILED";
        await notificationRecord.save();
        console.error(
          `❌ [Worker] Failed to send for AWB: ${data.awbNumber} (Attempt ${job.attemptsMade + 1})`,
        );
        throw error; // Throwing error triggers BullMQ's exponential backoff retry logic
      }
    },
    { connection },
  );

  // Bonus: Dead-Letter Queue simulation
  worker.on("failed", async (job, err) => {
    if (job.attemptsMade >= job.opts.attempts) {
      console.log(
        `💀 [DLQ] Job ${job.id} permanently failed after max retries. Moving to Dead Letter log.`,
      );
      // In a larger system, you'd push this to a dedicated DLQ Redis queue.
      // Here, tracking it as FAILED with max attempts in DB serves the same reporting purpose.
    }
  });

  console.log("✅ Background Notification Worker started");
};

module.exports = { initWorker };
