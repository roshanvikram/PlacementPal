import { Application } from '../models/Application.js';
import { Round } from '../models/Round.js';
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
  const app = new Application({ ...req.body, user: req.user.id });
  // Default the applied date to today unless it's still on the wishlist.
  if (!app.appliedOn && app.status !== 'Wishlist') app.appliedOn = new Date();
  await app.save();
  res.status(201).json({ success: true, data: app });
}

export async function getApplication(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  res.json({ success: true, data: app });
}

export async function updateApplication(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  app.set(req.body);
  if (req.body.status && req.body.status !== 'Wishlist' && !app.appliedOn) {
    app.appliedOn = new Date();
  }
  await app.save(); // save() (not findOneAndUpdate) so the statusHistory hook runs
  res.json({ success: true, data: app });
}

export async function updateApplicationStatus(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  if (app.status !== req.body.status) {
    app.status = req.body.status;
    if (app.status !== 'Wishlist' && !app.appliedOn) app.appliedOn = new Date();
    await app.save();
  }
  res.json({ success: true, data: app });
}

export async function deleteApplication(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  await Round.deleteMany({ application: app._id, user: req.user.id });
  await app.deleteOne();
  res.status(204).end();
}
