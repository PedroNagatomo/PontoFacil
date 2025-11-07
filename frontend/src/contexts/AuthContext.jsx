import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    if (token) {
      authAPI.defaults.headers.Authorization = `Bearer ${token}`;
      getProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const getProfile = async () => {
    try {
      const response = await authAPI.get("/profile");
      setUser(response.data.user);
    } catch (error) {
      console.error("Erro ao buscar perfil:", error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.post("/login", { email, password });
      const { user, token } = response.data;

      localStorage.setItem("token", token);
      authAPI.defaults.headers.Authorization = `Bearer ${token}`;
      setToken(token);
      setUser(user);

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Erro ao fazer login",
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.post("/register", userData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        sucess: false,
        error: error.response?.data?.error || "Erro ao criar conta",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    delete authAPI.defaults.headers.Authorization;
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
        {children}
    </AuthContext.Provider>
  );
};
