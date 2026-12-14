import {
  BarChart3,
  Bell,
  BookOpenCheck,
  Building2,
  Sparkles,
  Briefcase,
  CalendarDays,
  FileText,
  LayoutDashboard,
  ListChecks,
  Scale,
  Settings,
  Target,
  Users,
} from 'lucide-react';

// Grouped navigation shown in the sidebar; NAV_ITEMS is the flat list (palette, mobile menu).
export const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/calendar', label: 'Calendar', icon: CalendarDays },
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: 'notifications' },
    ],
  },
  {
    title: 'Discover',
    items: [
      { to: '/opportunities', label: 'Opportunities', icon: Sparkles },
      { to: '/companies', label: 'Companies', icon: Building2 },
    ],
  },
  {
    title: 'Pipeline',
    items: [
      { to: '/applications', label: 'Applications', icon: Briefcase },
      { to: '/offers', label: 'Compare offers', icon: Scale },
    ],
  },
  {
    title: 'Prepare',
    items: [
      { to: '/tasks', label: 'Tasks', icon: ListChecks, badge: 'tasks' },
      { to: '/prep', label: 'Question bank', icon: BookOpenCheck },
      { to: '/contacts', label: 'Contacts', icon: Users },
      { to: '/documents', label: 'Documents', icon: FileText },
    ],
  },
  {
    title: 'Insights',
    items: [
      { to: '/stats', label: 'Stats', icon: BarChart3 },
      { to: '/goals', label: 'Goals', icon: Target },
    ],
  },
  { title: 'Account', items: [{ to: '/settings', label: 'Settings', icon: Settings }] },
];

export const NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);
