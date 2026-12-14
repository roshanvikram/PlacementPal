import { Application } from '../models/Application.js';
import { User } from '../models/User.js';
import { getCatalogue } from '../services/catalogue.js';
import { createScorer } from '../ml/engine.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { env } from '../config/env.js';
import { mailer, applicationConfirmationEmail } from '../utils/mailer.js';

const APP_FIELDS = 'role type status source ctc compensationUnit appliedOn statusHistory opening';

// Loads everything needed to score openings for the signed-in student in two queries.
async function context(req) {
  const [catalogue, applications] = await Promise.all([
    getCatalogue(),
    Application.find({ user: req.user.id }).select(APP_FIELDS).lean(),
  ]);
  const scorer = createScorer(catalogue.model, {
    user: req.user,
    applications,
    openingsById: catalogue.byId,
  });
  const appliedTo = new Map(applications.filter((a) => a.opening).map((a) => [String(a.opening), String(a._id)]));
  const saved = new Set((req.user.savedOpenings ?? []).map(String));
  return { catalogue, scorer, appliedTo, saved };
}

const present = (o, ctx) => {
  const id = String(o._id);
  return {
    id,
    company: o.company,
    companySlug: o.companySlug,
    sector: o.sector,
    role: o.role,
    type: o.type,
    mode: o.mode,
    location: o.location,
    ctc: o.ctc,
    compensationUnit: o.compensationUnit,
    skills: o.skills,
    branches: o.branches,
    minCgpa: o.minCgpa,
    batch: o.batch,
    positions: o.positions,
    description: o.description,
    deadline: o.deadline,
    postedAt: o.postedAt,
    applyUrl: o.applyUrl,
    website: ctx.catalogue.companyBySlug.get(o.companySlug)?.website,
    saved: ctx.saved.has(id),
    applicationId: ctx.appliedTo.get(id) ?? null,
    ...ctx.scorer.score(o),
  };
};

const SORTERS = {
  match: (a, b) => b.match - a.match || b.chance - a.chance,
  chance: (a, b) => b.chance - a.chance || b.match - a.match,
  deadline: (a, b) => new Date(a.deadline) - new Date(b.deadline),
  pay: (a, b) => (b.compensationUnit === 'LPA') - (a.compensationUnit === 'LPA') || (b.ctc ?? 0) - (a.ctc ?? 0),
  newest: (a, b) => new Date(b.postedAt) - new Date(a.postedAt),
};

export async function listOpenings(req, res) {
  const { q, type, mode, sector, location, company, eligible, saved, hideApplied, includeClosed, sort, page, limit } = req.query;
  const ctx = await context(req);
  const now = Date.now();
  const pattern = q ? new RegExp(escapeRegex(q), 'i') : null;

  let items = ctx.catalogue.openings.filter(
    (o) =>
      (includeClosed || !o.deadline || new Date(o.deadline).getTime() >= now) &&
      (!pattern || pattern.test(o.company) || pattern.test(o.role) || o.skills?.some((s) => pattern.test(s))) &&
      (!type?.length || type.includes(o.type)) &&
      (!mode?.length || mode.includes(o.mode)) &&
      (!sector || o.sector === sector) &&
      (!location || o.location === location) &&
      (!company || o.companySlug === company) &&
      (!saved || ctx.saved.has(String(o._id))) &&
      (!hideApplied || !ctx.appliedTo.has(String(o._id)))
  );
  items = items.map((o) => present(o, ctx));
  if (eligible) items = items.filter((o) => o.eligible);
  items.sort(SORTERS[sort]);

  const total = items.length;
  const facets = {
    sectors: [...new Set(ctx.catalogue.openings.map((o) => o.sector))].sort(),
    locations: [...new Set(ctx.catalogue.openings.map((o) => o.location))].sort(),
    companies: ctx.catalogue.companies.length,
    openings: ctx.catalogue.openings.length,
  };
  res.json({
    success: true,
    data: items.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)), facets, model: { trainedOn: ctx.scorer.trainedOn, weights: ctx.scorer.weights } },
  });
}

export async function recommendedOpenings(req, res) {
  const ctx = await context(req);
  const now = Date.now();
  const ranked = ctx.catalogue.openings
    .filter((o) => !ctx.appliedTo.has(String(o._id)) && (!o.deadline || new Date(o.deadline).getTime() >= now))
    .map((o) => present(o, ctx))
    .filter((o) => o.eligible)
    // Blend fit and odds so the list favours roles the student both suits and can get.
    .sort((a, b) => b.match * 0.6 + b.chance * 0.4 - (a.match * 0.6 + a.chance * 0.4));
  // Keep the list varied: at most two openings with the same role title.
  const perRole = new Map();
  const picked = [];
  for (const o of ranked) {
    const n = perRole.get(o.role) ?? 0;
    if (n >= 2) continue;
    perRole.set(o.role, n + 1);
    picked.push(o);
    if (picked.length === 6) break;
  }
  res.json({ success: true, data: picked, meta: { trainedOn: ctx.scorer.trainedOn, hasSkills: (req.user.skills ?? []).length > 0 } });
}

export async function getOpening(req, res) {
  const ctx = await context(req);
  const o = ctx.catalogue.byId.get(req.params.id);
  if (!o) throw ApiError.notFound('Opening not found');
  const applicants = await Application.countDocuments({ opening: o._id });
  res.json({ success: true, data: { ...present(o, ctx), applicants, process: ctx.catalogue.companyBySlug.get(o.companySlug)?.process ?? [] } });
}

export async function applyToOpening(req, res) {
  const { byId } = await getCatalogue();
  const o = byId.get(req.params.id);
  if (!o) throw ApiError.notFound('Opening not found');
  if (o.deadline && new Date(o.deadline).getTime() < Date.now()) throw ApiError.badRequest('Applications for this role have closed');

  const existing = await Application.findOne({ user: req.user.id, opening: o._id }).select('_id').lean();
  if (existing) throw new ApiError(409, 'ALREADY_APPLIED', 'You have already applied to this role');

  const application = await Application.create({
    user: req.user.id,
    opening: o._id,
    company: o.company,
    role: o.role,
    type: o.type,
    status: 'Applied',
    ctc: o.ctc,
    compensationUnit: o.compensationUnit,
    location: o.location,
    jobLink: o.applyUrl,
    source: 'Company Site',
    deadline: o.deadline,
    notes: `Applied from PlacementPal opportunities. Required skills: ${o.skills.join(', ')}.`,
  });

  // The application is saved either way; a failed email is logged, not shown as an error.
  let email = 'disabled';
  if (!req.user.emailNotifications) email = 'off';
  else if (mailer.enabled) {
    try {
      await mailer.send({
        to: req.user.email,
        ...applicationConfirmationEmail({
          name: req.user.name,
          company: o.company,
          role: o.role,
          location: o.location,
          deadline: o.deadline,
          appUrl: `${env.CLIENT_URL}/applications/${application.id}`,
        }),
      });
      email = 'sent';
    } catch (err) {
      console.error('Apply confirmation email failed:', err.message);
      email = 'failed';
    }
  }

  res.status(201).json({ success: true, data: { application, email } });
}

export async function saveOpening(req, res) {
  const { byId } = await getCatalogue();
  if (!byId.has(req.params.id)) throw ApiError.notFound('Opening not found');
  await User.updateOne({ _id: req.user.id }, { $addToSet: { savedOpenings: req.params.id } });
  res.json({ success: true, data: { saved: true } });
}

export async function unsaveOpening(req, res) {
  await User.updateOne({ _id: req.user.id }, { $pull: { savedOpenings: req.params.id } });
  res.json({ success: true, data: { saved: false } });
}

export async function listCompanies(req, res) {
  const { q, sector } = req.query;
  const { companies, openings } = await getCatalogue();
  const counts = new Map();
  const now = Date.now();
  for (const o of openings) if (!o.deadline || new Date(o.deadline).getTime() >= now) counts.set(o.companySlug, (counts.get(o.companySlug) ?? 0) + 1);
  const pattern = q ? new RegExp(escapeRegex(q), 'i') : null;
  const data = companies
    .filter((c) => (!pattern || pattern.test(c.name) || pattern.test(c.sector)) && (!sector || c.sector === sector))
    .map((c) => ({ slug: c.slug, name: c.name, sector: c.sector, hq: c.hq, website: c.website, size: c.size, openings: counts.get(c.slug) ?? 0 }))
    .sort((a, b) => b.openings - a.openings || a.name.localeCompare(b.name));
  res.json({ success: true, data, meta: { total: data.length, sectors: [...new Set(companies.map((c) => c.sector))].sort() } });
}

export async function getCompany(req, res) {
  const ctx = await context(req);
  const c = ctx.catalogue.companyBySlug.get(req.params.slug);
  if (!c) throw ApiError.notFound('Company not found');
  const openings = ctx.catalogue.openings.filter((o) => o.companySlug === c.slug).map((o) => present(o, ctx));
  const { _id, __v, createdAt, updatedAt, ...company } = c; // eslint-disable-line no-unused-vars
  res.json({ success: true, data: { ...company, id: String(_id), openings } });
}
