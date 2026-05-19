// ============================================================
// FILE: src/context/AppContext.js
// Global state provider — shares user session and app state
// ============================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthService } from '../logic/AppService';

// Create the context
const AppContext = createContext(null);

// Provider component — wraps the entire app
export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // On app start, check if a user session exists
  useEffect(() => {
    const checkSession = async () => {
      const user = await AuthService.getCurrentUser();
      setCurrentUser(user);
      setIsLoading(false);
    };
    checkSession();
  }, []);

  // Login handler
  const login = async (credentials) => {
    const result = await AuthService.login(credentials);
    if (result.success) setCurrentUser(result.user);
    return result;
  };

  // Register handler
  const register = async (data) => {
    const result = await AuthService.register(data);
    if (result.success) setCurrentUser(result.user);
    return result;
  };

  // Logout handler
  const logout = async () => {
    await AuthService.logout();
    setCurrentUser(null);
  };

  return (
    <AppContext.Provider value={{ currentUser, isLoading, login, register, logout, setCurrentUser }}>
      {children}
    </AppContext.Provider>
  );
}

// Custom hook for easy access
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}