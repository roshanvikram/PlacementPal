import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Round } from '../models/Round.js';
import { APPLICATION_STATUSES } from '../models/constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const CLOSED_STATUSES = ['Offer', 'Rejected', 'Withdrawn'];

// Percentage with one decimal; 0 when there is nothing to divide by (never NaN).
const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

// Turns [{ _id: 'Applied', count: 3 }] into { Applied: 3, ... } with every key present.
const toCountMap = (rows, keys) =>
  Object.fromEntries(
    (keys ?? rows.map((r) => r._id)).map((k) => [k, rows.find((r) => r._id === k)?.count ?? 0])
  );

export async function overview(req, res) {
  const userId = req.user._id;
  const now = new Date();
  const weekAhead = new Date(now.getTime() + 7 * DAY_MS);

  const [[apps], [rounds]] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byType: [{ $group: { _id: '$type', count: { $sum: 1 } } }],
          bySource: [{ $group: { _id: '$source', count: { $sum: 1 } } }],
          // Funnel counts apps that *ever* reached a stage, using statusHistory.
          funnel: [
            {
              $group: {
                _id: null,
                applied: { $sum: { $cond: [{ $ne: ['$status', 'Wishlist'] }, 1, 0] } },
                oa: {
                  $sum: {
                    $cond: [
                      {
                        $gt: [
                          {
                            $size: {
                              $setIntersection: [
                                '$statusHistory.status',
                                ['OA', 'Interview', 'Offer'],
                              ],
                            },
                          },
                          0,
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
                interview: {
                  $sum: {
                    $cond: [
                      {
                        $gt: [
                          {
                            $size: {
                              $setIntersection: ['$statusHistory.status', ['Interview', 'Offer']],
                            },
                          },
                          0,
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
                offer: { $sum: { $cond: [{ $eq: ['$status', 'Offer'] }, 1, 0] } },
              },
            },
          ],
        },
      },
    ]),
    Round.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          cleared: { $sum: { $cond: [{ $eq: ['$result', 'Cleared'] }, 1, 0] } },
          upcoming: {
            $sum: {
              $cond: [
                { $and: [{ $gte: ['$scheduledAt', now] }, { $lte: ['$scheduledAt', weekAhead] }] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const byStatus = toCountMap(apps.byStatus, APPLICATION_STATUSES);
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const submitted = total - byStatus.Wishlist; // apps actually sent to a company
  const responded = submitted - byStatus.Applied - byStatus.Withdrawn;
  const funnel = apps.funnel[0] ?? { applied: 0, oa: 0, interview: 0, offer: 0 };
  delete funnel._id;

  res.json({
    success: true,
    data: {
      total,
      byStatus,
      byType: toCountMap(apps.byType),
      bySource: toCountMap(apps.bySource),
      funnel,
      responseRate: percent(responded, submitted),
      offerRate: percent(byStatus.Offer, submitted),
      roundsCleared: rounds?.cleared ?? 0,
      roundsTotal: rounds?.total ?? 0,
      roundsNext7Days: rounds?.upcoming ?? 0,
    },
  });
}

export async function activity(req, res) {
  const { tz } = req.query;
  const WEEKS = 8;
  const since = new Date(Date.now() - WEEKS * 7 * DAY_MS);

  const rows = await Application.aggregate([
    { $match: { user: req.user._id, status: { $ne: 'Wishlist' } } },
    { $addFields: { date: { $ifNull: ['$appliedOn', '$createdAt'] } } },
    { $match: { date: { $gte: since } } },
    {
      $group: {
        _id: { $dateTrunc: { date: '$date', unit: 'week', startOfWeek: 'monday', timezone: tz } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Ask MongoDB for the start of the current week in the same time zone,
  // then fill in weeks with no applications so the chart always has 8 points.
  const [{ week: thisWeek }] = await mongoose.connection.db
    .aggregate([
      { $documents: [{}] },
      {
        $project: {
          week: {
            $dateTrunc: { date: '$$NOW', unit: 'week', startOfWeek: 'monday', timezone: tz },
          },
        },
      },
    ])
    .toArray();
  const data = Array.from({ length: WEEKS }, (_, i) => {
    const weekStart = new Date(thisWeek.getTime() - (WEEKS - 1 - i) * 7 * DAY_MS);
    const row = rows.find((r) => Math.abs(r._id.getTime() - weekStart.getTime()) < DAY_MS);
    return { weekStart: weekStart.toISOString(), count: row?.count ?? 0 };
  });

  res.json({ success: true, data });
}

export async function upcoming(req, res) {
  const now = new Date();
  const until = new Date(now.getTime() + 7 * DAY_MS);

  const [deadlines, rounds] = await Promise.all([
    Application.find({
      user: req.user.id,
      deadline: { $gte: now, $lte: until },
      status: { $nin: CLOSED_STATUSES },
    })
      .select('company role status deadline')
      .lean(),
    Round.find({ user: req.user.id, scheduledAt: { $gte: now, $lte: until } })
      .populate('application', 'company role status')
      .lean(),
  ]);

  const items = [
    ...deadlines.map((a) => ({
      kind: 'deadline',
      id: `d-${a._id}`,
      applicationId: a._id,
      company: a.company,
      role: a.role,
      date: a.deadline,
    })),
    ...rounds
      .filter((r) => r.application) // skip orphans, just in case
      .map((r) => ({
        kind: 'round',
        id: `r-${r._id}`,
        applicationId: r.application._id,
        company: r.application.company,
        role: r.application.role,
        roundType: r.type,
        date: r.scheduledAt,
      })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));

  res.json({ success: true, data: items });
}

export async function recent(req, res) {
  const items = await Application.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: '$statusHistory' },
    { $sort: { 'statusHistory.changedAt': -1 } },
    { $limit: 12 },
    {
      $project: {
        _id: 0,
        applicationId: '$_id',
        company: 1,
        role: 1,
        status: '$statusHistory.status',
        changedAt: '$statusHistory.changedAt',
      },
    },
  ]);
  res.json({ success: true, data: items });
}
