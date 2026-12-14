import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';
import { ROUND_TYPES, ROUND_RESULTS } from './constants.js';

const roundSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ROUND_TYPES, required: true },
    scheduledAt: { type: Date, required: true },
    result: { type: String, enum: ROUND_RESULTS, default: 'Pending' },
    notes: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

roundSchema.plugin(toJSONPlugin);

export const Round = mongoose.model('Round', roundSchema);
