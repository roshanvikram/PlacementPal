import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';
import { CONTACT_RELATIONS } from './constants.js';

// Recruiters, referrers, alumni — the people behind the applications.
const contactSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    company: { type: String, trim: true, maxlength: 100, default: '' },
    title: { type: String, trim: true, maxlength: 100, default: '' },
    relation: { type: String, enum: CONTACT_RELATIONS, default: 'Recruiter' },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    linkedin: { type: String, trim: true, maxlength: 300, default: '' },
    notes: { type: String, maxlength: 1000, default: '' },
    lastContactedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

contactSchema.plugin(toJSONPlugin);
export const Contact = mongoose.model('Contact', contactSchema);
