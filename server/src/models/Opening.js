import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';
import { APPLICATION_TYPES, COMPENSATION_UNITS } from './constants.js';

export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];

// A job/internship posting in the shared catalogue. Students apply from it into their own pipeline.
const openingSchema = new mongoose.Schema(
  {
    companySlug: { type: String, required: true, index: true },
    company: { type: String, required: true },
    sector: { type: String, required: true },
    role: { type: String, required: true },
    type: { type: String, enum: APPLICATION_TYPES, required: true },
    mode: { type: String, enum: WORK_MODES, default: 'On-site' },
    location: String,
    ctc: Number,
    compensationUnit: { type: String, enum: COMPENSATION_UNITS, default: 'LPA' },
    skills: [String],
    branches: [String],
    minCgpa: Number,
    batch: [Number],
    positions: Number,
    description: String,
    deadline: Date,
    postedAt: Date,
    applyUrl: String,
  },
  { timestamps: true }
);
openingSchema.index({ companySlug: 1, role: 1 }, { unique: true });
openingSchema.plugin(toJSONPlugin);

export const Opening = mongoose.model('Opening', openingSchema);
