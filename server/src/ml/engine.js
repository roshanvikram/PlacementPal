import { fitIdf, vectorize, cosine } from './tfidf.js';
import { openingTerms, profileTerms, normaliseSkill } from './text.js';
import { fitLogistic, predict } from './logistic.js';

// Prior weights for: [bias, match, eligible, referral, ctcPercentile, internship].
// Domain knowledge stands in for data until a student has enough history to learn from.
export const PRIOR = [-2, 2.6, 1.2, 1.1, -0.9, 0.3];
const FEATURE_NAMES = ['bias', 'match', 'eligible', 'referral', 'pay', 'internship'];
const PROGRESSED = new Set(['OA', 'Interview', 'Offer']);
const STALE_DAYS = 21;

/** Builds the reusable model for a catalogue: IDF weights, opening vectors and pay percentiles. */
export function buildModel(openings) {
  const docs = openings.map(openingTerms);
  const idfModel = fitIdf(docs);
  const vectors = new Map(openings.map((o, i) => [String(o._id), vectorize(docs[i], idfModel)]));
  const pay = { LPA: [], per_month: [] };
  for (const o of openings) if (o.ctc != null) pay[o.compensationUnit ?? 'LPA'].push(o.ctc);
  for (const k of Object.keys(pay)) pay[k].sort((a, b) => a - b);
  return { idfModel, vectors, pay };
}

const percentile = (sorted, v) => {
  if (!sorted.length || v == null) return 0.5;
  let lo = 0;
  while (lo < sorted.length && sorted[lo] < v) lo++;
  return lo / sorted.length;
};

export function checkEligibility(opening, user) {
  const reasons = [];
  if (user.cgpa != null && opening.minCgpa != null && user.cgpa < opening.minCgpa)
    reasons.push(`Needs CGPA ${opening.minCgpa}+ (you have ${user.cgpa})`);
  if (user.branch && opening.branches?.length && !opening.branches.includes(user.branch))
    reasons.push(`Open to ${opening.branches.join(', ')}`);
  if (user.graduationYear && opening.batch?.length && !opening.batch.includes(user.graduationYear))
    reasons.push(`For the ${opening.batch.join(' / ')} batch`);
  const incomplete = user.cgpa == null || !user.branch || !user.graduationYear;
  return { eligible: reasons.length === 0, reasons, incomplete };
}

function skillMatch(opening, userSkills) {
  const have = new Set(userSkills.map(normaliseSkill));
  const matched = [];
  const missing = [];
  for (const s of opening.skills ?? []) (have.has(normaliseSkill(s)) ? matched : missing).push(s);
  return { matched, missing, coverage: opening.skills?.length ? matched.length / opening.skills.length : 0 };
}

/**
 * Creates a scorer for one student. Learns their interview-chance weights from their own
 * application history (MAP logistic regression around PRIOR), then scores any opening.
 */
export function createScorer(model, { user, applications, openingsById }) {
  const skills = user.skills ?? [];
  const profileVec = vectorize(
    profileTerms({
      skills,
      appliedRoles: applications.map((a) => a.role),
      appliedSectors: applications.map((a) => openingsById.get(String(a.opening))?.sector).filter(Boolean),
    }),
    model.idfModel
  );
  let maxCos = 0;
  for (const v of model.vectors.values()) maxCos = Math.max(maxCos, cosine(profileVec, v));
  maxCos ||= 1;

  const matchOf = (opening) => {
    const vec = model.vectors.get(String(opening._id)) ?? vectorize(openingTerms(opening), model.idfModel);
    const sim = cosine(profileVec, vec) / maxCos;
    const sm = skillMatch(opening, skills);
    const score = skills.length ? 0.65 * sm.coverage + 0.35 * sim : sim * 0.6;
    return { score: Math.round(Math.min(1, score) * 100), ...sm };
  };

  const features = (opening, match, eligible, referral) => [
    1,
    match / 100,
    eligible ? 1 : 0,
    referral ? 1 : 0,
    percentile(model.pay[opening.compensationUnit ?? 'LPA'] ?? [], opening.ctc),
    opening.type === 'Internship' ? 1 : 0,
  ];

  // Training data: the student's applications whose outcome is known.
  const X = [];
  const y = [];
  const now = Date.now();
  for (const a of applications) {
    const reached = a.statusHistory?.some((h) => PROGRESSED.has(h.status)) || PROGRESSED.has(a.status);
    const ageDays = a.appliedOn ? (now - new Date(a.appliedOn)) / 86400000 : 0;
    let label = null;
    if (reached) label = 1;
    else if (a.status === 'Rejected' || a.status === 'Withdrawn') label = 0;
    else if (a.status === 'Applied' && ageDays > STALE_DAYS) label = 0;
    if (label == null) continue;
    const source = openingsById.get(String(a.opening)) ?? { role: a.role, skills: [], type: a.type, ctc: a.ctc, compensationUnit: a.compensationUnit };
    X.push(features(source, matchOf(source).score, true, a.source === 'Referral'));
    y.push(label);
  }
  const weights = fitLogistic(X, y, { prior: PRIOR, lambda: 4 });

  return {
    trainedOn: X.length,
    weights: Object.fromEntries(FEATURE_NAMES.map((n, i) => [n, Math.round(weights[i] * 100) / 100])),
    score(opening) {
      const match = matchOf(opening);
      const elig = checkEligibility(opening, user);
      const x = features(opening, match.score, elig.eligible, false);
      const chance = Math.round(predict(weights, x) * 100);
      // The two biggest contributions, in words, so the number is explainable.
      const factors = [];
      if (match.score >= 70) factors.push('Strong skill match');
      else if (match.score < 35) factors.push('Few of the required skills');
      if (!elig.eligible) factors.push('You may not meet the eligibility criteria');
      if (x[4] > 0.8) factors.push('Top-paying role, so competition is high');
      return {
        match: match.score,
        matchedSkills: match.matched,
        missingSkills: match.missing,
        eligible: elig.eligible,
        eligibilityReasons: elig.reasons,
        profileIncomplete: elig.incomplete,
        chance,
        factors,
      };
    },
  };
}
