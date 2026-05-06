import React, { createContext, useContext, useState, useCallback } from 'react';
import { login as loginApi, register as registerApi } from '../api/authApi';

/**
 * AuthContext provides global authentication state to all components.
 * Wraps the entire app so any component can access currentUser and auth methods.
 */
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Initialize from localStorage so user stays logged in after page refresh
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });

  const [loading, setLoading] = useState(false);

  /** Persist auth data to localStorage and state */
  const persistAuth = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify({
      id: data.userId, name: data.name, email: data.email,
    }));
    setUser({ id: data.userId, name: data.name, email: data.email });
  };

  /** Login: call API, store token+user */
  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const { data } = await loginApi(credentials);
      persistAuth(data);
      return { success: true, message: data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed. Check credentials.',
      };
    } finally {
      setLoading(false);
    }
  }, []);

  /** Register: call API, auto-login */
  const register = useCallback(async (userData) => {
    setLoading(true);
    try {
      const { data } = await registerApi(userData);
      persistAuth(data);
      return { success: true, message: data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed.',
      };
    } finally {
      setLoading(false);
    }
  }, []);

  /** Logout: clear localStorage and state */
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/** Custom hook for easy access to auth context */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};

export default AuthContext;
