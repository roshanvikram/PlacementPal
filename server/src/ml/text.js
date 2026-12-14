// Turns skills and role titles into normalised terms for the vector-space model.

const SYNONYMS = {
  js: 'javascript', reactjs: 'react', 'react.js': 'react', node: 'node.js', nodejs: 'node.js',
  ts: 'typescript', py: 'python', ml: 'machine learning', dl: 'deep learning', dsa: 'data structures',
  'data structures and algorithms': 'data structures', mongo: 'mongodb', postgres: 'sql', mysql: 'sql',
  postgresql: 'sql', k8s: 'kubernetes', golang: 'go', 'c plus plus': 'c++', cpp: 'c++', expressjs: 'express',
  'express.js': 'express', aws: 'aws', gcp: 'cloud', azure: 'cloud', 'power bi': 'power bi', powerbi: 'power bi',
  sklearn: 'machine learning', tensorflow: 'deep learning', pytorch: 'pytorch', dbms: 'sql', oops: 'java',
};

const STOP = new Set(['and', 'the', 'for', 'with', 'of', 'a', 'an', 'to', 'in', 'on', 'at', 'intern', 'engineer', 'senior', 'junior', 'i', 'ii', '—', '-', '(ppo)']);

export const normaliseSkill = (s) => {
  const k = String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  return SYNONYMS[k] ?? k;
};

export const tokenize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .split(/[^a-z0-9+#.&]+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ''))
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(normaliseSkill);

/** Terms for an opening: every skill counts double (it is what the job needs), role words once. */
export const openingTerms = (o) => [
  ...(o.skills ?? []).flatMap((s) => [`skill:${normaliseSkill(s)}`, `skill:${normaliseSkill(s)}`]),
  ...tokenize(o.role).map((t) => `word:${t}`),
  `sector:${String(o.sector ?? '').toLowerCase()}`,
];

/** Terms for a student: their skills, plus words from roles and sectors they have applied to (interest). */
export const profileTerms = ({ skills = [], appliedRoles = [], appliedSectors = [] }) => [
  ...skills.flatMap((s) => [`skill:${normaliseSkill(s)}`, `skill:${normaliseSkill(s)}`]),
  ...appliedRoles.flatMap((r) => tokenize(r).map((t) => `word:${t}`)),
  ...appliedSectors.map((s) => `sector:${String(s).toLowerCase()}`),
];
