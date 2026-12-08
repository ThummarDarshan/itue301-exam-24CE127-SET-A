import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    function handleUnauthorized() {
      setToken(null);
      setUser(null);
    }

    window.addEventListener('swiftparcel:unauthorized', handleUnauthorized);
    const savedToken = localStorage.getItem('swiftparcel_token');

    async function restoreSession() {
      if (savedToken) {
        setToken(savedToken);
        try {
          const data = await authAPI.getCurrentUser();
          if (active) setUser(data.user);
        } catch {
          localStorage.removeItem('swiftparcel_token');
          localStorage.removeItem('swiftparcel_user');
          if (active) {
            setToken(null);
            setUser(null);
          }
        }
      }

      if (active) setLoading(false);
    }

    restoreSession();
    return () => {
      active = false;
      window.removeEventListener('swiftparcel:unauthorized', handleUnauthorized);
    };
  }, []);

  function saveSession(newToken, newUser) {
    localStorage.setItem('swiftparcel_token', newToken);
    localStorage.setItem('swiftparcel_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  async function login(credentials) {
    const data = await authAPI.login(credentials);
    saveSession(data.token, data.user);
    return data.user;
  }

  async function register(details) {
    const data = await authAPI.register(details);
    saveSession(data.token, data.user);
    return data.user;
  }

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_user');
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    customer: user,
    user,
    token,
    role: user?.role || null,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
