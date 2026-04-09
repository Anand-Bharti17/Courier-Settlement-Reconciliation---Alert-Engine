const express = require("express");
const multer = require("multer");
const rateLimit = require("express-rate-limit");
const {
  uploadSettlements,
  getSettlements,
} = require("../controllers/settlementController");

const router = express.Router();

// Memory storage keeps the file in RAM as a Buffer, perfect for quick CSV parsing
const upload = multer({ storage: multer.memoryStorage() });

// Bonus Requirement: Rate limiter protection (Max 5 requests per minute)
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: {
    error: "Too many uploads from this IP, please try again after a minute.",
  },
});

router.post("/upload", uploadLimiter, upload.single("file"), uploadSettlements);
router.get("/", getSettlements);

module.exports = router;
