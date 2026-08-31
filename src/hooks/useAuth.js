import { useState, useEffect, useCallback } from 'react';
import { loadState, saveState, STORAGE_KEYS } from '@/utils/storage';
import * as authService from '@/services/authService';

export function useAuth() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
  }, []);

  const login = useCallback(async (creds) => {
    setLoading(true);
    try {
      const u = await authService.login(creds);
      setUser(u);
      return u;
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (data) => {
    setLoading(true);
    try {
      const u = await authService.signup(data);
      setUser(u);
      return u;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates) => {
    const u = authService.updateProfile(updates);
    setUser(u);
    return u;
  }, []);

  return { user, loading, login, signup, logout, updateProfile };
}

function getCurrentUser() {
  return loadState(STORAGE_KEYS.USER, null);
}
