import { z } from 'zod';
import { objectId } from './common.js';
import {
  TASK_PRIORITIES,
  CONTACT_RELATIONS,
  QUESTION_TOPICS,
  QUESTION_DIFFICULTIES,
  QUESTION_STATUSES,
  DOCUMENT_KINDS,
} from '../models/constants.js';

const emptyToNull = (v) => (v === '' ? null : v);
const optionalDate = z.preprocess(emptyToNull, z.coerce.date().nullable().optional());
const optionalAppId = z.preprocess(emptyToNull, objectId.nullable().optional());
const text = (max) => z.string().trim().max(max).optional();
// Only http(s) links, so nothing like javascript: can end up in an href.
const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((u) => /^https?:\/\/\S+\.\S+/i.test(u), 'Enter a valid URL (https://…)');
const optionalUrl = z.union([z.literal(''), httpUrl]).optional();

const atLeastOne = (schema) =>
  schema.partial().refine((o) => Object.keys(o).length > 0, 'Provide at least one field to update');

// ---- Tasks
export const createTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(200),
    notes: z.string().max(1000).optional(),
    dueDate: optionalDate,
    priority: z.enum(TASK_PRIORITIES).optional(),
    done: z.boolean().optional(),
    application: optionalAppId,
  })
  .strict();
export const updateTaskSchema = atLeastOne(createTaskSchema);
export const taskQuerySchema = z.object({
  done: z.enum(['true', 'false']).optional(),
  application: objectId.optional(),
});

// ---- Contacts
export const createContactSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(100),
    company: text(100),
    title: text(100),
    relation: z.enum(CONTACT_RELATIONS).optional(),
    email: z
      .union([z.literal(''), z.string().trim().toLowerCase().email('Enter a valid email')])
      .optional(),
    phone: z
      .string()
      .trim()
      .max(30)
      .regex(/^[+\d\s()-]*$/, 'Only digits, spaces and + ( ) -')
      .optional(),
    linkedin: optionalUrl,
    notes: z.string().max(1000).optional(),
    lastContactedAt: optionalDate,
    application: optionalAppId,
  })
  .strict();
export const updateContactSchema = atLeastOne(createContactSchema);
export const contactQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  relation: z.enum(CONTACT_RELATIONS).optional(),
  application: objectId.optional(),
});

// ---- Question bank
export const createQuestionSchema = z
  .object({
    question: z.string().trim().min(1, 'Question is required').max(1000),
    answer: z.string().max(5000).optional(),
    company: text(100),
    topic: z.enum(QUESTION_TOPICS).optional(),
    difficulty: z.enum(QUESTION_DIFFICULTIES).optional(),
    status: z.enum(QUESTION_STATUSES).optional(),
    link: optionalUrl,
    application: optionalAppId,
  })
  .strict();
export const updateQuestionSchema = atLeastOne(createQuestionSchema);
export const questionQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  topic: z.enum(QUESTION_TOPICS).optional(),
  difficulty: z.enum(QUESTION_DIFFICULTIES).optional(),
  status: z.enum(QUESTION_STATUSES).optional(),
  application: objectId.optional(),
});

// ---- Documents
export const createDocumentSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(120),
    kind: z.enum(DOCUMENT_KINDS).optional(),
    url: httpUrl,
    version: text(30),
    notes: z.string().max(1000).optional(),
    isPrimary: z.boolean().optional(),
  })
  .strict();
export const updateDocumentSchema = atLeastOne(createDocumentSchema);
export const documentQuerySchema = z.object({ kind: z.enum(DOCUMENT_KINDS).optional() });
