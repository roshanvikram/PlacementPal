import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'],
    },
    passwordHash: { type: String, required: true, select: false },
    college: { type: String, trim: true, maxlength: 120 },
    graduationYear: { type: Number, min: 1990, max: 2100 },
    weeklyGoal: { type: Number, min: 1, max: 50, default: 5 },
    // Used by the opportunities board: eligibility checks and ML match scores.
    skills: { type: [String], default: [] },
    cgpa: { type: Number, min: 0, max: 10 },
    branch: { type: String, trim: true, maxlength: 20 },
    emailNotifications: { type: Boolean, default: true },
    savedOpenings: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Opening' }], default: [] },
    // Tokens issued before this moment are rejected (set on password change/reset).
    passwordChangedAt: { type: Date, select: false },
    // Only a SHA-256 hash of the reset token is stored, never the token itself.
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Never leak the hash or internal fields in API responses.
userSchema.plugin(toJSONPlugin, {
  hide: ['passwordHash', 'passwordChangedAt', 'resetTokenHash', 'resetTokenExpires'],
});

export const User = mongoose.model('User', userSchema);
