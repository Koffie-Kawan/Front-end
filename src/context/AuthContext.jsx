import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';
import { syncFromBackend } from '../services/store';

const KEY = 'koffie-kawan:session';
const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  useEffect(() => {
    if (session?.token) {
      syncFromBackend(session.token);
    }
  }, [session?.token]);

  const login = useCallback(async (username, password) => {
    const res = await api.login(username, password);
    try { localStorage.setItem(KEY, JSON.stringify(res)); } catch { /* abaikan */ }
    setSession(res);
    await syncFromBackend(res.token);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* abaikan */ }
    setSession(null);
  }, []);

  const value = useMemo(() => ({ user: session?.user || null, token: session?.token || null, login, logout }), [session, login, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
