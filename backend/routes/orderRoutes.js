import express from 'express';
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  updateOrderStatus,
  validateCoupon,
} from '../controllers/orderController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/validate-coupon', validateCoupon);
router.post('/', protect, createOrder);
router.get('/mine', protect, getMyOrders);

router.get('/', protect, authorize('admin'), getAllOrders);
router.patch('/:id/status', protect, authorize('admin'), updateOrderStatus);

export default router;
