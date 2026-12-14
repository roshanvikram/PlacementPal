import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';
import { TASK_PRIORITIES } from './constants.js';

// A prep to-do, optionally linked to one application ("Revise OS for Google").
const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    notes: { type: String, maxlength: 1000, default: '' },
    dueDate: { type: Date, default: null },
    priority: { type: String, enum: TASK_PRIORITIES, default: 'Medium' },
    done: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, done: 1, dueDate: 1 });

// Keep completedAt in step with the checkbox.
taskSchema.pre('save', function trackCompletion(next) {
  if (this.isModified('done')) this.completedAt = this.done ? new Date() : null;
  next();
});

taskSchema.plugin(toJSONPlugin);
export const Task = mongoose.model('Task', taskSchema);
