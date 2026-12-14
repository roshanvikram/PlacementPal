import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { renderWithProviders } from '../test/utils.jsx';

// Mock the auth hook so each test controls who is "logged in".
const authState = { user: null, isLoading: false };
vi.mock('../hooks/useAuth.js', () => ({ useAuth: () => authState }));

function LoginProbe() {
  const location = useLocation();
  return <p>Login page (from {location.state?.from?.pathname})</p>;
}

function renderAt(route) {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginProbe />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/applications" element={<p>Secret applications</p>} />
      </Route>
    </Routes>,
    { route }
  );
}

describe('ProtectedRoute', () => {
  it('redirects a logged-out user to /login and remembers where they were going', () => {
    Object.assign(authState, { user: null, isLoading: false });
    renderAt('/applications');
    expect(screen.getByText('Login page (from /applications)')).toBeInTheDocument();
    expect(screen.queryByText('Secret applications')).not.toBeInTheDocument();
  });

  it('shows a spinner while the session is being checked', () => {
    Object.assign(authState, { user: null, isLoading: true });
    renderAt('/applications');
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders the page for a logged-in user', () => {
    Object.assign(authState, { user: { id: '1', name: 'Asha' }, isLoading: false });
    renderAt('/applications');
    expect(screen.getByText('Secret applications')).toBeInTheDocument();
  });
});
