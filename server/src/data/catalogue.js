import { COMPANIES } from './companies.js';

// Builds the sample openings for every company in COMPANIES.
// A seeded PRNG keeps the output identical on every run, so re-seeding never duplicates.

export const BRANCHES = ['CSE', 'IT', 'AI&DS', 'ECE', 'EEE', 'EIE', 'MECH', 'CIVIL', 'CHEM', 'Other'];
const CS = ['CSE', 'IT', 'AI&DS'];
const CIRCUIT = [...CS, 'ECE', 'EEE', 'EIE'];
const ALL = BRANCHES;

// role, type, skills, eligible branches, CTC range [LPA] (or stipend per month for internships)
const R = {
  sde: ['Software Development Engineer', 'Full-time', ['Data Structures', 'Algorithms', 'Java', 'System Design', 'SQL', 'Git'], CIRCUIT],
  sdeIntern: ['SDE Intern', 'Internship', ['Data Structures', 'Algorithms', 'C++', 'Problem Solving', 'Git'], CIRCUIT],
  frontend: ['Frontend Engineer', 'Full-time', ['JavaScript', 'React', 'TypeScript', 'HTML', 'CSS', 'Testing'], CS],
  backend: ['Backend Engineer', 'Full-time', ['Node.js', 'Java', 'SQL', 'MongoDB', 'REST APIs', 'System Design'], CS],
  fullstack: ['Full Stack Developer', 'Full-time', ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express', 'Git'], CS],
  mobile: ['Android Developer', 'Full-time', ['Kotlin', 'Java', 'Android', 'REST APIs', 'Git'], CS],
  ml: ['Machine Learning Engineer', 'Full-time', ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'SQL', 'Statistics'], [...CS, 'ECE']],
  mlIntern: ['ML Research Intern', 'Internship', ['Python', 'Machine Learning', 'PyTorch', 'Statistics', 'Linear Algebra'], [...CS, 'ECE']],
  data: ['Data Analyst', 'Full-time', ['SQL', 'Python', 'Excel', 'Power BI', 'Statistics'], ALL],
  dataSci: ['Data Scientist', 'Full-time', ['Python', 'Machine Learning', 'SQL', 'Statistics', 'Pandas'], [...CS, 'ECE', 'EEE']],
  dataEng: ['Data Engineer', 'Full-time', ['Python', 'SQL', 'Spark', 'ETL', 'AWS'], CS],
  devops: ['DevOps Engineer', 'Full-time', ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Python'], CIRCUIT],
  cloud: ['Cloud Engineer', 'Full-time', ['AWS', 'Linux', 'Networking', 'Python', 'Terraform'], CIRCUIT],
  security: ['Security Engineer', 'Full-time', ['Networking', 'Linux', 'Python', 'Cryptography', 'Security'], CIRCUIT],
  sre: ['Site Reliability Engineer', 'Full-time', ['Linux', 'Go', 'Kubernetes', 'Monitoring', 'System Design'], CIRCUIT],
  qa: ['QA Automation Engineer', 'Full-time', ['Testing', 'Selenium', 'Java', 'Python', 'SQL'], CIRCUIT],
  vlsi: ['VLSI Design Engineer', 'Full-time', ['Verilog', 'Digital Electronics', 'SystemVerilog', 'Python', 'Computer Architecture'], ['ECE', 'EEE', 'EIE']],
  vlsiIntern: ['Hardware Design Intern', 'Internship', ['Verilog', 'Digital Electronics', 'C', 'Computer Architecture'], ['ECE', 'EEE', 'EIE']],
  embedded: ['Embedded Software Engineer', 'Full-time', ['C', 'C++', 'Embedded Systems', 'RTOS', 'Microcontrollers'], ['ECE', 'EEE', 'EIE', 'CSE']],
  quant: ['Quantitative Developer', 'Full-time', ['C++', 'Algorithms', 'Probability', 'Statistics', 'Linux'], [...CS, 'ECE', 'EEE']],
  quantIntern: ['Quant Research Intern', 'Internship', ['Probability', 'Statistics', 'Python', 'Algorithms'], ALL],
  analystBank: ['Technology Analyst', 'Full-time', ['Java', 'SQL', 'Data Structures', 'Problem Solving', 'Communication'], CIRCUIT],
  ppo: ['Summer Analyst (PPO)', 'Internship+PPO', ['Java', 'SQL', 'Data Structures', 'Problem Solving'], CIRCUIT],
  product: ['Associate Product Manager', 'Full-time', ['Product Management', 'SQL', 'Communication', 'Analytics', 'Excel'], ALL],
  consultant: ['Business Analyst', 'Full-time', ['Excel', 'SQL', 'Communication', 'Problem Solving', 'Power BI'], ALL],
  techConsult: ['Technology Consultant', 'Full-time', ['Communication', 'SQL', 'Cloud', 'Problem Solving', 'Java'], ALL],
  svcEngineer: ['Graduate Engineer Trainee', 'Full-time', ['Java', 'Python', 'SQL', 'Communication', 'Problem Solving'], ALL],
  svcDigital: ['Digital Specialist Engineer', 'Full-time', ['Java', 'Data Structures', 'SQL', 'Cloud', 'Problem Solving'], CIRCUIT],
  mech: ['Graduate Engineer Trainee — Mechanical', 'Full-time', ['AutoCAD', 'SolidWorks', 'Manufacturing', 'Thermodynamics', 'Six Sigma'], ['MECH']],
  design: ['Design Engineer', 'Full-time', ['SolidWorks', 'CATIA', 'FEA', 'GD&T', 'Manufacturing'], ['MECH']],
  electrical: ['Electrical Design Engineer', 'Full-time', ['Power Systems', 'MATLAB', 'PLC', 'AutoCAD', 'Control Systems'], ['EEE', 'EIE', 'ECE']],
  ev: ['EV Powertrain Engineer', 'Full-time', ['Power Electronics', 'MATLAB', 'Battery Systems', 'Embedded Systems', 'Control Systems'], ['EEE', 'ECE', 'MECH']],
  civil: ['Graduate Engineer Trainee — Civil', 'Full-time', ['AutoCAD', 'STAAD Pro', 'Structural Design', 'Project Management'], ['CIVIL']],
  process: ['Process Engineer', 'Full-time', ['Process Design', 'Chemical Engineering', 'Six Sigma', 'MATLAB', 'Safety'], ['CHEM', 'MECH']],
  network: ['Network Engineer', 'Full-time', ['Networking', 'Linux', 'Python', 'TCP/IP', 'C'], CIRCUIT],
  game: ['Game Developer', 'Full-time', ['C++', 'Unity', 'C#', 'Algorithms', 'Graphics'], CS],
  sales: ['Management Trainee', 'Full-time', ['Communication', 'Excel', 'Analytics', 'Leadership', 'Negotiation'], ALL],
};

const SECTOR_ROLES = {
  Product: ['sde', 'sdeIntern', 'frontend', 'backend', 'ml', 'mlIntern', 'product', 'sre'],
  'E-commerce': ['sde', 'sdeIntern', 'backend', 'fullstack', 'dataSci', 'data', 'product'],
  SaaS: ['sde', 'sdeIntern', 'backend', 'frontend', 'devops', 'qa', 'fullstack'],
  Fintech: ['sde', 'sdeIntern', 'backend', 'fullstack', 'security', 'dataEng', 'mobile'],
  Networking: ['network', 'sde', 'embedded', 'sdeIntern', 'qa'],
  'IT Services': ['svcEngineer', 'svcDigital', 'cloud', 'qa', 'data'],
  'Data & AI': ['dataSci', 'ml', 'mlIntern', 'dataEng', 'data'],
  Semiconductors: ['vlsi', 'vlsiIntern', 'embedded', 'sde', 'ml'],
  Hardware: ['embedded', 'sde', 'qa', 'cloud'],
  Cybersecurity: ['security', 'sde', 'backend', 'sdeIntern', 'cloud'],
  Banking: ['analystBank', 'ppo', 'quant', 'data', 'backend'],
  Quant: ['quant', 'quantIntern', 'sde', 'sdeIntern'],
  'Consumer Tech': ['sde', 'sdeIntern', 'backend', 'mobile', 'frontend', 'dataSci', 'product'],
  Gaming: ['game', 'sde', 'backend', 'data'],
  Edtech: ['fullstack', 'frontend', 'sdeIntern', 'data', 'product'],
  Healthtech: ['fullstack', 'backend', 'dataSci', 'mobile', 'sdeIntern'],
  Logistics: ['backend', 'data', 'sdeIntern', 'consultant', 'mech'],
  Consulting: ['consultant', 'techConsult', 'data', 'dataSci', 'cloud'],
  Telecom: ['network', 'cloud', 'sde', 'svcEngineer', 'data'],
  Automotive: ['ev', 'design', 'embedded', 'mech', 'electrical', 'data'],
  'Core Engineering': ['mech', 'design', 'electrical', 'embedded', 'civil', 'process'],
  Energy: ['process', 'mech', 'data', 'electrical'],
  FMCG: ['sales', 'process', 'data', 'mech'],
};

// Compensation tiers by sector: [min, max] LPA for full-time, [min, max] k/month stipend for internships.
const PAY = {
  Quant: [[30, 60], [100, 200]],
  Product: [[18, 45], [60, 140]],
  'Data & AI': [[10, 28], [30, 70]],
  SaaS: [[14, 35], [40, 100]],
  Fintech: [[14, 35], [40, 100]],
  Semiconductors: [[12, 30], [35, 80]],
  Cybersecurity: [[14, 32], [40, 90]],
  Networking: [[12, 28], [35, 80]],
  Banking: [[12, 25], [50, 120]],
  'E-commerce': [[16, 38], [50, 120]],
  'Consumer Tech': [[14, 32], [40, 100]],
  Gaming: [[10, 24], [30, 70]],
  Hardware: [[10, 22], [30, 60]],
  Edtech: [[8, 18], [20, 50]],
  Healthtech: [[8, 18], [20, 50]],
  Logistics: [[7, 16], [20, 45]],
  Consulting: [[7, 16], [25, 60]],
  Telecom: [[6, 14], [15, 40]],
  'IT Services': [[3.6, 9], [10, 25]],
  Automotive: [[6, 14], [15, 40]],
  'Core Engineering': [[5, 12], [12, 35]],
  Energy: [[7, 16], [20, 50]],
  FMCG: [[8, 18], [25, 60]],
};

const PROCESS = {
  default: ['Online assessment', 'Technical interview', 'Technical interview', 'HR interview'],
  Quant: ['Online assessment (math + coding)', 'Puzzle round', 'Technical interview', 'Technical interview', 'HR interview'],
  Banking: ['Online assessment', 'Technical interview', 'Group discussion', 'HR interview'],
  'IT Services': ['Aptitude test', 'Technical interview', 'HR interview'],
  Consulting: ['Aptitude test', 'Case interview', 'Group discussion', 'HR interview'],
  'Core Engineering': ['Aptitude test', 'Technical interview', 'HR interview'],
  Automotive: ['Aptitude test', 'Technical interview', 'Managerial interview', 'HR interview'],
  FMCG: ['Aptitude test', 'Group discussion', 'Managerial interview', 'HR interview'],
  Product: ['Online assessment', 'Coding interview', 'System design interview', 'Hiring manager round'],
};

const CITY_POOL = ['Bengaluru', 'Hyderabad', 'Pune', 'Chennai', 'Gurugram', 'Noida', 'Mumbai', 'Coimbatore', 'Kochi', 'Remote'];

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ABOUT = {
  Product: 'builds consumer and developer products used by millions',
  'E-commerce': 'runs one of India’s large online marketplaces',
  SaaS: 'makes cloud software that businesses run on',
  Fintech: 'builds payments and financial products',
  Networking: 'builds the networks the internet runs on',
  'IT Services': 'delivers technology services to clients worldwide',
  'Data & AI': 'helps companies make decisions with data and AI',
  Semiconductors: 'designs the chips inside modern devices',
  Hardware: 'makes computers, storage and devices',
  Cybersecurity: 'protects companies from cyber attacks',
  Banking: 'is a global bank with large technology centres in India',
  Quant: 'is a quantitative trading and investment firm',
  'Consumer Tech': 'builds apps people use every day',
  Gaming: 'builds games and fantasy sports platforms',
  Edtech: 'builds online learning products',
  Healthtech: 'makes healthcare easier to access online',
  Logistics: 'moves parcels and freight across India',
  Consulting: 'advises businesses on strategy, technology and operations',
  Telecom: 'runs mobile and broadband networks',
  Automotive: 'designs and builds vehicles',
  'Core Engineering': 'builds industrial, energy and infrastructure systems',
  Energy: 'works across oil, gas and new energy',
  FMCG: 'makes everyday consumer goods',
};

const round1 = (n) => Math.round(n * 10) / 10;

/** Returns { companies, openings } — plain objects ready for insertion. */
export function buildCatalogue(now = new Date()) {
  const rand = mulberry32(20261214);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const openings = [];

  const companies = COMPANIES.map((c) => {
    const roleKeys = SECTOR_ROLES[c.sector] ?? ['sde', 'sdeIntern', 'data'];
    const count = 1 + Math.floor(rand() * 3); // 1-3 openings per company
    const chosen = [...roleKeys].sort(() => rand() - 0.5).slice(0, count);
    const [ftPay, internPay] = PAY[c.sector] ?? [[6, 14], [15, 40]];

    for (const key of chosen) {
      const [role, type, skills, branches] = R[key];
      const intern = type === 'Internship';
      const [lo, hi] = intern ? internPay : ftPay;
      const ctc = intern ? Math.round((lo + rand() * (hi - lo)) / 5) * 5 : round1(lo + rand() * (hi - lo));
      const location = rand() < 0.55 ? c.hq : pick(CITY_POOL);
      const mode = location === 'Remote' ? 'Remote' : rand() < 0.25 ? 'Hybrid' : 'On-site';
      const minCgpa = pick([6, 6.5, 7, 7, 7.5, 8]);
      const daysLeft = 4 + Math.floor(rand() * 55);
      const postedDaysAgo = Math.floor(rand() * 20);
      openings.push({
        companySlug: c.slug,
        company: c.name,
        sector: c.sector,
        role,
        type,
        mode,
        location,
        ctc,
        compensationUnit: intern ? 'per_month' : 'LPA',
        skills,
        branches,
        minCgpa,
        batch: [now.getFullYear() + (intern ? 1 : 0), now.getFullYear() + (intern ? 2 : 1)],
        positions: 1 + Math.floor(rand() * 20),
        description: `${c.name} is hiring a ${role} for its ${location === 'Remote' ? 'remote' : location} team. You will work with ${skills.slice(0, 3).join(', ')} and grow with experienced engineers on real production work.`,
        deadline: new Date(now.getTime() + daysLeft * 86400000),
        postedAt: new Date(now.getTime() - postedDaysAgo * 86400000),
        applyUrl: c.website,
      });
    }

    return {
      ...c,
      about: `${c.name} ${ABOUT[c.sector] ?? 'is hiring graduates'}. Headquartered in India at ${c.hq}, team size ${c.size}.`,
      process: PROCESS[c.sector] ?? PROCESS.default,
    };
  });

  return { companies, openings };
}
