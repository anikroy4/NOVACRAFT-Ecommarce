import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  firebaseAuth,
  forgotPassword,
  getAuthConfig,
  getMe,
  googleAuth,
  login,
  logout,
  refreshSession,
  register,
  resendVerification,
  resetPassword,
  updateProfile,
  verifyEmail,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

router.get('/config', getAuthConfig);
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/google', authLimiter, googleAuth);
router.post('/firebase', authLimiter, firebaseAuth);
router.post('/refresh', refreshSession);
router.post('/logout', logout);
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPassword);

router.get('/me', protect, getMe);
router.patch('/me', protect, updateProfile);
router.post('/resend-verification', protect, resendVerification);

export default router;
