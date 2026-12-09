
import { pool } from '../src/db/index.js';
import { sendDailyReminders } from '../src/services/reminderService.js';

async function testReminder() {
  try {
    console.log('Starting Nanam reminder test...\n');

    const result = await sendDailyReminders();

    console.log('\nReminder test completed!');
    console.table(result);

  } catch (error) {
    console.error('Reminder test failed:', error.message);
    process.exitCode = 1;

  } finally {
    await pool.end();
  }
}

testReminder();
