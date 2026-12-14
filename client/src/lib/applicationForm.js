import { toDateInput, toDateTimeInput } from './format.js';

export const emptyApplication = {
  company: '',
  role: '',
  type: 'Internship',
  status: 'Applied',
  ctc: '',
  compensationUnit: 'LPA',
  location: '',
  jobLink: '',
  source: 'Campus',
  appliedOn: toDateInput(new Date()),
  deadline: '',
  priority: 'Medium',
  notes: '',
};

// API document → form strings
export function toFormValues(app) {
  if (!app) return emptyApplication;
  return {
    ...emptyApplication,
    ...Object.fromEntries(Object.keys(emptyApplication).map((k) => [k, app[k] ?? ''])),
    ctc: app.ctc === null || app.ctc === undefined ? '' : String(app.ctc),
    appliedOn: toDateInput(app.appliedOn),
    deadline: toDateTimeInput(app.deadline),
  };
}

// Form strings → API body. Empty optional values become null so edits can clear them.
export function toPayload(values) {
  return {
    ...values,
    ctc: values.ctc === '' ? null : Number(values.ctc),
    jobLink: values.jobLink || null,
    // Date inputs are local time; new Date('yyyy-mm-dd') would be UTC midnight, so add T00:00.
    appliedOn: values.appliedOn ? new Date(`${values.appliedOn}T00:00`).toISOString() : null,
    deadline: values.deadline ? new Date(values.deadline).toISOString() : null,
  };
}
