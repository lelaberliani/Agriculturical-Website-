
import { pool } from '../db/index.js';
import { sendEmail } from './emailService.js';

// ==========================================
// 1. HELPER FUNCTIONS
// ==========================================

/**
 * Get today's date based on Asia/Makassar timezone.
 * Format: YYYY-MM-DD
 */
function getTodayWITA() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const date = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${date.year}-${date.month}-${date.day}`;
}

/**
 * Escape HTML to prevent user-provided
 * content from becoming executable HTML.
 */
function escapeHtml(value) {
  const characters = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };

  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) => characters[character]
  );
}

/**
 * Format database date into Indonesian format.
 */
function formatDate(date) {
  const [year, month, day] = String(date)
    .slice(0, 10)
    .split('-');

  return `${day}/${month}/${year}`;
}

// ==========================================
// 2. GET USERS AND THEIR PENDING TASKS
// ==========================================

async function getUsersWithPendingTasks(today) {
  const query = `
    SELECT
      u.id AS user_id,
      u.name AS user_name,
      u.email AS user_email,

      p.plant_name,

      t.id AS task_id,
      t.title AS task_title,
      t.description AS task_description,
      t.phase AS task_phase,
      t.due_date

    FROM notification_preferences np

    JOIN users u
      ON u.id = np.user_id

    JOIN plants p
      ON p.user_id = u.id

    JOIN tasks t
      ON t.plant_id = p.id

    WHERE np.email_enabled = 1
      AND t.status = 'pending'
      AND t.due_date <= ?

    ORDER BY
      u.id,
      t.due_date ASC,
      p.plant_name ASC
  `;

  const [rows] = await pool.execute(query, [today]);

  return rows;
}

// ==========================================
// 3. GROUP TASKS BY USER
// ==========================================

function groupTasksByUser(rows) {
  const users = new Map();

  for (const row of rows) {
    if (!users.has(row.user_id)) {
      users.set(row.user_id, {
        userId: row.user_id,
        name: row.user_name,
        email: row.user_email,
        tasks: []
      });
    }

    users.get(row.user_id).tasks.push({
      id: row.task_id,
      plantName: row.plant_name,
      title: row.task_title,
      description: row.task_description,
      phase: row.task_phase,
      dueDate: String(row.due_date).slice(0, 10)
    });
  }

  return Array.from(users.values());
}

// ==========================================
// 4. BUILD EMAIL CONTENT
// ==========================================

function buildReminderEmail(user, today) {
  const taskItems = user.tasks.map((task) => {
    const isOverdue = task.dueDate < today;

    const taskStatus = isOverdue
      ? `Terlambat (${formatDate(task.dueDate)})`
      : 'Jadwal hari ini';

    return `
      <li style="margin-bottom: 18px;">
        <strong>${escapeHtml(task.plantName)}</strong>

        <p style="margin: 5px 0;">
          ${escapeHtml(task.title)}
        </p>

        <p style="color: #777; font-size: 13px;">
          ${escapeHtml(taskStatus)}
        </p>

        <p style="font-size: 14px;">
          ${escapeHtml(task.description || 'Tidak ada deskripsi tambahan.')}
        </p>
      </li>
    `;
  }).join('');

  const dateLabel = formatDate(today);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <body style="
        font-family: Arial, sans-serif;
        background: #f5f7f3;
        padding: 24px;
        color: #334438;
      ">
        <div style="
          max-width: 560px;
          margin: auto;
          background: #ffffff;
          padding: 28px;
          border-radius: 12px;
        ">
          <h2 style="color: #315c3b;">
            🌱 Halo, ${escapeHtml(user.name)}!
          </h2>

          <p>
            Berikut adalah daftar tugas perawatan
            tanamanmu untuk hari ini.
          </p>

          <p><strong>${dateLabel}</strong></p>

          <hr style="border: 0; border-top: 1px solid #eee;">

          <h3>Today's Gardening Tasks</h3>

          <ul style="padding-left: 20px;">
            ${taskItems}
          </ul>

          <p>
            Tetap semangat merawat tanamanmu!
          </p>

          <hr style="border: 0; border-top: 1px solid #eee;">

          <p style="font-size: 12px; color: #888;">
            Email ini dikirim secara otomatis oleh Nanam.
          </p>
        </div>
      </body>
    </html>
  `;

  const textContent = [
    `Halo, ${user.name}!`,
    `Pengingat perawatan tanaman - ${dateLabel}`,
    '',
    ...user.tasks.map((task) =>
      `- ${task.plantName}: ${task.title} (${formatDate(task.dueDate)})`
    ),
    '',
    'Tetap semangat berkebun!',
    'Nanam Team'
  ].join('\n');

  return {
    subject: `🌱 Pengingat perawatan tanaman - ${dateLabel}`,
    htmlContent,
    textContent
  };
}

// ==========================================
// 5. CHECK NOTIFICATION HISTORY
// ==========================================

async function hasAlreadySent(userId, today) {
  const query = `
    SELECT id
    FROM notification_logs
    WHERE user_id = ?
      AND reminder_date = ?
      AND status = 'sent'
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [userId, today]);

  return rows.length > 0;
}

// ==========================================
// 6. SAVE NOTIFICATION LOGS
// ==========================================

async function saveSentLog(userId, today, messageId) {
  const query = `
    INSERT INTO notification_logs (
      user_id,
      reminder_date,
      status,
      sent_at,
      provider_message_id,
      error_message
    )
    VALUES (?, ?, 'sent', UTC_TIMESTAMP(), ?, NULL)

    ON DUPLICATE KEY UPDATE
      status = 'sent',
      sent_at = UTC_TIMESTAMP(),
      provider_message_id = VALUES(provider_message_id),
      error_message = NULL
  `;

  await pool.execute(query, [userId, today, messageId]);
}

async function saveFailedLog(userId, today, errorMessage) {
  const query = `
    INSERT INTO notification_logs (
      user_id,
      reminder_date,
      status,
      sent_at,
      provider_message_id,
      error_message
    )
    VALUES (?, ?, 'failed', NULL, NULL, ?)

    ON DUPLICATE KEY UPDATE
      status = 'failed',
      sent_at = NULL,
      provider_message_id = NULL,
      error_message = VALUES(error_message)
  `;

  await pool.execute(query, [
    userId,
    today,
    String(errorMessage).slice(0, 2000)
  ]);
}

// ==========================================
// 7. MAIN REMINDER SERVICE
// ==========================================

export async function sendDailyReminders() {
  const today = getTodayWITA();

  console.log(`[Nanam Reminder] Starting: ${today}`);

  // Get all tasks from opted-in users
  const rows = await getUsersWithPendingTasks(today);

  // Group tasks by their respective users
  const users = groupTasksByUser(rows);

  const summary = {
    date: today,
    usersFound: users.length,
    sent: 0,
    skipped: 0,
    failed: 0
  };

  for (const user of users) {

    // Skip invalid recipient email
    if (!user.email) {
      console.warn(`User ${user.userId} has no email.`);
      summary.skipped++;
      continue;
    }

    try {
      // Check whether today's reminder was already sent
      const alreadySent = await hasAlreadySent(
        user.userId,
        today
      );

      if (alreadySent) {
        console.log(`Skipped user ${user.userId}: already sent.`);
        summary.skipped++;
        continue;
      }

      // Build personalized email content
      const email = buildReminderEmail(user, today);

      // Send email through Brevo
      const result = await sendEmail({
        to: {
          email: user.email,
          name: user.name
        },
        subject: email.subject,
        htmlContent: email.htmlContent,
        textContent: email.textContent
      });

      // Save successful delivery request
      await saveSentLog(
        user.userId,
        today,
        result.messageId
      );

      console.log(`Reminder sent to ${user.email}`);

      summary.sent++;

    } catch (error) {
      console.error(
        `Failed to send reminder to user ${user.userId}:`,
        error.message
      );

      try {
        await saveFailedLog(
          user.userId,
          today,
          error.message
        );
      } catch (logError) {
        console.error(
          `Could not save failure log for user ${user.userId}:`,
          logError.message
        );
      }

      summary.failed++;
    }
  }

  console.log('[Nanam Reminder] Finished:', summary);

  return summary;
}
