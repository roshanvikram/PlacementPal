/**
 * npm run seed — creates a demo account with ~15 realistic applications and rounds.
 * Safe to re-run: it deletes the demo user's old data first (and nobody else's).
 *
 *   Email:    demo@placementpal.dev
 *   Password: Demo@1234
 */
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Application } from '../src/models/Application.js';
import { Round } from '../src/models/Round.js';
import { Task } from '../src/models/Task.js';
import { Contact } from '../src/models/Contact.js';
import { Question } from '../src/models/Question.js';
import { Document } from '../src/models/Document.js';
import { seedCatalogue } from '../src/data/seedCatalogue.js';

const DEMO = {
  name: 'Roshan Vikram',
  email: 'demo@placementpal.dev',
  password: 'Demo@1234',
  college: 'VIT Vellore',
  graduationYear: 2027,
  branch: 'CSE',
  cgpa: 8.4,
  skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Python', 'SQL', 'Data Structures', 'Git'],
};

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n, hour = 10) => {
  const d = new Date(Date.now() - n * DAY);
  d.setHours(hour, 0, 0, 0);
  return d;
};
const daysFromNow = (n, hour = 10) => daysAgo(-n, hour);

// path: the statuses the app went through, with "days ago" for each step.
const APPS = [
  {
    company: 'Google',
    role: 'STEP Intern',
    type: 'Internship',
    ctc: 110000,
    unit: 'per_month',
    location: 'Bengaluru',
    source: 'Company Site',
    priority: 'High',
    path: [
      ['Applied', 40],
      ['OA', 33],
      ['Interview', 20],
      ['Offer', 4],
    ],
    rounds: [
      ['Coding', -33, 'Cleared'],
      ['Technical', -20, 'Cleared'],
      ['Technical', -12, 'Cleared'],
      ['HR', -6, 'Cleared'],
    ],
    notes: 'Team match with Cloud Storage. Offer letter expected next week.',
  },
  {
    company: 'Atlassian',
    role: 'SDE 1',
    type: 'Full-time',
    ctc: 32,
    unit: 'LPA',
    location: 'Bengaluru',
    source: 'Referral',
    priority: 'High',
    path: [
      ['Applied', 35],
      ['OA', 30],
      ['Interview', 18],
    ],
    rounds: [
      ['Coding', -30, 'Cleared'],
      ['Technical', -18, 'Cleared'],
      ['Managerial', 2, 'Pending'],
    ],
    notes: 'Referred by Priya (SRE). Values round focuses on "Open company, no BS".',
  },
  {
    company: 'Razorpay',
    role: 'Backend Engineer Intern',
    type: 'Internship+PPO',
    ctc: 60000,
    unit: 'per_month',
    location: 'Bengaluru',
    source: 'Campus',
    priority: 'High',
    path: [
      ['Applied', 14],
      ['OA', 6],
    ],
    deadline: daysFromNow(2, 23),
    rounds: [['Coding', 1, 'Pending']],
  },
  {
    company: 'Microsoft',
    role: 'SWE Intern',
    type: 'Internship',
    ctc: 125000,
    unit: 'per_month',
    location: 'Hyderabad',
    source: 'Campus',
    priority: 'High',
    path: [
      ['Applied', 28],
      ['OA', 22],
      ['Interview', 15],
      ['Rejected', 9],
    ],
    rounds: [
      ['Coding', -22, 'Cleared'],
      ['Technical', -15, 'Not Cleared'],
    ],
    notes: 'Struggled on the graph DP question. Revise Dijkstra variants.',
  },
  {
    company: 'Flipkart',
    role: 'SDE Intern',
    type: 'Internship+PPO',
    ctc: 80000,
    unit: 'per_month',
    location: 'Bengaluru',
    source: 'Campus',
    priority: 'Medium',
    path: [
      ['Applied', 21],
      ['OA', 16],
      ['Interview', 8],
    ],
    rounds: [
      ['Coding', -16, 'Cleared'],
      ['Technical', -8, 'Cleared'],
      ['Technical', 3, 'Pending'],
    ],
  },
  {
    company: 'Zomato',
    role: 'Product Engineer',
    type: 'Full-time',
    ctc: 24,
    unit: 'LPA',
    location: 'Gurugram',
    source: 'LinkedIn',
    priority: 'Medium',
    path: [
      ['Applied', 25],
      ['Rejected', 12],
    ],
    rounds: [],
  },
  {
    company: 'Swiggy',
    role: 'SDE 1',
    type: 'Full-time',
    ctc: 26,
    unit: 'LPA',
    location: 'Bengaluru',
    source: 'LinkedIn',
    priority: 'Medium',
    path: [['Applied', 10]],
    rounds: [],
  },
  {
    company: 'CRED',
    role: 'Backend Intern',
    type: 'Internship',
    ctc: 70000,
    unit: 'per_month',
    location: 'Bengaluru',
    source: 'Referral',
    priority: 'Medium',
    path: [
      ['Applied', 7],
      ['OA', 3],
    ],
    deadline: daysFromNow(0.6, 23),
    rounds: [['Aptitude', -2, 'Cleared']],
  },
  {
    company: 'Goldman Sachs',
    role: 'Summer Analyst',
    type: 'Internship',
    ctc: 150000,
    unit: 'per_month',
    location: 'Bengaluru',
    source: 'Campus',
    priority: 'High',
    path: [
      ['Applied', 48],
      ['OA', 42],
      ['Interview', 36],
      ['Rejected', 30],
    ],
    rounds: [
      ['Aptitude', -42, 'Cleared'],
      ['Coding', -40, 'Cleared'],
      ['Technical', -36, 'Not Cleared'],
    ],
  },
  {
    company: 'Juspay',
    role: 'Software Developer',
    type: 'Full-time',
    ctc: 21,
    unit: 'LPA',
    location: 'Bengaluru',
    source: 'Campus',
    priority: 'Low',
    path: [
      ['Applied', 18],
      ['Withdrawn', 11],
    ],
    rounds: [],
    notes: 'Withdrew — overlapping with Atlassian process.',
  },
  {
    company: 'Postman',
    role: 'SDE Intern',
    type: 'Internship',
    ctc: 75000,
    unit: 'per_month',
    location: 'Remote',
    source: 'Company Site',
    priority: 'Medium',
    path: [['Applied', 4]],
    deadline: daysFromNow(5, 18),
    rounds: [],
  },
  {
    company: 'Uber',
    role: 'Software Engineer I',
    type: 'Full-time',
    ctc: 45,
    unit: 'LPA',
    location: 'Bengaluru',
    source: 'Referral',
    priority: 'High',
    path: [['Wishlist', 3]],
    deadline: daysFromNow(6, 23),
    rounds: [],
  },
  {
    company: 'Stripe',
    role: 'Software Engineer Intern',
    type: 'Internship',
    ctc: 140000,
    unit: 'per_month',
    location: 'Remote',
    source: 'Company Site',
    priority: 'High',
    path: [['Wishlist', 2]],
    rounds: [],
  },
  {
    company: 'Adobe',
    role: 'MTS Intern',
    type: 'Internship+PPO',
    ctc: 100000,
    unit: 'per_month',
    location: 'Noida',
    source: 'Campus',
    priority: 'Medium',
    path: [
      ['Applied', 52],
      ['OA', 46],
      ['Rejected', 40],
    ],
    rounds: [['Coding', -46, 'Not Cleared']],
  },
  {
    company: 'PhonePe',
    role: 'SDE Intern',
    type: 'Internship',
    ctc: 65000,
    unit: 'per_month',
    location: 'Bengaluru',
    source: 'LinkedIn',
    priority: 'Low',
    path: [['Applied', 1]],
    rounds: [],
  },
];

async function seed() {
  await connectDB();

  const existing = await User.findOne({ email: DEMO.email });
  if (existing) {
    await Promise.all([
      Round.deleteMany({ user: existing._id }),
      Application.deleteMany({ user: existing._id }),
      Task.deleteMany({ user: existing._id }),
      Contact.deleteMany({ user: existing._id }),
      Question.deleteMany({ user: existing._id }),
      Document.deleteMany({ user: existing._id }),
    ]);
    await existing.deleteOne();
  }

  const user = await User.create({ ...DEMO, passwordHash: await bcrypt.hash(DEMO.password, 10) });

  // insertMany skips the pre-save hook, so statusHistory is written here with
  // realistic past dates instead of "now".
  const docs = APPS.map((a) => {
    const statusHistory = a.path.map(([status, ago]) => ({
      status,
      changedAt: daysAgo(ago, 9 + (ago % 8)),
    }));
    const firstSubmitted = a.path.find(([s]) => s !== 'Wishlist');
    return {
      user: user._id,
      company: a.company,
      role: a.role,
      type: a.type,
      status: a.path.at(-1)[0],
      ctc: a.ctc,
      compensationUnit: a.unit,
      location: a.location,
      source: a.source,
      priority: a.priority,
      jobLink: `https://careers.${a.company.toLowerCase().replace(/\s+/g, '')}.com/jobs`,
      appliedOn: firstSubmitted ? daysAgo(firstSubmitted[1]) : undefined,
      deadline: a.deadline,
      notes: a.notes ?? '',
      statusHistory,
      createdAt: daysAgo(a.path[0][1]),
    };
  });
  const apps = await Application.insertMany(docs);

  // Negative offsets are in the past, positive ones are upcoming.
  const rounds = APPS.flatMap((a, i) =>
    a.rounds.map(([type, offset, result]) => ({
      application: apps[i]._id,
      user: user._id,
      type,
      result,
      scheduledAt: daysFromNow(offset, offset > 0 ? 15 : 11),
      notes: result === 'Not Cleared' ? 'Need to practise this pattern more.' : '',
    }))
  );
  await Round.insertMany(rounds);

  // Prep resources, linked to a few of the applications above.
  const byCompany = Object.fromEntries(apps.map((a) => [a.company, a._id]));
  const owned = (rows) => rows.map((r) => ({ ...r, user: user._id }));

  const tasks = await Task.insertMany(
    owned([
      { title: 'Revise OS scheduling and deadlocks', priority: 'High', dueDate: daysFromNow(1, 20), application: byCompany.Atlassian },
      { title: 'Finish Juspay take-home assignment', priority: 'High', dueDate: daysAgo(1, 18), application: byCompany.Juspay },
      { title: 'Mock HR interview with a friend', priority: 'Medium', dueDate: daysFromNow(3) },
      { title: 'Update resume with payments project', priority: 'Medium', dueDate: daysFromNow(0.3, 21) },
      { title: 'Solve 5 graph problems on LeetCode', priority: 'Low', dueDate: daysFromNow(5) },
      { title: 'Read Google STEP interview experiences', priority: 'Low', done: true, completedAt: daysAgo(2), application: byCompany.Google },
    ])
  );

  const contacts = await Contact.insertMany(
    owned([
      { name: 'Priya Sharma', company: 'Atlassian', title: 'Senior SRE', relation: 'Referrer', email: 'priya.sharma@example.com', lastContactedAt: daysAgo(4), application: byCompany.Atlassian, notes: 'Alumni from 2022 batch. Happy to refer for backend roles.' },
      { name: 'Rahul Mehta', company: 'Razorpay', title: 'Campus Recruiter', relation: 'Recruiter', email: 'rahul.m@example.com', phone: '+91 98765 43210', lastContactedAt: daysAgo(25), application: byCompany.Razorpay },
      { name: 'Ananya Iyer', company: 'Microsoft', title: 'SDE 2', relation: 'Alumni', linkedin: 'https://www.linkedin.com/in/example', notes: 'Shared her OA prep sheet.' },
      { name: 'Dr. K. Raman', company: 'College', title: 'Placement Officer', relation: 'Mentor', email: 'placements@example.edu', lastContactedAt: daysAgo(9) },
    ])
  );

  const questions = await Question.insertMany(
    owned([
      { question: 'Longest substring without repeating characters', company: 'Atlassian', topic: 'DSA', difficulty: 'Medium', status: 'Confident', link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', answer: 'Sliding window with a map of last-seen index. Move left to max(left, last[c] + 1). O(n) time, O(k) space.' },
      { question: 'Design a URL shortener', company: 'Razorpay', topic: 'System Design', difficulty: 'Hard', status: 'Practiced', answer: 'Base62 IDs from a counter service, KV store, cache hot links, 301 vs 302 for analytics, rate limits.' },
      { question: 'Explain the difference between a process and a thread', company: 'Microsoft', topic: 'CS Fundamentals', difficulty: 'Easy', status: 'Confident', answer: 'Processes have separate address spaces; threads share memory within a process. Context switch cost and IPC differ.' },
      { question: 'Tell me about a time you disagreed with a teammate', topic: 'Behavioral', difficulty: 'Medium', status: 'To Review' },
      { question: 'Merge k sorted lists', company: 'Google', topic: 'DSA', difficulty: 'Hard', status: 'To Review', link: 'https://leetcode.com/problems/merge-k-sorted-lists/' },
      { question: 'What happens when you type a URL into the browser?', topic: 'CS Fundamentals', difficulty: 'Medium', status: 'Practiced' },
    ])
  );

  const documents = await Document.insertMany(
    owned([
      { title: 'Resume — Backend focus', kind: 'Resume', url: 'https://example.com/resume-backend.pdf', version: 'v4', isPrimary: true, notes: 'Highlights the payments project and Go internship.' },
      { title: 'Resume — Full-stack', kind: 'Resume', url: 'https://example.com/resume-fullstack.pdf', version: 'v2' },
      { title: 'Portfolio site', kind: 'Portfolio', url: 'https://example.com', isPrimary: true },
      { title: 'Semester transcripts', kind: 'Transcript', url: 'https://example.com/transcript.pdf' },
    ])
  );

  console.log(`🌱 Seeded ${apps.length} applications and ${rounds.length} rounds`);
  console.log(`   + ${tasks.length} tasks, ${contacts.length} contacts, ${questions.length} questions, ${documents.length} documents`);
  const catalogue = await seedCatalogue();
  console.log(`   + ${catalogue.companies} companies with ${catalogue.openings} openings`);
  console.log(`   Log in with ${DEMO.email} / ${DEMO.password}`);
}

seed()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
