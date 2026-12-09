
import { Router } from 'express';

import {
  getNotificationPreferences,
  updateNotificationPreferences
} from '../controllers/notificationController.js';

import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Get notification preferences
router.get(
  '/preferences',
  requireAuth,
  getNotificationPreferences
);

// Update notification preferences
router.put(
  '/preferences',
  requireAuth,
  updateNotificationPreferences
);

export default router;
