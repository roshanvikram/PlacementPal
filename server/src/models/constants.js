// Single source of truth for enums, shared by models and zod validators.
export const APPLICATION_STATUSES = [
  'Wishlist',
  'Applied',
  'OA',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];
export const APPLICATION_TYPES = ['Internship', 'Full-time', 'Internship+PPO'];
export const COMPENSATION_UNITS = ['LPA', 'per_month'];
export const SOURCES = ['Campus', 'LinkedIn', 'Referral', 'Company Site', 'Other'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const ROUND_TYPES = [
  'Aptitude',
  'Coding',
  'Technical',
  'Group Discussion',
  'Managerial',
  'HR',
  'Other',
];
export const ROUND_RESULTS = ['Pending', 'Cleared', 'Not Cleared'];

export const TASK_PRIORITIES = PRIORITIES;
export const CONTACT_RELATIONS = [
  'Recruiter',
  'Referrer',
  'Alumni',
  'Interviewer',
  'Mentor',
  'Other',
];
export const QUESTION_TOPICS = [
  'DSA',
  'System Design',
  'CS Fundamentals',
  'Behavioral',
  'HR',
  'Aptitude',
  'Other',
];
export const QUESTION_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
export const QUESTION_STATUSES = ['To Review', 'Practiced', 'Confident'];
export const DOCUMENT_KINDS = [
  'Resume',
  'Cover Letter',
  'Portfolio',
  'Transcript',
  'Certificate',
  'Other',
];
