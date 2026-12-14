import { createContext, useCallback, useEffect, useMemo, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../api/auth.js';
import { setUnauthorizedHandler } from '../api/client.js';
import { queryKeys } from '../lib/queryClient.js';

export const AuthContext = createContext(null);

const PUBLIC_PATHS = ['/', '/login', '/register', '/forgot-password', '/reset-password'];

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  // The cookie is httpOnly, so the only way to know who is logged in is to ask the server.
  const { data: user, isLoading } = useQuery({
    queryKey: queryKeys.me,
    queryFn: () => authApi.me().catch((err) => (err.status === 401 ? null : Promise.reject(err))),
    staleTime: 5 * 60_000,
  });

  const clearSession = useCallback(() => {
    queryClient.clear(); // drop every cached query from the previous user
    queryClient.setQueryData(queryKeys.me, null);
  }, [queryClient]);

  // Ref so the handler always sees the current page without re-registering on every navigation.
  const locationRef = useRef(location);
  locationRef.current = location;

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
      const current = locationRef.current;
      if (!PUBLIC_PATHS.includes(current.pathname)) {
        navigate('/login', { replace: true, state: { from: current } });
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession, navigate]);

  const login = useCallback(
    async (credentials) => {
      const u = await authApi.login(credentials);
      queryClient.setQueryData(queryKeys.me, u);
      return u;
    },
    [queryClient]
  );

  const register = useCallback(
    async (body) => {
      const u = await authApi.register(body);
      queryClient.setQueryData(queryKeys.me, u);
      return u;
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
      navigate('/login', { replace: true });
    }
  }, [clearSession, navigate]);

  const updateUser = useCallback(
    (u) => queryClient.setQueryData(queryKeys.me, u),
    [queryClient]
  );

  const value = useMemo(
    () => ({ user: user ?? null, isLoading, login, register, logout, updateUser }),
    [user, isLoading, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
