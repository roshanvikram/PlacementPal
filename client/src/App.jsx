import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.jsx';
import { AuroraBackground } from './components/layout/AuroraBackground.jsx';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute.jsx';
import { FullPageSpinner } from './components/ui/Spinner.jsx';

// Route-level code splitting keeps the login page bundle small (recharts and dnd-kit load later).
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Applications = lazy(() => import('./pages/Applications.jsx'));
const ApplicationDetail = lazy(() => import('./pages/ApplicationDetail.jsx'));
const Stats = lazy(() => import('./pages/Stats.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const Landing = lazy(() => import('./pages/Landing.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const Calendar = lazy(() => import('./pages/Calendar.jsx'));
const Notifications = lazy(() => import('./pages/Notifications.jsx'));
const Offers = lazy(() => import('./pages/Offers.jsx'));
const Tasks = lazy(() => import('./pages/Tasks.jsx'));
const QuestionBank = lazy(() => import('./pages/QuestionBank.jsx'));
const Contacts = lazy(() => import('./pages/Contacts.jsx'));
const Documents = lazy(() => import('./pages/Documents.jsx'));
const Goals = lazy(() => import('./pages/Goals.jsx'));
const Opportunities = lazy(() => import('./pages/Opportunities.jsx'));
const Companies = lazy(() => import('./pages/Companies.jsx'));
const CompanyDetail = lazy(() => import('./pages/CompanyDetail.jsx'));

export default function App() {
  return (
    <>
      <AuroraBackground />
      <Suspense fallback={<FullPageSpinner />}>
        <Routes>
          <Route index element={<Landing />} />
          {/* Works signed in or out: the link comes from an email. */}
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="offers" element={<Offers />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="prep" element={<QuestionBank />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="documents" element={<Documents />} />
              <Route path="goals" element={<Goals />} />
              <Route path="opportunities" element={<Opportunities />} />
              <Route path="companies" element={<Companies />} />
              <Route path="companies/:slug" element={<CompanyDetail />} />
              <Route path="applications" element={<Applications />} />
              <Route path="applications/:id" element={<ApplicationDetail />} />
              <Route path="stats" element={<Stats />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
