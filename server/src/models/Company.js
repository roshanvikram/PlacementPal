import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';

// Shared catalogue (not owned by a user): read-only through the API, written by the seed script.
const companySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    sector: { type: String, required: true, index: true },
    hq: String,
    website: String,
    size: String,
    about: String,
    process: [String],
  },
  { timestamps: true }
);
companySchema.plugin(toJSONPlugin);

export const Company = mongoose.model('Company', companySchema);
