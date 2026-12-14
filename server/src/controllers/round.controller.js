import { Round } from '../models/Round.js';
import { ApiError } from '../utils/ApiError.js';
import { findOwnedApplication } from './application.controller.js';

async function findOwnedRound(userId, roundId) {
  const round = await Round.findOne({ _id: roundId, user: userId });
  if (!round) throw ApiError.notFound('Round not found');
  return round;
}

export async function listRounds(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  const rounds = await Round.find({ application: app._id, user: req.user.id }).sort({
    scheduledAt: 1,
  });
  res.json({ success: true, data: rounds });
}

export async function createRound(req, res) {
  const app = await findOwnedApplication(req.user.id, req.params.id);
  const round = await Round.create({ ...req.body, application: app._id, user: req.user.id });
  res.status(201).json({ success: true, data: round });
}

export async function updateRound(req, res) {
  const round = await findOwnedRound(req.user.id, req.params.roundId);
  round.set(req.body);
  await round.save();
  res.json({ success: true, data: round });
}

export async function deleteRound(req, res) {
  const round = await findOwnedRound(req.user.id, req.params.roundId);
  await round.deleteOne();
  res.status(204).end();
}

// GET /rounds?from=&to= — every round in a date range (calendar view).
export async function listRoundsInRange(req, res) {
  const rounds = await Round.find({
    user: req.user.id,
    scheduledAt: { $gte: req.query.from, $lte: req.query.to },
  })
    .sort({ scheduledAt: 1 })
    .populate('application', 'company role status');
  res.json({ success: true, data: rounds.filter((r) => r.application) });
}
