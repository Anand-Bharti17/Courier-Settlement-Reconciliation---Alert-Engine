const express = require("express");
const Job = require("../models/Job");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ startTime: -1 }).limit(10); // Last 10 runs
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch jobs" });
  }
});

module.exports = router;
