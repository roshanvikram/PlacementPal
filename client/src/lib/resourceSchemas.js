import { z } from 'zod';

// Client-side form schemas for the prep resources. Form values are strings;
// toBody() turns '' into null/undefined before sending.
const url = z.string().trim().refine((v) => v === '' || /^https?:\/\/\S+\.\S+/i.test(v), 'Enter a valid URL (https://…)');

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  dueDate: z.string(),
  priority: z.enum(['Low', 'Medium', 'High']),
  application: z.string(),
  notes: z.string().max(1000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  company: z.string().trim().max(100),
  title: z.string().trim().max(100),
  relation: z.string(),
  email: z.string().trim().refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email'),
  phone: z.string().trim().regex(/^[+\d\s()-]*$/, 'Only digits, spaces and + ( ) -'),
  linkedin: url,
  lastContactedAt: z.string(),
  application: z.string(),
  notes: z.string().max(1000),
});

export const questionSchema = z.object({
  question: z.string().trim().min(1, 'Question is required').max(1000),
  company: z.string().trim().max(100),
  topic: z.string(),
  difficulty: z.string(),
  status: z.string(),
  link: url,
  application: z.string(),
  answer: z.string().max(5000),
});

export const documentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  kind: z.string(),
  url: z.string().trim().min(1, 'URL is required').refine((v) => /^https?:\/\/\S+\.\S+/i.test(v), 'Enter a valid URL (https://…)'),
  version: z.string().trim().max(30),
  isPrimary: z.boolean(),
  notes: z.string().max(1000),
});

/** '' → null for dates/links/refs; local date or datetime inputs → ISO. */
export function toBody(values, { dates = [], nullable = [] } = {}) {
  const body = { ...values };
  for (const k of dates) body[k] = values[k] ? new Date(values[k].length === 10 ? `${values[k]}T00:00` : values[k]).toISOString() : null;
  for (const k of nullable) if (body[k] === '') body[k] = null;
  return body;
}
