const { Queue } = require("bullmq");

const connection = {
  host: process.env.REDIS_HOST || "localhost", // Docker maps this to localhost:6379
  port: process.env.REDIS_PORT || 6379,
};

// Create the queue
const discrepancyQueue = new Queue("discrepancy-notifications", { connection });

module.exports = { discrepancyQueue, connection };
