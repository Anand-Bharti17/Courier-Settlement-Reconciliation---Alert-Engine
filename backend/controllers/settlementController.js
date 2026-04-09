const { Readable } = require("stream");
const csv = require("csv-parser");
const Settlement = require("../models/Settlement");

exports.uploadSettlements = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No CSV file uploaded" });
  }

  const results = [];
  const stream = Readable.from(req.file.buffer);

  stream
    .pipe(csv())
    .on("data", (data) => results.push(data))
    .on("end", async () => {
      if (results.length === 0) {
        return res.status(400).json({ error: "The uploaded file is empty" });
      }

      // Hard Requirement: Idempotency. Check the batchId of the first row.
      const batchId = results[0].batchId;
      if (!batchId) {
        return res
          .status(400)
          .json({ error: "batchId is missing in the CSV headers" });
      }

      const existingBatch = await Settlement.findOne({ batchId });
      if (existingBatch) {
        return res.status(409).json({
          error:
            "Idempotency Error: This batch has already been uploaded and processed.",
        });
      }

      try {
        // Map string data from CSV to proper data types for Mongoose
        const formattedData = results.map((row) => ({
          awbNumber: row.awbNumber,
          settledCodAmount: Number(row.settledCodAmount),
          chargedWeight: Number(row.chargedWeight),
          forwardCharge: Number(row.forwardCharge),
          rtoCharge: Number(row.rtoCharge),
          codHandlingFee: Number(row.codHandlingFee),
          settlementDate: new Date(row.settlementDate),
          batchId: row.batchId,
          status: "PENDING_REVIEW",
        }));

        await Settlement.insertMany(formattedData);
        res.status(201).json({
          message: "Settlement batch uploaded successfully",
          recordsInserted: formattedData.length,
          batchId,
        });
      } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ error: "Failed to save settlement data" });
      }
    });
};

// GET /api/settlements?status=DISCREPANCY
exports.getSettlements = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    // Sort by newest first
    const settlements = await Settlement.find(filter).sort({ createdAt: -1 });
    res.status(200).json(settlements);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch settlements" });
  }
};
