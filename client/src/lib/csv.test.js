import { describe, expect, it } from 'vitest';
import { parseCsv, toImportRows } from './csv.js';

describe('parseCsv', () => {
  it('reads headers, quoted commas, escaped quotes and CRLF', () => {
    const text = '﻿company,role,notes\r\n"Acme, Inc",SDE,"said ""hi"""\r\nGoogle,STEP,\r\n';
    expect(parseCsv(text)).toEqual([
      { company: 'Acme, Inc', role: 'SDE', notes: 'said "hi"' },
      { company: 'Google', role: 'STEP' },
    ]);
  });

  it('keeps newlines inside quotes and skips blank lines', () => {
    expect(parseCsv('company,notes\n\nX,"a\nb"\n')).toEqual([{ company: 'X', notes: 'a\nb' }]);
  });

  it('undoes the export formula guard', () => {
    expect(parseCsv("company,role\n'=Acme,Dev")).toEqual([{ company: '=Acme', role: 'Dev' }]);
  });
});

describe('toImportRows', () => {
  it('drops unknown columns such as createdAt or user', () => {
    expect(toImportRows([{ company: 'A', role: 'B', createdAt: 'x', user: 'evil' }])).toEqual([{ company: 'A', role: 'B' }]);
  });
});
