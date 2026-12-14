import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';
import { DOCUMENT_KINDS } from './constants.js';

// Links to resume versions, portfolios, transcripts (stored on Drive etc. — we keep the URL).
const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    kind: { type: String, enum: DOCUMENT_KINDS, default: 'Resume' },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    version: { type: String, trim: true, maxlength: 30, default: '' },
    notes: { type: String, maxlength: 1000, default: '' },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

documentSchema.plugin(toJSONPlugin);
export const Document = mongoose.model('Document', documentSchema);
