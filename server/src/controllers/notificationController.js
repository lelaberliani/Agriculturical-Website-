
import { pool } from '../db/index.js';

/**
 * Get notification preferences for the authenticated user.
 */
export async function getNotificationPreferences(req, res, next) {
  try {
    const userId = req.user.id;

    const [rows] = await pool.execute(
      `SELECT email_enabled
       FROM notification_preferences
       WHERE user_id = ?
       LIMIT 1`,
      [userId]
    );

    const emailEnabled = rows.length > 0
      ? Boolean(rows[0].email_enabled)
      : false;

    return res.json({
      success: true,
      data: {
        email_enabled: emailEnabled
      }
    });

  } catch (error) {
    next(error);
  }
}

/**
 * Update email reminder preference.
 */
export async function updateNotificationPreferences(req, res, next) {
  try {
    const userId = req.user.id;
    const { email_enabled } = req.body;

    // Validate input
    if (typeof email_enabled !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'email_enabled must be a boolean.'
        }
      });
    }

    // Insert new preference or update existing preference
    await pool.execute(
      `INSERT INTO notification_preferences (
         user_id,
         email_enabled
       )
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE
         email_enabled = ?`,
      [userId, email_enabled, email_enabled]
    );

    return res.json({
      success: true,
      data: {
        email_enabled
      }
    });

  } catch (error) {
    next(error);
  }
}
