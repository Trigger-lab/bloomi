import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, logout as apiLogout, getCurrentUser, getProfile } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = getCurrentUser();
    if (cached && localStorage.getItem('access_token')) {
      setUser(cached);
      // Hydrate from server in background
      getProfile().then((data) => {
        if (data && !data.detail) {
          const merged = { ...cached, ...data };
          setUser(merged);
          localStorage.setItem('user', JSON.stringify(merged));
        }
      }).catch(() => {});
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await apiLogin(email, password);
    if (result.ok) {
      const userData = result.data.user || { email };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    }
    return result;
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
  }, []);

  const isAuthenticated = !!user && !!localStorage.getItem('access_token');

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
