import { differenceInCalendarDays, differenceInHours, format, formatDistanceToNowStrict, isValid } from 'date-fns';

const toDate = (value) => (value instanceof Date ? value : new Date(value));

export function formatDate(value, pattern = 'd MMM yyyy') {
  if (!value) return '—';
  const d = toDate(value);
  return isValid(d) ? format(d, pattern) : '—';
}

export const formatDateTime = (value) => formatDate(value, "d MMM yyyy, h:mm a");

export function formatRelative(value) {
  if (!value) return '';
  const date = toDate(value);
  if (Math.abs(Date.now() - date) < 60_000) return 'just now';
  return formatDistanceToNowStrict(date, { addSuffix: true });
}

// "₹12 LPA" or "₹80k/mo"
export function formatCTC(ctc, unit = 'LPA') {
  if (ctc === null || ctc === undefined || ctc === '') return '—';
  const n = Number(ctc);
  if (unit === 'per_month') {
    return n >= 1000 ? `₹${+(n / 1000).toFixed(1)}k/mo` : `₹${n}/mo`;
  }
  return `₹${+n.toFixed(2)} LPA`;
}

/** Countdown chip info for a future date: { label, urgent } */
export function countdown(value, now = new Date()) {
  const d = toDate(value);
  const hours = differenceInHours(d, now);
  if (hours < 0) return { label: 'passed', urgent: true };
  if (hours < 24) return { label: hours <= 1 ? 'within the hour' : `in ${hours}h`, urgent: true };
  const days = differenceInCalendarDays(d, now);
  return { label: days === 1 ? 'tomorrow' : `in ${days} days`, urgent: false };
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

// Stable gradient per company name, so "Google" always gets the same avatar colors.
export function gradientFor(text = '') {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  const hue = Math.abs(hash) % 360;
  return `linear-gradient(135deg, hsl(${hue} 80% 62%), hsl(${(hue + 40) % 360} 75% 52%))`;
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// <input type="datetime-local"> needs "yyyy-MM-ddTHH:mm" in local time.
export const toDateTimeInput = (value) => (value ? format(toDate(value), "yyyy-MM-dd'T'HH:mm") : '');
export const toDateInput = (value) => (value ? format(toDate(value), 'yyyy-MM-dd') : '');
