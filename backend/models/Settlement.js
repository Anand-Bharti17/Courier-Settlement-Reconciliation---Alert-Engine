const mongoose = require("mongoose");

const settlementSchema = new mongoose.Schema(
  {
    awbNumber: { type: String, required: true }, // [cite: 52]
    settledCodAmount: { type: Number, required: true }, // [cite: 52]
    chargedWeight: { type: Number, required: true }, // [cite: 52]
    forwardCharge: { type: Number, required: true }, // [cite: 52]
    rtoCharge: { type: Number, required: true }, // [cite: 52]
    codHandlingFee: { type: Number, required: true }, // [cite: 52]
    settlementDate: { type: Date, required: true }, // [cite: 55]
    batchId: { type: String, required: true }, // [cite: 55]

    // Custom fields for our engine state
    status: {
      type: String,
      enum: ["MATCHED", "DISCREPANCY", "PENDING_REVIEW"],
      default: "PENDING_REVIEW",
    },
    discrepancyTypes: [{ type: String }], // Stores an array of rules broken (e.g., "Weight Dispute")
  },
  { timestamps: true },
);

// Prevent duplicate processing of the same record in the same batch
settlementSchema.index({ awbNumber: 1, batchId: 1 }, { unique: true });

module.exports = mongoose.model("Settlement", settlementSchema);

