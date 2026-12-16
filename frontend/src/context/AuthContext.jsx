import { useEffect, useState } from 'react';
import client, { setAuthFailureHandler } from '../api/client.js';
import { tokenStorage } from '../api/tokenStorage.js';
import { AuthContext } from './auth-context.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthFailureHandler(() => setUser(null));

    let cancelled = false;
    const restoreSession = async () => {
      if (!tokenStorage.getAccess() && !tokenStorage.getRefresh()) {
        setLoading(false);
        return;
      }
      try {
        // An expired access token gets refreshed by the interceptor behind the scenes
        const res = await client.get('/auth/me');
        if (!cancelled) setUser(res.data.data.user);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const startSession = ({ user, accessToken, refreshToken }) => {
    tokenStorage.setTokens(accessToken, refreshToken);
    setUser(user);
  };

  const login = async (email, password) => {
    const res = await client.post('/auth/login', { email, password });
    startSession(res.data.data);
  };

  const register = async (name, email, password) => {
    const res = await client.post('/auth/register', { name, email, password });
    startSession(res.data.data);
  };

  const logout = () => {
    tokenStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
