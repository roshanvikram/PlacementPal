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
  },
  { timestamps: true }
);

// Never leak the hash or internal fields in API responses.
userSchema.plugin(toJSONPlugin, { hide: ['passwordHash'] });

export const User = mongoose.model('User', userSchema);
