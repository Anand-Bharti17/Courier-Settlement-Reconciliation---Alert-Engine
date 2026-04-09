# CleverBooks Reconciliation Engine

A full-stack (MERN) automated settlement reconciliation system built for the CleverBooks Founding Engineer assignment. This system ingests courier settlement files, compares them against expected merchant orders, detects discrepancies, and asynchronously notifies merchants via decoupled webhook workers.

## 🚀 Features Implemented
* **All Core Requirements:** CSV Ingestion, 5 Discrepancy Rules, Scheduled Reconciler, React UI, Queue-based decoupling.
* **Bonus 1:** Timezone-aware nightly cron job (Asia/Kolkata).
* **Bonus 2:** Redis + BullMQ for true worker decoupling.
* **Bonus 3:** Exponential backoff retries for external webhook notifications.
* **Bonus 4:** Dead-Letter Queue (DLQ) logging for permanently failed notifications.
* **Bonus 5:** Strict Idempotency (prevent duplicate batch uploads & duplicate webhook calls).
* **Bonus 6:** Rate-limiting on the upload API (5 requests/minute).
* **Bonus 7:** Product UI Bonuses (Summary Cards & Courier Breakdown Charts).

## 🛠️ Tech Stack
* **Backend:** Node.js, Express, MongoDB (Mongoose), Redis, BullMQ, node-cron.
* **Frontend:** React, Vite, Tailwind CSS, Recharts.
* **Infrastructure:** Docker Compose.

## ⚙️ How to Run Locally

### Prerequisites
* Docker Desktop running on your machine.
* Node.js (v18+)

### Step 1: Start Infrastructure
Start MongoDB and Redis using Docker:
\`\`\`bash
docker-compose up -d
\`\`\`

### Step 2: Setup & Run Backend
\`\`\`bash
cd backend
npm install
npm run dev
\`\`\`
*(Optional: Run `node scripts/seed.js` to populate the DB with 50 mock orders and an intentional settlement batch).*

### Step 3: Setup & Run Frontend
In a new terminal:
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
Open `http://localhost:5173` in your browser.

## 🧠 Design Decisions & Assumptions
1. **Decoupling via BullMQ:** I chose Redis/BullMQ over simple Node event emitters to guarantee message persistence. If the Node server crashes during reconciliation, the notification queue isn't lost.
2. **Idempotency Strategy:** - *Database:* A compound unique index on `awbNumber` + `batchId` prevents double-insertions.
   - *Webhooks:* An `X-Idempotency-Key` header is sent to the external API using a combination of the AWB and Job ID to prevent duplicate alerts.
3. **Assumptions:** I assumed the mock webhook (`webhook.site`) would act as the merchant notification gateway. The chart UI uses mocked aggregation data for demonstration purposes but is structured to accept API data.

## 🔮 What I would improve with more time
* **File Processing:** Swap `multer.memoryStorage` to stream directly to an S3 bucket and process the CSV chunk-by-chunk using a background worker to support multi-gigabyte files without hitting RAM limits.
* **Authentication:** Add JWT-based auth and segment the dashboard by `merchantId`.