require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { initScheduler } = require("./cron/scheduler"); // <-- ADD THIS IMPORT
const { runReconciliation } = require("./services/reconciler"); // <-- ADD THIS IMPORT
const { initWorker } = require("./workers/notificationWorker");

const app = express();
app.use(cors());
app.use(express.json());

const settlementRoutes = require("./routes/settlements");
const jobRoutes = require("./routes/jobs");
const notificationRoutes = require("./routes/notifications");

app.use("/api/settlements", settlementRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/notifications", notificationRoutes);

// --- ADD THIS ROUTE FOR MANUAL TESTING ---
// The assignment requires a "Manual trigger button for reconciliation" on the frontend
app.post("/api/jobs/trigger", async (req, res) => {
  try {
    const job = await runReconciliation();
    res
      .status(200)
      .json({ message: "Reconciliation triggered successfully", job });
  } catch (error) {
    res.status(500).json({ error: "Failed to run reconciliation" });
  }
});
// -----------------------------------------

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/cleverbooks";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");

    initScheduler(); // <-- START THE CRON JOB HERE
    initWorker(); // <-- ADD THIS LINE TO START THE WORKER

    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection error:", err));
