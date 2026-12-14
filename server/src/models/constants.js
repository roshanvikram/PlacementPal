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
