import { Opening } from '../models/Opening.js';
import { Company } from '../models/Company.js';
import { buildModel } from '../ml/engine.js';

// The catalogue is shared and rarely changes, so each server instance keeps it (and the
// fitted TF-IDF model) in memory for a few minutes instead of querying it on every request.
const TTL_MS = 10 * 60 * 1000;
let cache = null;
let loading = null;

export function invalidateCatalogue() {
  cache = null;
}

export async function getCatalogue() {
  if (cache && Date.now() - cache.at < TTL_MS) return cache;
  if (loading) return loading;
  loading = (async () => {
    const [openings, companies] = await Promise.all([Opening.find().lean(), Company.find().lean()]);
    const byId = new Map(openings.map((o) => [String(o._id), o]));
    const companyBySlug = new Map(companies.map((c) => [c.slug, c]));
    cache = { at: Date.now(), openings, companies, byId, companyBySlug, model: buildModel(openings) };
    return cache;
  })().finally(() => {
    loading = null;
  });
  return loading;
}
