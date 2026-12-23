import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    api.getSession()
      .then((session) => setAdmin(session.authenticated ? session : null))
      .catch((error) => {
        setAdmin(null);
        if (error.status !== 401) setAuthError(error.message);
      })
      .finally(() => setChecking(false));
  }, []);

  const signIn = useCallback(async (credentials) => {
    const session = await api.login(credentials);
    setAdmin(session);
    setAuthError('');
    return session;
  }, []);

  const signOut = useCallback(async () => {
    await api.logout();
    setAdmin(null);
  }, []);

  const value = useMemo(() => ({ admin, checking, authError, signIn, signOut }), [admin, checking, authError, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
