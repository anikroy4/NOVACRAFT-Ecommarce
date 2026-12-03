import express from 'express';
import {
  getStorefront,
  getStorefrontInquiries,
  submitContactMessage,
  subscribeNewsletter,
  updateStorefront,
} from '../controllers/storefrontController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getStorefront);
router.post('/newsletter', subscribeNewsletter);
router.post('/contact', submitContactMessage);

router.put('/', protect, authorize('admin'), updateStorefront);
router.get('/inquiries', protect, authorize('admin'), getStorefrontInquiries);

export default router;
