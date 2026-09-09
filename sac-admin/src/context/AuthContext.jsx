import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { adminUsers } from '../data/mockData';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('sac_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('sac_admin_theme') || 'dark';
  });

  const toggleTheme = () => {
    const newMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(newMode);
    localStorage.setItem('sac_admin_theme', newMode);
  };

  const saveUserSession = (userData, token) => {
    const fullUser = { ...userData };
    if (token) fullUser.token = token;
    setUser(fullUser);
    localStorage.setItem('sac_admin_user', JSON.stringify(fullUser));
  };

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('sac_admin_user');
  }, []);

  // Listen for unauthorized event dispatched by API interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('sac_admin_unauthorized', handleUnauthorized);
    return () => window.removeEventListener('sac_admin_unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        const userData = response.data.user;
        if (userData.role !== 'admin') {
          return { success: false, message: 'Access denied. Only department administrators can sign in here.' };
        }
        const token = response.data.token;
        saveUserSession(userData, token);
        return { success: true, user: userData };
      }
      return { success: false, message: response.data.message || 'Authentication failed' };
    } catch (error) {
      console.warn('Backend offline, using fallback admin login');
      const found = adminUsers.find(
        (u) =>
          (u.email.toLowerCase() === email.toLowerCase() || u.name.toLowerCase() === email.toLowerCase()) &&
          u.password === password
      );

      if (found) {
        const { password: _, ...userData } = found;
        const fakeToken = `admin-token-${Date.now()}`;
        saveUserSession(userData, fakeToken);
        return { success: true, user: userData };
      }

      return {
        success: false,
        message: error.response?.data?.message || 'Invalid administrator credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (updatedFields) => {
    if (!user) return;
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    localStorage.setItem('sac_admin_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user,
        themeMode,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
