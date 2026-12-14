// Minimal RFC-4180 CSV helpers (quotes, commas and newlines inside fields).

// Spreadsheet apps run cells starting with = + - @ as formulas ("CSV injection"),
// so those get a leading apostrophe on export.
const neutralise = (value) => (/^[=+\-@\t\r]/.test(value) ? `'${value}` : value);

export function toCsv(headers, rows) {
  const cell = (v) => {
    if (v === null || v === undefined) return '';
    const s = neutralise(v instanceof Date ? v.toISOString() : String(v));
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    headers.map(cell).join(','),
    ...rows.map((r) => headers.map((h) => cell(r[h])).join(',')),
  ].join('\r\n');
}
