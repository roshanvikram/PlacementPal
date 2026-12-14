import { describe, it, expect } from 'vitest';
import { fitIdf, vectorize, cosine } from '../src/ml/tfidf.js';
import { fitLogistic, predict } from '../src/ml/logistic.js';
import { buildModel, createScorer, checkEligibility, PRIOR } from '../src/ml/engine.js';

describe('TF-IDF', () => {
  it('scores identical documents 1 and unrelated ones 0', () => {
    const docs = [['a', 'b'], ['c', 'd'], ['a', 'c']];
    const m = fitIdf(docs);
    expect(cosine(vectorize(['a', 'b'], m), vectorize(['a', 'b'], m))).toBeCloseTo(1);
    expect(cosine(vectorize(['a', 'b'], m), vectorize(['c', 'd'], m))).toBe(0);
  });
});

describe('Logistic regression', () => {
  it('learns a separable pattern and stays at the prior with no data', () => {
    const X = [[1, 0], [1, 0.1], [1, 0.9], [1, 1]];
    const y = [0, 0, 1, 1];
    const w = fitLogistic(X, y, { prior: [0, 0], lambda: 0.01, iterations: 2000, lr: 1 });
    expect(predict(w, [1, 1])).toBeGreaterThan(0.7);
    expect(predict(w, [1, 0])).toBeLessThan(0.3);
    expect(fitLogistic([], [], { prior: [1, 2] })).toEqual([1, 2]);
  });
});

describe('Opening scorer', () => {
  const openings = [
    { _id: '1', role: 'Frontend Engineer', sector: 'SaaS', skills: ['React', 'JavaScript', 'CSS'], type: 'Full-time', ctc: 20, compensationUnit: 'LPA', minCgpa: 7, branches: ['CSE'], batch: [2027] },
    { _id: '2', role: 'Process Engineer', sector: 'FMCG', skills: ['Six Sigma', 'Process Design'], type: 'Full-time', ctc: 9, compensationUnit: 'LPA', minCgpa: 7, branches: ['CHEM'], batch: [2027] },
  ];
  const model = buildModel(openings);
  const user = { skills: ['reactjs', 'JS'], cgpa: 8, branch: 'CSE', graduationYear: 2027 };
  const scorer = createScorer(model, { user, applications: [], openingsById: new Map() });

  it('ranks the matching role first, understands skill synonyms and lists the gap', () => {
    const fe = scorer.score(openings[0]);
    const pe = scorer.score(openings[1]);
    expect(fe.match).toBeGreaterThan(pe.match);
    expect(fe.matchedSkills).toEqual(['React', 'JavaScript']);
    expect(fe.missingSkills).toEqual(['CSS']);
    expect(fe.chance).toBeGreaterThan(pe.chance);
  });

  it('uses the prior when there is no history', () => {
    expect(scorer.trainedOn).toBe(0);
    expect(Object.values(scorer.weights)).toEqual(PRIOR);
  });

  it('explains why a student is not eligible', () => {
    const r = checkEligibility(openings[1], { cgpa: 6.5, branch: 'CSE', graduationYear: 2028 });
    expect(r.eligible).toBe(false);
    expect(r.reasons).toHaveLength(3);
  });
});
