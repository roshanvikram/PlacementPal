import { Company } from '../models/Company.js';
import { Opening } from '../models/Opening.js';
import { buildCatalogue } from './catalogue.js';
import { invalidateCatalogue } from '../services/catalogue.js';

/** Upserts every company and opening. Safe to re-run: keys are the company slug and slug+role. */
export async function seedCatalogue() {
  const { companies, openings } = buildCatalogue();
  await Company.bulkWrite(
    companies.map((c) => ({ updateOne: { filter: { slug: c.slug }, update: { $set: c }, upsert: true } }))
  );
  await Opening.bulkWrite(
    openings.map((o) => ({
      updateOne: { filter: { companySlug: o.companySlug, role: o.role }, update: { $set: o }, upsert: true },
    }))
  );
  invalidateCatalogue();
  return { companies: companies.length, openings: openings.length };
}
