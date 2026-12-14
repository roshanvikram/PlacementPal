import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Round } from '../models/Round.js';
import { Task } from '../models/Task.js';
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

const HOUR_MS = 60 * 60 * 1000;
const STALE_DAYS = 14;

/**
 * Reminders computed from live data (nothing stored), newest problems first:
 * deadlines in 48h, rounds in 24h, past rounds still "Pending",
 * applications with no reply for 14 days, overdue tasks.
 */
export async function notifications(req, res) {
  const user = req.user._id;
  const now = Date.now();
  const [deadlines, soonRounds, pendingRounds, stale, overdue] = await Promise.all([
    Application.find({
      user,
      status: { $nin: CLOSED_STATUSES },
      deadline: { $gte: new Date(now), $lte: new Date(now + 48 * HOUR_MS) },
    }).lean(),
    Round.find({ user, scheduledAt: { $gte: new Date(now), $lte: new Date(now + 24 * HOUR_MS) } })
      .populate('application', 'company role')
      .lean(),
    Round.find({ user, result: 'Pending', scheduledAt: { $lt: new Date(now) } })
      .populate('application', 'company role')
      .lean(),
    Application.find({
      user,
      status: 'Applied',
      updatedAt: { $lt: new Date(now - STALE_DAYS * DAY_MS) },
    }).lean(),
    Task.find({ user, done: false, dueDate: { $lt: new Date(now) } }).lean(),
  ]);

  const items = [
    ...deadlines.map((a) => ({
      id: `deadline-${a._id}`,
      kind: 'deadline',
      severity: a.deadline - now < 24 * HOUR_MS ? 'high' : 'medium',
      title: `${a.company} deadline`,
      body: `${a.role} closes soon`,
      date: a.deadline,
      link: `/applications/${a._id}`,
    })),
    ...soonRounds
      .filter((r) => r.application)
      .map((r) => ({
        id: `round-${r._id}`,
        kind: 'round',
        severity: 'high',
        title: `${r.type} round with ${r.application.company}`,
        body: 'Coming up in the next 24 hours',
        date: r.scheduledAt,
        link: `/applications/${r.application._id}`,
      })),
    ...pendingRounds
      .filter((r) => r.application)
      .map((r) => ({
        id: `result-${r._id}`,
        kind: 'result',
        severity: 'medium',
        title: `How did the ${r.application.company} ${r.type} round go?`,
        body: 'Update the result to keep your stats accurate',
        date: r.scheduledAt,
        link: `/applications/${r.application._id}`,
      })),
    ...stale.map((a) => ({
      id: `stale-${a._id}`,
      kind: 'follow-up',
      severity: 'low',
      title: `Follow up with ${a.company}`,
      body: `No update on ${a.role} for ${STALE_DAYS}+ days`,
      date: a.updatedAt,
      link: `/applications/${a._id}`,
    })),
    ...overdue.map((t) => ({
      id: `task-${t._id}`,
      kind: 'task',
      severity: 'medium',
      title: `Overdue: ${t.title}`,
      body: 'Task past its due date',
      date: t.dueDate,
      link: '/tasks',
    })),
  ];

  const rank = { high: 0, medium: 1, low: 2 };
  items.sort((a, b) => rank[a.severity] - rank[b.severity] || new Date(a.date) - new Date(b.date));
  res.json({ success: true, data: items, meta: { total: items.length } });
}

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

// Applications sent per week (Monday start, user's time zone), oldest first, always `weeks` long.
async function weeklyCounts(userId, tz, weeks) {
  const since = new Date(Date.now() - weeks * 7 * DAY_MS);
  const rows = await Application.aggregate([
    { $match: { user: userId, status: { $ne: 'Wishlist' } } },
    { $addFields: { date: { $ifNull: ['$appliedOn', '$createdAt'] } } },
    { $match: { date: { $gte: since } } },
    {
      $group: {
        _id: { $dateTrunc: { date: '$date', unit: 'week', startOfWeek: 'monday', timezone: tz } },
        count: { $sum: 1 },
      },
    },
  ]);

  // Ask MongoDB for the start of the current week in the same time zone.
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

  return Array.from({ length: weeks }, (_, i) => {
    const weekStart = new Date(thisWeek.getTime() - (weeks - 1 - i) * 7 * DAY_MS);
    const row = rows.find((r) => Math.abs(r._id.getTime() - weekStart.getTime()) < DAY_MS);
    return { weekStart: weekStart.toISOString(), count: row?.count ?? 0 };
  });
}

export async function activity(req, res) {
  const data = await weeklyCounts(req.user._id, req.query.tz, 8);
  res.json({ success: true, data });
}

// Weekly goal progress + streak of consecutive weeks that hit the goal.
export async function goals(req, res) {
  const goal = req.user.weeklyGoal ?? 5;
  const weeks = await weeklyCounts(req.user._id, req.query.tz, 12);
  const thisWeek = weeks.at(-1).count;

  // The current week only counts once it's met; otherwise start from last week.
  let streak = 0;
  for (let i = weeks.length - (thisWeek >= goal ? 1 : 2); i >= 0 && weeks[i].count >= goal; i--)
    streak++;
  const best = weeks.reduce((max, w) => Math.max(max, w.count), 0);

  res.json({
    success: true,
    data: {
      weeklyGoal: goal,
      thisWeek,
      remaining: Math.max(goal - thisWeek, 0),
      progress: Math.min(Math.round((thisWeek / goal) * 100), 100),
      streak,
      bestWeek: best,
      weeks: weeks.map((w) => ({ ...w, met: w.count >= goal })),
    },
  });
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
