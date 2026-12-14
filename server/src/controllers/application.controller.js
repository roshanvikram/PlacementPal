import { Application } from '../models/Application.js';
import { Round } from '../models/Round.js';
import { Task } from '../models/Task.js';
import { Contact } from '../models/Contact.js';
import { Question } from '../models/Question.js';
import { createApplicationSchema } from '../validators/application.schema.js';
import { toCsv } from '../utils/csv.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';

// Every lookup includes user, so another user's id behaves exactly like a missing id (404).
export async function findOwnedApplication(userId, id) {
  const app = await Application.findOne({ _id: id, user: userId });
  if (!app) throw ApiError.notFound('Application not found');
  return app;
}

export async function listApplications(req, res) {
  const { status, type, q, from, to, sort, page, limit } = req.query;

  const filter = { user: req.user.id };
  if (status?.length) filter.status = { $in: status };
  if (type?.length) filter.type = { $in: type };
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }
  if (from || to) {
    filter.appliedOn = {};
    if (from) filter.appliedOn.$gte = from;
    if (to) filter.appliedOn.$lte = to;
  }

  // Secondary sort on _id keeps pagination stable when values tie.
  const field = sort.replace(/^-/, '');
  const direction = sort.startsWith('-') ? -1 : 1;
  const sortSpec = { [field]: direction, _id: direction };

  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort(sortSpec)
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function createApplication(req, res) {
  const app = await Application.create({ ...req.body, user: req.user.id });
  res.status(201).json({ success: true, data: app });
}

export async function getApplication(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  res.json({ success: true, data: app });
}

export async function updateApplication(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  app.set(req.body);
  await app.save(); // save() (not findOneAndUpdate) so the statusHistory hook runs
  res.json({ success: true, data: app });
}

export async function updateApplicationStatus(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  if (app.status !== req.body.status) {
    app.status = req.body.status;
    await app.save();
  }
  res.json({ success: true, data: app });
}

// Rounds belong to the application and go with it; tasks, contacts and
// questions are still useful on their own, so they are just unlinked.
async function removeApplications(userId, ids) {
  const scope = { user: userId, application: { $in: ids } };
  await Promise.all([
    Round.deleteMany(scope),
    Task.updateMany(scope, { application: null }),
    Contact.updateMany(scope, { application: null }),
    Question.updateMany(scope, { application: null }),
  ]);
  const { deletedCount } = await Application.deleteMany({ user: userId, _id: { $in: ids } });
  return deletedCount;
}

export async function deleteApplication(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  await removeApplications(req.user.id, [app._id]);
  res.status(204).end();
}

// POST /applications/bulk  { ids, action: 'status' | 'delete', status? }
export async function bulkAction(req, res) {
  const { ids, action, status } = req.body;
  if (action === 'delete') {
    const deleted = await removeApplications(req.user.id, ids);
    return res.json({ success: true, data: { affected: deleted } });
  }
  // Load + save each one so the statusHistory hook runs for every app.
  const apps = await Application.find({
    user: req.user.id,
    _id: { $in: ids },
    status: { $ne: status },
  });
  for (const app of apps) {
    app.status = status;
    await app.save();
  }
  res.json({ success: true, data: { affected: apps.length } });
}

// POST /applications/import  { items: [...] } — validates each row on its own,
// imports the good ones and reports the bad ones with their row number.
export async function importApplications(req, res) {
  const valid = [];
  const errors = [];
  req.body.items.forEach((item, index) => {
    const parsed = createApplicationSchema.safeParse(item);
    if (parsed.success) valid.push({ ...parsed.data, user: req.user.id });
    else
      errors.push({
        row: index + 1,
        issues: parsed.error.issues.map((i) => `${i.path.join('.') || 'row'}: ${i.message}`),
      });
  });
  const created = valid.length ? await Application.create(valid) : [];
  res
    .status(created.length ? 201 : 200)
    .json({ success: true, data: { imported: created.length, errors } });
}

const CSV_HEADERS = [
  'company',
  'role',
  'type',
  'status',
  'ctc',
  'compensationUnit',
  'location',
  'jobLink',
  'source',
  'priority',
  'appliedOn',
  'deadline',
  'notes',
  'createdAt',
];

export async function exportApplications(req, res) {
  const apps = await Application.find({ user: req.user.id }).sort({ createdAt: -1 }).lean();
  const csv = toCsv(CSV_HEADERS, apps);
  const date = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="placementpal-${date}.csv"`);
  res.send(`\uFEFF${csv}`); // BOM so Excel reads UTF-8 (₹, accents) correctly
}
