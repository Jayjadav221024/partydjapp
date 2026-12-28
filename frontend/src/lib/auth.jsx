import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch((e) => e.status === 401 && setToken(null))
      .finally(() => setReady(true));
  }, []);

  const authenticate = async (mode, body) => {
    const data = await api(`/auth/${mode}`, { method: 'POST', body });
    setToken(data.token);
    setUser(data.user);
  };
  const signOut = () => {
    setToken(null);
    setUser(null);
  };

  return <AuthContext value={{ user, ready, authenticate, signOut }}>{children}</AuthContext>;
}
