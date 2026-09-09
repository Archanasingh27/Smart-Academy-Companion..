import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import users from "../data/users";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("sac_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // Sync user state with localStorage
  const saveUserSession = (userData, token) => {
    const fullUser = { ...userData };
    if (token) fullUser.token = token;
    setUser(fullUser);
    localStorage.setItem("sac_user", JSON.stringify(fullUser));
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/login", { email, password });
      if (response.data.success) {
        const userData = response.data.user;
        const token = response.data.token;
        saveUserSession(userData, token);
        return { success: true, user: userData, role: userData.role };
      }
      return {
        success: false,
        message: response.data.message || "Login failed",
      };
    } catch (error) {
      console.warn("Backend API unavailable or login error, checking fallback demo users:", error.message);
      // Fallback to local demo users
      const demoUser = users.find(
        (u) =>
          (u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === email.toLowerCase()) &&
          u.password === password
      );

      if (demoUser) {
        const { password: _, ...userData } = demoUser;
        const fakeToken = `mock-token-${Date.now()}-${demoUser.role}`;
        saveUserSession(userData, fakeToken);
        return { success: true, user: userData, role: userData.role };
      }

      return {
        success: false,
        message:
          error.response?.data?.message || "Invalid credentials. Please check your email and password.",
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/register", userData);
      if (response.data.success) {
        return {
          success: true,
          message: "Registration successful! You can now login.",
        };
      }
      return {
        success: false,
        message: response.data.message || "Registration failed",
      };
    } catch (error) {
      console.error("Registration error:", error);
      return {
        success: false,
        message:
          error.response?.data?.message || "Registration failed. Please try again.",
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("sac_user");
  };

  const updateUser = (updatedFields) => {
    if (!user) return;
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    localStorage.setItem("sac_user", JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user && !!user.token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
