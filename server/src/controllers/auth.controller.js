import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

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
