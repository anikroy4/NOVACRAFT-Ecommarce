import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { isFirebaseAdminConfigured, verifyFirebaseIdToken } from '../config/firebaseAdmin.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import {
  clearAuthCookies,
  hashToken,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from '../utils/mailer.js';

const googleClient = new OAuth2Client();

async function issueSession(res, user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  user.refreshTokenHash = hashToken(refreshToken);
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  setAuthCookies(res, accessToken, refreshToken);
  return { accessToken, refreshToken };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    throw new AppError('Name, email, and password are required.', 400);
  }
  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters long.', 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = new User({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    authProvider: 'local',
    role: 'user',
  });

  const rawVerifyToken = user.createEmailVerificationToken();
  await user.save();

  let mailResult = null;
  try {
    mailResult = await sendVerificationEmail(user, rawVerifyToken);
  } catch (err) {
    console.warn('[Mailer] Verification email could not be sent:', err.message);
  }

  const { accessToken } = await issueSession(res, user);

  res.status(201).json({
    success: true,
    message: 'Account created! A verification email has been sent via Nodemailer.',
    accessToken,
    user: user.toSafeJSON(),
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if ((user.authProvider === 'google' || user.authProvider === 'firebase') && !user.password) {
    throw new AppError('This account uses Google/Firebase Sign-In. Please continue with Google.', 400);
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const { accessToken } = await issueSession(res, user);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    accessToken,
    user: user.toSafeJSON(),
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const googleClientId = process.env.GOOGLE_CLIENT_ID;

  if (!credential) {
    throw new AppError('Google ID token credential is required.', 400);
  }

  if (!googleClientId) {
    throw new AppError(
      'Google OAuth is not configured on the server. Add GOOGLE_CLIENT_ID to backend/.env.',
      503
    );
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError('Google token verification failed. Please try signing in again.', 401);
  }

  if (!payload?.email) {
    throw new AppError('Google account did not return an email address.', 400);
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = await User.create({
      name: payload.name || email.split('@')[0],
      email,
      googleId: payload.sub,
      authProvider: 'google',
      avatar: payload.picture || '',
      isEmailVerified: Boolean(payload.email_verified),
      role: 'user',
    });
  } else {
    if (!user.googleId) user.googleId = payload.sub;
    if (!user.avatar && payload.picture) user.avatar = payload.picture;
    if (payload.email_verified) user.isEmailVerified = true;
    await user.save({ validateBeforeSave: false });
  }

  let mailResult = null;
  if (isNewUser) {
    try {
      mailResult = await sendWelcomeEmail(user);
    } catch (err) {
      console.warn('[Mailer] Google welcome email failed:', err.message);
    }
  }

  const { accessToken } = await issueSession(res, user);

  res.json({
    success: true,
    message: isNewUser ? 'Account created with Google!' : 'Signed in with Google.',
    accessToken,
    user: user.toSafeJSON(),
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});

export const refreshSession = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) {
    throw new AppError('Refresh token missing.', 401);
  }

  const payload = verifyRefreshToken(token);
  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
    throw new AppError('Invalid or revoked refresh token.', 401);
  }

  const { accessToken } = await issueSession(res, user);

  res.json({
    success: true,
    accessToken,
    user: user.toSafeJSON(),
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.cookies?.refreshToken) {
    try {
      const payload = verifyRefreshToken(req.cookies.refreshToken);
      await User.findByIdAndUpdate(payload.sub, { $unset: { refreshTokenHash: 1 } });
    } catch {
      // Ignore expired/invalid refresh cookie on logout
    }
  }
  clearAuthCookies(res);
  res.json({ success: true, message: 'Signed out successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeJSON(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar } = req.body;
  if (name?.trim()) req.user.name = name.trim();
  if (typeof avatar === 'string') req.user.avatar = avatar.trim();
  await req.user.save();

  res.json({
    success: true,
    message: 'Profile updated.',
    user: req.user.toSafeJSON(),
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    emailVerificationToken: hashed,
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) {
    throw new AppError('Verification link is invalid or has expired.', 400);
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: 'Email address verified successfully!',
    user: user.toSafeJSON(),
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  if (req.user.isEmailVerified) {
    return res.json({ success: true, message: 'Your email is already verified.' });
  }

  const rawToken = req.user.createEmailVerificationToken();
  await req.user.save({ validateBeforeSave: false });

  const mailResult = await sendVerificationEmail(req.user, rawToken);
  return res.json({
    success: true,
    message: 'Verification email resent via Nodemailer.',
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email?.trim()) {
    throw new AppError('Please provide your email address.', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  let previewUrl = null;

  if (user) {
    const rawToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    try {
      const mailResult = await sendPasswordResetEmail(user, rawToken);
      previewUrl = mailResult?.previewUrl || null;
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new AppError(`Could not send password reset email: ${err.message}`, 500);
    }
  }

  res.json({
    success: true,
    message: 'If an account matches that email, a password reset link has been sent.',
    emailPreviewUrl: previewUrl,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 8) {
    throw new AppError('New password must be at least 8 characters long.', 400);
  }

  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  const { accessToken } = await issueSession(res, user);

  res.json({
    success: true,
    message: 'Password updated successfully.',
    accessToken,
    user: user.toSafeJSON(),
  });
});

export const firebaseAuth = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) {
    throw new AppError('Firebase ID token is required.', 400);
  }

  let decoded;
  try {
    decoded = await verifyFirebaseIdToken(idToken);
  } catch (err) {
    throw new AppError(
      err.message || 'Firebase token verification failed. Please sign in again.',
      err.statusCode || 401
    );
  }

  if (!decoded?.email) {
    throw new AppError('Firebase account did not include an email address.', 400);
  }

  const email = decoded.email.toLowerCase();
  let user = await User.findOne({ $or: [{ firebaseUid: decoded.uid }, { email }] });
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = await User.create({
      name: decoded.name || email.split('@')[0],
      email,
      firebaseUid: decoded.uid,
      authProvider: 'firebase',
      avatar: decoded.picture || '',
      isEmailVerified: Boolean(decoded.email_verified),
      role: 'user',
    });
  } else {
    if (!user.firebaseUid) user.firebaseUid = decoded.uid;
    if (!user.avatar && decoded.picture) user.avatar = decoded.picture;
    if (decoded.email_verified) user.isEmailVerified = true;
    await user.save({ validateBeforeSave: false });
  }

  let mailResult = null;
  if (isNewUser) {
    try {
      mailResult = await sendWelcomeEmail(user);
    } catch (err) {
      console.warn('[Mailer] Firebase welcome email failed:', err.message);
    }
  }

  const { accessToken } = await issueSession(res, user);

  res.json({
    success: true,
    message: isNewUser ? 'Account created with Firebase!' : 'Signed in with Firebase.',
    accessToken,
    user: user.toSafeJSON(),
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});

export const getAuthConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    googleClientIdConfigured: Boolean(process.env.GOOGLE_CLIENT_ID),
    googleClientId: process.env.GOOGLE_CLIENT_ID || null,
    firebaseAdminConfigured: isFirebaseAdminConfigured(),
  });
});
