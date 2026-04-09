const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    awbNumber: { type: String, required: true },
    merchantId: { type: String, required: true },
    status: {
      type: String,
      enum: ["PENDING", "SENT", "FAILED", "RETRIED"],
      default: "PENDING",
    },
    discrepancyTypes: [{ type: String }],
    attempts: { type: Number, default: 0 },
    lastAttemptAt: { type: Date },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Notification", notificationSchema);
