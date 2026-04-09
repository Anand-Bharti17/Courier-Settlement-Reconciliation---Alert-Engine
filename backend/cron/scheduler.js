const cron = require("node-cron");
const { runReconciliation } = require("../services/reconciler");

const initScheduler = () => {
  // Bonus Requirement: Timezone-aware scheduling (IST)
  // "0 2 * * *" means run exactly at 02:00 AM every day.
  cron.schedule(
    "0 2 * * *",
    async () => {
      console.log(
        `⏰ [CRON] Triggering Nightly Reconciliation Job at 2:00 AM IST`,
      );
      try {
        await runReconciliation();
      } catch (error) {
        console.error(`⏰ [CRON] Reconciliation Job Failed:`, error);
      }
    },
    {
      scheduled: true,
      timezone: "Asia/Kolkata",
    },
  );

  console.log("✅ Cron Scheduler initialized (Timezone: Asia/Kolkata)");
};

module.exports = { initScheduler };
