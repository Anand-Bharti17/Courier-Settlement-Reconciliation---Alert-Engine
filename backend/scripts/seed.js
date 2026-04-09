require("dotenv").config();
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Settlement = require("../models/Settlement");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/cleverbooks";

async function seedData() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to DB. Clearing old data...");
    await Order.deleteMany({});
    await Settlement.deleteMany({});

    const orders = [];
    const settlements = [];
    const BATCH_ID = `BATCH-${Date.now()}`;

    // Generate 50 mock orders
    for (let i = 1; i <= 50; i++) {
      const awb = `AWB1000${i}`;
      const isDelivered = i % 5 !== 0; // 80% delivery rate

      const order = {
        awbNumber: awb,
        merchantId: "MERCH_999",
        courierPartner: i % 2 === 0 ? "Delhivery" : "Shiprocket",
        orderStatus: isDelivered ? "DELIVERED" : "RTO",
        codAmount: 1500,
        declaredWeight: 1.0,
        orderDate: new Date("2023-10-01"),
        deliveryDate: isDelivered ? new Date("2023-10-05") : null,
      };
      orders.push(order);

      // Let's create a matching settlement for the first 30 orders
      if (i <= 30) {
        const settlement = {
          awbNumber: awb,
          settledCodAmount: 1500, // Perfect match by default
          chargedWeight: 1.0,
          forwardCharge: 50,
          rtoCharge: 0,
          codHandlingFee: 15,
          settlementDate: new Date("2023-10-08"),
          batchId: BATCH_ID,
          status: "PENDING_REVIEW",
        };

        // INJECTING INTENTIONAL DISCREPANCIES

        // 1. COD Short-remittance (Order 1)
        if (i === 1) settlement.settledCodAmount = 1400;

        // 2. Weight Dispute (Order 2) -> Courier charges for 2.5kg instead of 1.0kg
        if (i === 2) settlement.chargedWeight = 2.5;

        // 3. Phantom RTO Charge (Order 3) -> Order is DELIVERED, but RTO fee is 100
        if (i === 3) settlement.rtoCharge = 100;

        settlements.push(settlement);
      }
    }

    await Order.insertMany(orders);
    await Settlement.insertMany(settlements);

    console.log(
      `✅ Seeded 50 Orders and ${settlements.length} Settlements successfully!`,
    );
    console.log(`Batch ID for testing: ${BATCH_ID}`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error);
    process.exit(1);
  }
}

seedData();
