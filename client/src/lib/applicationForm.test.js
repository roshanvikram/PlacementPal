import { toFormValues, toPayload, emptyApplication } from './applicationForm.js';
import { countdown, formatCTC } from './format.js';

describe('form ↔ API mapping', () => {
  it('turns empty optional fields into null so edits can clear them', () => {
    const body = toPayload({ ...emptyApplication, company: 'A', role: 'B', appliedOn: '', ctc: '' });
    expect(body).toMatchObject({ ctc: null, jobLink: null, appliedOn: null, deadline: null });
  });

  it('reads a local date input as local midnight, not UTC', () => {
    const body = toPayload({ ...emptyApplication, company: 'A', role: 'B', appliedOn: '2026-12-01' });
    const d = new Date(body.appliedOn);
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 11, 1, 0]);
  });

  it('round-trips an API document', () => {
    const values = toFormValues({ company: 'A', role: 'B', ctc: 12, deadline: null, notes: null });
    expect(values.ctc).toBe('12');
    expect(values.deadline).toBe('');
    expect(values.notes).toBe('');
  });
});

describe('format helpers', () => {
  it('formats CTC and stipend', () => {
    expect(formatCTC(12.5, 'LPA')).toBe('₹12.5 LPA');
    expect(formatCTC(80000, 'per_month')).toBe('₹80k/mo');
    expect(formatCTC(null)).toBe('—');
  });

  it('marks deadlines under 24h as urgent', () => {
    const now = new Date('2026-12-14T10:00:00');
    expect(countdown(new Date('2026-12-14T20:00:00'), now)).toEqual({ label: 'in 10h', urgent: true });
    expect(countdown(new Date('2026-12-17T10:00:00'), now)).toEqual({ label: 'in 3 days', urgent: false });
  });
});
