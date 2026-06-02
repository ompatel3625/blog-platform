import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authService.getMe();
      // Handle both response shapes: data.data.user or data.data
      const userData = data?.data?.user || data?.data || null;
      setUser(userData);
    } catch (err) {
      // Only clear tokens on actual 401, not network errors
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (credentials) => {
    const { data } = await authService.login(credentials);
    const responseData = data?.data;
    if (!responseData?.accessToken) throw new Error('Invalid login response');

    const { user: loggedInUser, accessToken, refreshToken } = responseData;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (userData) => {
    // Strip confirm_password — backend doesn't want it
    const { confirm_password, ...payload } = userData;
    const { data } = await authService.register(payload);
    const responseData = data?.data;
    if (!responseData?.accessToken) throw new Error('Invalid register response');

    const { user: newUser, accessToken, refreshToken } = responseData;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setUser(newUser);
    return newUser;
  };

  const logout = async () => {
    const storedRefreshToken = localStorage.getItem('refreshToken');
    try {
      if (storedRefreshToken) await authService.logout(storedRefreshToken);
    } catch {
      // Ignore logout API errors — always clear local state
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateUser, isAdmin, isAuthenticated, refreshUser: fetchUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
