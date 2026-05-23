import cron from "node-cron";
import prisma from "./prisma.js";
import { generateAndSendReport } from "./report-service.js";
import { formatInTimeZone } from "date-fns-tz";

let currentJob = null;

export async function initScheduler() {
  if (currentJob) {
    currentJob.stop();
  }

  currentJob = cron.schedule("* * * * *", async () => {
    const now = new Date();

    // Fetch all shop settings to check their scheduled times
    const allSettings = await prisma.appSettings.findMany();

    for (const settings of allSettings) {
      const timeInTz = formatInTimeZone(now, settings.timezone || 'UTC', "HH:mm");

      if (timeInTz === settings.reportTime) {
        // Prevent double sending within the same minute if the job runs multiple times
        if (settings.lastReportSentAt) {
            const lastSent = new Date(settings.lastReportSentAt);
            if (now.getTime() - lastSent.getTime() < 60000) continue;
        }

        try {
          await generateAndSendReport(settings.shop);
        } catch (error) {
          console.error(`Error sending report for ${settings.shop}:`, error);
        }
      }
    }
  });

  console.log(`Global Scheduler initialized and checking shop schedules every minute.`);
}
