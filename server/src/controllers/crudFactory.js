import { Application } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Builds list/create/update/delete handlers for a simple user-owned model.
 * Every query includes { user: req.user.id }, so one user can never see or
 * change another user's documents (they get a 404, same as a missing id).
 *
 * options:
 *   name          — used in error messages ("Task not found")
 *   searchFields  — fields matched by ?q= (case-insensitive, escaped)
 *   filterFields  — query params copied straight into the filter (already validated by zod)
 *   sort          — default sort
 *   populate      — e.g. 'application' to include the linked company/role
 *   beforeSave    — optional async hook (doc, req) for model-specific rules
 */
export function crudFactory(
  Model,
  { name, searchFields = [], filterFields = [], sort = { createdAt: -1 }, populate, beforeSave }
) {
  const withPopulate = (query) =>
    populate ? query.populate(populate, 'company role status') : query;

  // A linked application must belong to the same user.
  async function checkApplication(req) {
    const appId = req.body.application;
    if (!appId) return;
    const owned = await Application.exists({ _id: appId, user: req.user.id });
    if (!owned)
      throw ApiError.badRequest('Linked application not found', [
        { path: 'application', message: 'Application not found' },
      ]);
  }

  async function findOwned(req) {
    const doc = await Model.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) throw ApiError.notFound(`${name} not found`);
    return doc;
  }

  return {
    list: asyncHandler(async (req, res) => {
      const filter = { user: req.user.id };
      for (const field of filterFields) {
        if (req.query[field] === undefined) continue;
        const v = req.query[field];
        filter[field] = v === 'true' ? true : v === 'false' ? false : v;
      }
      if (req.query.q && searchFields.length) {
        const pattern = new RegExp(escapeRegex(req.query.q), 'i');
        filter.$or = searchFields.map((f) => ({ [f]: pattern }));
      }
      const items = await withPopulate(Model.find(filter).sort(sort).limit(500));
      res.json({ success: true, data: items, meta: { total: items.length } });
    }),

    create: asyncHandler(async (req, res) => {
      await checkApplication(req);
      const doc = new Model({ ...req.body, user: req.user.id });
      if (beforeSave) await beforeSave(doc, req);
      await doc.save();
      res.status(201).json({ success: true, data: await withPopulate(Model.findById(doc._id)) });
    }),

    update: asyncHandler(async (req, res) => {
      await checkApplication(req);
      const doc = await findOwned(req);
      doc.set(req.body);
      if (beforeSave) await beforeSave(doc, req);
      await doc.save();
      res.json({ success: true, data: await withPopulate(Model.findById(doc._id)) });
    }),

    remove: asyncHandler(async (req, res) => {
      const doc = await findOwned(req);
      await doc.deleteOne();
      res.status(204).end();
    }),
  };
}
