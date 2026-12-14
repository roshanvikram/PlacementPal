// Escapes regex metacharacters so user search text is matched literally
// (prevents ReDoS / regex injection like "(a+)+$").
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
