import { useState } from 'react';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { GlassCard, CardHeader } from '../ui/GlassCard.jsx';
import { Button } from '../ui/Button.jsx';
import { Input, Select } from '../ui/Field.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { authApi } from '../../api/auth.js';
import { useQueryClient } from '@tanstack/react-query';

const BRANCHES = ['CSE', 'IT', 'AI&DS', 'ECE', 'EEE', 'EIE', 'MECH', 'CIVIL', 'CHEM', 'Other'];
const SUGGESTED = ['JavaScript', 'React', 'Node.js', 'Python', 'Java', 'C++', 'SQL', 'MongoDB', 'Data Structures', 'Algorithms', 'Machine Learning', 'AWS', 'Docker', 'Git', 'TypeScript', 'Statistics', 'Excel', 'Communication'];

/** Skills, CGPA and branch power the match scores and eligibility checks on Opportunities. */
export function CareerCard() {
  const { user, updateUser } = useAuth();
  const qc = useQueryClient();
  const [skills, setSkills] = useState(user.skills ?? []);
  const [draft, setDraft] = useState('');
  const [cgpa, setCgpa] = useState(user.cgpa ?? '');
  const [branch, setBranch] = useState(user.branch ?? '');
  const [emails, setEmails] = useState(user.emailNotifications ?? true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const addSkill = (raw) => {
    const s = raw.trim().replace(/,$/, '');
    if (!s) return;
    if (!skills.some((x) => x.toLowerCase() === s.toLowerCase())) setSkills((list) => [...list, s].slice(0, 40));
    setDraft('');
  };

  const save = async () => {
    const value = cgpa === '' ? null : Number(cgpa);
    if (value !== null && (Number.isNaN(value) || value < 0 || value > 10)) return setError('CGPA must be between 0 and 10');
    setError('');
    setSaving(true);
    try {
      const updated = await authApi.updateProfile({ skills, cgpa: value, branch: branch || null, emailNotifications: emails });
      updateUser(updated);
      qc.invalidateQueries({ queryKey: ['openings'] });
      qc.invalidateQueries({ queryKey: ['companies', 'detail'] });
      toast.success('Career profile saved', { description: 'Match scores and eligibility are updated.' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const unused = SUGGESTED.filter((s) => !skills.some((x) => x.toLowerCase() === s.toLowerCase())).slice(0, 10);

  return (
    <GlassCard strong className="p-5 sm:p-6">
      <CardHeader title="Career profile" description="Used for AI match scores, the skill gap and eligibility on Opportunities." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Skills"
            hint="Press Enter or comma to add"
            placeholder="e.g. React"
            value={draft}
            onChange={(e) => (e.target.value.endsWith(',') ? addSkill(e.target.value) : setDraft(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); addSkill(draft); }
              if (e.key === 'Backspace' && !draft && skills.length) setSkills((l) => l.slice(0, -1));
            }}
          />
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Your skills">
            {skills.map((s) => (
              <li key={s} className="flex items-center gap-1 rounded-lg bg-indigo-500/15 py-1 pr-1 pl-2.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                {s}
                <button type="button" onClick={() => setSkills((l) => l.filter((x) => x !== s))} className="grid size-5 place-items-center rounded-md hover:bg-indigo-500/20" aria-label={`Remove ${s}`}>
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {unused.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-400">Suggestions:</span>
              {unused.map((s) => (
                <button key={s} type="button" onClick={() => addSkill(s)} className="rounded-lg border border-dashed border-slate-300 px-2 py-0.5 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 dark:border-white/15 dark:text-slate-400">
                  + {s}
                </button>
              ))}
            </div>
          )}
        </div>
        <Input label="CGPA" inputMode="decimal" placeholder="8.2" value={cgpa} onChange={(e) => setCgpa(e.target.value)} error={error.startsWith('CGPA') ? error : undefined} />
        <Select label="Branch" placeholder="Select your branch" options={BRANCHES} value={branch} onChange={(e) => setBranch(e.target.value)} />
        <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700 sm:col-span-2 dark:text-slate-200">
          <input type="checkbox" className="size-4 accent-indigo-600" checked={emails} onChange={(e) => setEmails(e.target.checked)} />
          Email me a confirmation when I apply to an opening
        </label>
        {error && !error.startsWith('CGPA') && <p className="text-sm text-rose-600 sm:col-span-2" role="alert">{error}</p>}
        <div className="flex justify-end sm:col-span-2">
          <Button onClick={save} loading={saving}>Save career profile</Button>
        </div>
      </div>
    </GlassCard>
  );
}
