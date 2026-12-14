import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';
import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  COMPENSATION_UNITS,
  SOURCES,
  PRIORITIES,
} from './constants.js';

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: APPLICATION_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    role: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    type: { type: String, enum: APPLICATION_TYPES, default: 'Full-time' },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
    ctc: { type: Number, min: 0 },
    compensationUnit: { type: String, enum: COMPENSATION_UNITS, default: 'LPA' },
    location: { type: String, trim: true, maxlength: 100 },
    jobLink: { type: String, trim: true, maxlength: 500 },
    source: { type: String, enum: SOURCES, default: 'Other' },
    appliedOn: { type: Date },
    deadline: { type: Date },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    notes: { type: String, maxlength: 2000, default: '' },
    statusHistory: { type: [statusHistorySchema], default: [] },
    // Set when the student applied from the opportunities board.
    opening: { type: mongoose.Schema.Types.ObjectId, ref: 'Opening' },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, deadline: 1 });
applicationSchema.index({ user: 1, opening: 1 });
applicationSchema.index({ user: 1, createdAt: -1 });

// Business rule: every status change (including the first one) is recorded.
// Note: this hook only runs on doc.save(), not on findOneAndUpdate(),
// so controllers change status by loading the doc and calling save().
applicationSchema.pre('save', function recordStatusChange() {
  if (this.isNew || this.isModified('status')) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
    // Leaving the wishlist means it was applied to now (unless a date was given).
    if (this.status !== 'Wishlist' && !this.appliedOn) this.appliedOn = new Date();
  }
});

applicationSchema.plugin(toJSONPlugin);

export const Application = mongoose.model('Application', applicationSchema);
