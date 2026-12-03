import express from 'express';
import {
  exportDatabaseSnapshot,
  getDashboardStats,
  getDatabaseStatus,
  listUsers,
  restoreDatabase,
  sendTestEmail,
  updateUserRole,
} from '../controllers/dashboardController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/database', getDatabaseStatus);
router.post('/restore', restoreDatabase);
router.get('/export', exportDatabaseSnapshot);
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRole);
router.post('/test-email', sendTestEmail);

export default router;
