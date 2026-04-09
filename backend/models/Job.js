const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  jobId: { type: String, required: true, unique: true },
  status: {
    type: String,
    enum: ["IN_PROGRESS", "COMPLETED", "FAILED"],
    default: "IN_PROGRESS",
  },
  recordsProcessed: { type: Number, default: 0 },
  discrepanciesFound: { type: Number, default: 0 },
  errorLogs: { type: String, default: null },
  startTime: { type: Date, required: true },
  endTime: { type: Date, default: null },
});

module.exports = mongoose.model("Job", jobSchema);
