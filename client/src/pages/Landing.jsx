import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpenCheck,
  CalendarDays,
  Columns3,
  FileSpreadsheet,
  FileText,
  KeyRound,
  ListChecks,
  Scale,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { Logo } from '../components/layout/Logo.jsx';
import { StatusBadge } from '../components/ui/Badge.jsx';
import { CompanyAvatar } from '../components/ui/CompanyAvatar.jsx';
import { HatchedBars } from '../components/charts/HatchedBars.jsx';

const FEATURES = [
  { icon: Columns3, title: 'Kanban pipeline', text: 'Drag applications from Applied to Offer. Every move is saved to a status history.' },
  { icon: CalendarDays, title: 'Calendar', text: 'Deadlines, interview rounds and task due dates on one month view.' },
  { icon: Bell, title: 'Smart reminders', text: 'Deadlines in 48h, rounds tomorrow, results to update and companies to follow up.' },
  { icon: Scale, title: 'Offer comparison', text: 'Compare CTC, stipend, location and type side by side, normalised to LPA.' },
  { icon: ListChecks, title: 'Prep tasks', text: 'To-dos with due dates and priorities, linked to the company they’re for.' },
  { icon: BookOpenCheck, title: 'Question bank', text: 'Log questions you were asked, your answers and how confident you feel.' },
  { icon: Users, title: 'Contacts', text: 'Recruiters, referrers and alumni with the last time you reached out.' },
  { icon: FileText, title: 'Documents', text: 'Every resume version and portfolio link, with a primary one per type.' },
  { icon: Target, title: 'Weekly goals', text: 'Set how many applications to send each week and keep your streak alive.' },
  { icon: BarChart3, title: 'Insights', text: 'Funnel conversion, response rate, sources that work and weekly trends.' },
  { icon: FileSpreadsheet, title: 'CSV import & export', text: 'Bring your old spreadsheet in, take your data out any time.' },
  { icon: KeyRound, title: 'Secure accounts', text: 'httpOnly cookies, password reset links, sign out other devices.' },
];

const STEPS = [
  { n: '01', title: 'Add every application', text: 'Company, role, CTC, deadline and job link in a few seconds — or import a CSV.' },
  { n: '02', title: 'Move it through the pipeline', text: 'Log OA and interview rounds as they happen and drag cards forward.' },
  { n: '03', title: 'Stay ahead of deadlines', text: 'Reminders, a calendar and weekly goals keep the season under control.' },
];

const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } };

function ProductPreview() {
  const cards = [
    { company: 'Atlassian', role: 'SDE 1', status: 'Interview' },
    { company: 'Razorpay', role: 'Backend Intern', status: 'OA' },
    { company: 'Google', role: 'STEP Intern', status: 'Offer' },
  ];
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-6 rounded-[32px] bg-gradient-to-br from-indigo-500/30 via-violet-500/20 to-pink-400/30 blur-2xl" aria-hidden="true" />
      <div className="glass-strong relative p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">This season</p>
          <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">+4 this week</span>
        </div>
        <HatchedBars
          height={110}
          showValues={false}
          data={[3, 5, 4, 7, 6, 9, 8, 11].map((v, i) => ({ label: `W${i + 1}`, value: v }))}
          ariaLabel="Example weekly applications chart"
        />
      </div>
      {cards.map((c, i) => (
        <motion.div
          key={c.company}
          className="glass-strong absolute hidden w-60 p-3 sm:block"
          style={{ top: `${[-12, 38, 78][i]}%`, [i % 2 ? 'left' : 'right']: '-14%' }}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
        >
          <div className="flex items-center gap-2.5">
            <CompanyAvatar name={c.company} className="size-8 text-xs" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{c.company}</p>
              <p className="truncate text-xs text-slate-500">{c.role}</p>
            </div>
            <StatusBadge status={c.status} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const primary = user ? { to: '/dashboard', label: 'Open dashboard' } : { to: '/register', label: 'Get started — it’s free' };

  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <nav className="glass mx-auto flex h-14 max-w-6xl items-center gap-4 px-4" aria-label="Main">
          <Link to="/" aria-label="PlacementPal home">
            <Logo />
          </Link>
          <div className="ml-6 hidden items-center gap-5 text-sm text-slate-600 md:flex dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white">Features</a>
            <a href="#how" className="hover:text-slate-900 dark:hover:text-white">How it works</a>
            <a href="#security" className="hover:text-slate-900 dark:hover:text-white">Security</a>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {!user && (
              <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10">
                Log in
              </Link>
            )}
            <Link
              to={primary.to}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-sm font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              {user ? 'Dashboard' : 'Sign up'} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-16 pb-20 sm:pt-24 lg:grid-cols-2">
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }}>
            <motion.p variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
              <span className="size-1.5 animate-pulse rounded-full bg-indigo-500" /> Built for placement season
            </motion.p>
            <motion.h1 variants={fadeUp} className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
              Every application.
              <br />
              <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 bg-clip-text text-transparent">One calm pipeline.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-5 max-w-lg text-lg text-slate-600 dark:text-slate-300">
              Stop losing deadlines in WhatsApp groups and emails. PlacementPal tracks every company, interview round, deadline and offer — and tells you what needs attention next.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
              <Link
                to={primary.to}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-5 font-medium text-white shadow-[0_10px_30px_-10px_rgba(99,102,241,0.9)] transition active:scale-[0.98]"
              >
                {primary.label} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              {!user && (
                <Link to="/login" className="glass inline-flex h-12 items-center !rounded-xl px-5 font-medium text-slate-800 dark:text-slate-100">
                  I have an account
                </Link>
              )}
            </motion.div>
            <motion.dl variants={fadeUp} className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[
                ['14+', 'tools in one app'],
                ['7', 'pipeline stages'],
                ['0', 'missed deadlines'],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-display text-3xl font-bold text-slate-900 tabular dark:text-white">{n}</dd>
                  <dd className="text-xs text-slate-500 dark:text-slate-400">{l}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <ProductPreview />
          </motion.div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Features</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">Everything placement season needs</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">From the first application to choosing between offers.</p>
          </div>
          <motion.ul
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            variants={{ show: { transition: { staggerChildren: 0.04 } } }}
          >
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <motion.li key={title} variants={fadeUp} className="glass glass-hover p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-pink-500/15 text-indigo-600 dark:text-indigo-300">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
              </motion.li>
            ))}
          </motion.ul>
        </section>

        <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16">
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">How it works</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="glass relative overflow-hidden p-6">
                <span className="font-display text-5xl font-extrabold text-indigo-500/20">{s.n}</span>
                <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="security" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16">
          <div className="relative isolate overflow-hidden rounded-3xl p-8 text-white sm:p-12">
            <motion.div
              className="absolute inset-[-50%] -z-10"
              style={{ background: 'conic-gradient(from 0deg, #4f46e5, #8b5cf6, #ec4899, #f97316, #38bdf8, #4f46e5)' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            />
            <div className="absolute inset-0 -z-10 bg-slate-950/45" aria-hidden="true" />
            <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <ShieldCheck className="size-8" aria-hidden="true" />
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">Your data stays yours</h2>
                <p className="mt-3 max-w-xl text-white/85">
                  Passwords are hashed with bcrypt, sessions live in httpOnly cookies, every query is scoped to your account, and you can export or delete everything at any time.
                </p>
              </div>
              <Link to={primary.to} className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 font-semibold text-slate-900 shadow-lg">
                {primary.label} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-6 pb-10 text-sm text-slate-500">
        <Logo />
        <p>© {new Date().getFullYear()} PlacementPal · Built with the MERN stack</p>
      </footer>
    </div>
  );
}
