import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { extraApi } from '../../api/resources.js';
import { parseCsv, toImportRows } from '../../lib/csv.js';
import { GlassCard, CardHeader } from '../ui/GlassCard.jsx';
import { Button } from '../ui/Button.jsx';

const SAMPLE = 'company,role,type,status,ctc,location,source,deadline\nAtlassian,SDE Intern,Internship,Applied,1.2,Bengaluru,Campus,2027-01-20';
const MAX_ROWS = 200;
const MAX_BYTES = 1024 * 1024;

export function DataCard() {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const qc = useQueryClient();

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-picking the same file
    if (!file) return;
    if (file.size > MAX_BYTES) return toast.error('That file is over 1 MB');
    setBusy(true);
    setReport(null);
    try {
      const rows = toImportRows(parseCsv(await file.text()));
      if (!rows.length) throw new Error('No rows found — the first line must be a header (company,role,…)');
      if (rows.length > MAX_ROWS) throw new Error(`Import up to ${MAX_ROWS} rows at a time (this file has ${rows.length})`);
      const result = await extraApi.importApplications(rows);
      setReport({ ...result, total: rows.length });
      qc.invalidateQueries({ queryKey: ['applications'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      if (result.imported) toast.success(`Imported ${result.imported} application${result.imported === 1 ? '' : 's'}`);
      else toast.error('Nothing was imported — see the errors below');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassCard className="p-5 sm:p-6">
      <CardHeader title="Your data" description="Bring in an old spreadsheet, or take everything with you." action={<FileSpreadsheet className="size-5 text-slate-400" aria-hidden="true" />} />
      <div className="flex flex-wrap gap-3">
        {/* A plain link: the browser sends the session cookie and saves the file itself. */}
        <a
          href={extraApi.exportUrl()}
          download
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-900/10 bg-white/70 px-4 text-sm font-medium text-slate-800 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
        >
          <Download className="size-4" aria-hidden="true" /> Export CSV
        </a>
        <Button variant="secondary" loading={busy} onClick={() => fileRef.current?.click()}>
          <Upload className="size-4" aria-hidden="true" /> Import CSV
        </Button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={onFile} aria-label="CSV file to import" />
      </div>
      <details className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        <summary className="cursor-pointer font-medium text-slate-700 dark:text-slate-300">CSV format</summary>
        <p className="mt-2">The first row names the columns. Only company and role are required; status defaults to Applied.</p>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900/5 p-3 text-xs dark:bg-white/5">{SAMPLE}</pre>
      </details>
      {report && (
        <div className="mt-4 rounded-xl bg-slate-900/5 p-4 text-sm dark:bg-white/5" role="status">
          <p className="font-medium text-slate-900 dark:text-white">
            Imported {report.imported} of {report.total} rows
          </p>
          {report.errors.length > 0 && (
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-rose-600 dark:text-rose-400">
              {report.errors.map((e) => (
                <li key={e.row}>
                  Row {e.row}: {e.issues.join('; ')}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </GlassCard>
  );
}
