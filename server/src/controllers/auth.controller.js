import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Application } from '../models/Application.js';
import { Round } from '../models/Round.js';
import { Task } from '../models/Task.js';
import { Contact } from '../models/Contact.js';
import { Question } from '../models/Question.js';
import { Document } from '../models/Document.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { mailer, passwordResetEmail } from '../utils/mailer.js';

export const COOKIE_NAME = 'pp_token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.isProd,
  path: '/',
};

// Used when the email does not exist, so login takes the same time either way.
const DUMMY_HASH = bcrypt.hashSync('timing-attack-guard', 10);

function setAuthCookie(res, userId) {
  const token = jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SEVEN_DAYS_MS });
}

export async function register(req, res) {
  const { password, ...profile } = req.body;

  const exists = await User.exists({ email: profile.email });
  if (exists) throw ApiError.conflict('Email is already registered');

  const passwordHash = await bcrypt.hash(password, 10);
  // A race between two registers is still caught by the unique index (11000 → 409).
  const user = await User.create({ ...profile, passwordHash });

  setAuthCookie(res, user.id);
  res.status(201).json({ success: true, data: { user } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');

  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw ApiError.unauthorized('Invalid email or password');

  setAuthCookie(res, user.id);
  res.json({ success: true, data: { user } });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
}

export async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

export async function updateMe(req, res) {
  const user = await User.findByIdAndUpdate(req.user.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, data: { user } });
}

const RESET_TTL_MS = 30 * 60 * 1000;
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

/**
 * Always answers the same way, so it can't be used to check which emails exist.
 * The link is emailed when RESEND_API_KEY is set. Outside production it is also
 * returned in the response (and logged) so the flow works without email.
 */
export async function forgotPassword(req, res) {
  const user = await User.findOne({ email: req.body.email });
  let devResetUrl;

  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = sha256(token);
    user.resetTokenExpires = new Date(Date.now() + RESET_TTL_MS);
    await user.save();
    devResetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;
    if (!env.isProd && !env.isTest)
      console.log(`🔑 Password reset link for ${user.email}: ${devResetUrl}`);

    if (mailer.enabled) {
      // A failed send is logged, not reported: the answer must not reveal that the account exists.
      try {
        await mailer.send({ to: user.email, ...passwordResetEmail({ name: user.name, url: devResetUrl }) });
      } catch (err) {
        console.error('❌ Password reset email failed:', err.message);
      }
    } else if (env.isProd) {
      console.warn('⚠️  RESEND_API_KEY is not set — password reset emails are not being sent');
    }
  }

  res.json({
    success: true,
    data: {
      message: 'If that email is registered, a reset link has been sent.',
      ...(!env.isProd && devResetUrl && { devResetUrl }),
    },
  });
}

export async function resetPassword(req, res) {
  const user = await User.findOne({
    resetTokenHash: sha256(req.body.token),
    resetTokenExpires: { $gt: new Date() },
  });
  if (!user)
    throw ApiError.badRequest('Invalid or expired reset link', [
      { path: 'token', message: 'This link is invalid or has expired' },
    ]);

  user.passwordHash = await bcrypt.hash(req.body.password, 10);
  user.passwordChangedAt = new Date(Date.now() - 1000); // old sessions die, the new one below survives
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  setAuthCookie(res, user.id);
  res.json({ success: true, data: { user } });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user.id).select('+passwordHash');
  const ok = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
  if (!ok)
    throw ApiError.badRequest('Current password is incorrect', [
      { path: 'currentPassword', message: 'Current password is incorrect' },
    ]);

  user.passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  user.passwordChangedAt = new Date(Date.now() - 1000);
  await user.save();

  setAuthCookie(res, user.id); // this device stays logged in, others are signed out
  res.json({ success: true, data: { message: 'Password updated' } });
}

export async function deleteAccount(req, res) {
  const user = await User.findById(req.user.id).select('+passwordHash');
  const ok = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!ok)
    throw ApiError.badRequest('Password is incorrect', [
      { path: 'password', message: 'Password is incorrect' },
    ]);

  const owner = { user: user._id };
  await Promise.all([
    Round.deleteMany(owner),
    Application.deleteMany(owner),
    Task.deleteMany(owner),
    Contact.deleteMany(owner),
    Question.deleteMany(owner),
    Document.deleteMany(owner),
  ]);
  await user.deleteOne();

  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
}
