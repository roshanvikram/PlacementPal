import mongoose from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';
import { QUESTION_TOPICS, QUESTION_DIFFICULTIES, QUESTION_STATUSES } from './constants.js';

// Interview question bank: questions asked (or to practise), with your answer notes.
const questionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
    company: { type: String, trim: true, maxlength: 100, default: '' },
    question: { type: String, required: true, trim: true, maxlength: 1000 },
    answer: { type: String, maxlength: 5000, default: '' },
    topic: { type: String, enum: QUESTION_TOPICS, default: 'DSA' },
    difficulty: { type: String, enum: QUESTION_DIFFICULTIES, default: 'Medium' },
    status: { type: String, enum: QUESTION_STATUSES, default: 'To Review' },
    link: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

questionSchema.plugin(toJSONPlugin);
export const Question = mongoose.model('Question', questionSchema);
