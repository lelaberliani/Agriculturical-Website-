
import cron from 'node-cron';
import { sendDailyReminders } from '../services/reminderService.js';

let reminderTask = null;

/**
 * Start Nanam's daily email reminder scheduler.
 */
export function startDailyReminderJob() {

  // Check whether scheduler is enabled
  if (process.env.ENABLE_DAILY_REMINDERS !== 'true') {
    console.log('[Nanam Scheduler] Disabled.');
    return null;
  }

  // Prevent registering the same scheduler twice
  if (reminderTask) {
    console.log('[Nanam Scheduler] Already running.');
    return reminderTask;
  }

  const cronExpression =
    process.env.REMINDER_CRON || '0 8 * * *';

  const timezone =
    process.env.APP_TIMEZONE || 'Asia/Makassar';

  // Validate cron expression
  if (!cron.validate(cronExpression)) {
    throw new Error(
      `Invalid reminder cron expression: ${cronExpression}`
    );
  }

  // Register scheduled task
  reminderTask = cron.schedule(
    cronExpression,

    async () => {
      console.log('[Nanam Scheduler] Reminder triggered.');

      try {
        const result = await sendDailyReminders();

        console.log(
          '[Nanam Scheduler] Execution completed:',
          result
        );

      } catch (error) {
        console.error(
          '[Nanam Scheduler] Execution failed:',
          error.message
        );
      }
    },

    {
      name: 'nanam-daily-reminder',
      timezone,
      noOverlap: true
    }
  );

  console.log(
    `[Nanam Scheduler] Active: ${cronExpression} (${timezone})`
  );

  return reminderTask;
}

/**
 * Stop scheduler when necessary.
 */
export function stopDailyReminderJob() {
  if (reminderTask) {
    reminderTask.stop();
    reminderTask = null;

    console.log('[Nanam Scheduler] Stopped.');
  }
}
