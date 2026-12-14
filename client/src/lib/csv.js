/**
 * Parses CSV text (RFC 4180: quoted fields, "" escapes, commas/newlines inside quotes)
 * into an array of objects keyed by the header row.
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, ''); // drop Excel's BOM

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [header = [], ...body] = rows.filter((r) => r.some((c) => c.trim() !== ''));
  const keys = header.map((h) => h.trim());
  return body.map((r) =>
    Object.fromEntries(
      keys
        .map((k, i) => [k, (r[i] ?? '').trim().replace(/^'(?=[=+\-@])/, '')]) // undo our export's formula guard
        .filter(([k, v]) => k && v !== '')
    )
  );
}

// Only send fields the API knows; the server validates each row and reports bad ones.
const ALLOWED = ['company', 'role', 'type', 'status', 'ctc', 'compensationUnit', 'location', 'jobLink', 'source', 'priority', 'appliedOn', 'deadline', 'notes'];
export const toImportRows = (objects) => objects.map((o) => Object.fromEntries(Object.entries(o).filter(([k]) => ALLOWED.includes(k))));
