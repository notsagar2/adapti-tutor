// useAuth: exposes auth state and login/logout actions to components.
'use client';
import { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';

export function useAuth() {
  const { user, token, isLoading, error, hydrate, login, register, logout } = useAuthStore();

  useEffect(() => {
    if (!user && token === null) {
      hydrate();
    }
  }, [user, token, hydrate]);

  return {
    user,
    token,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    register,
    logout,
  };
}
