// Zustand auth store: holds current user + JWT, backed by localStorage.
import { create } from 'zustand';
import { apiClient, tokenStore } from '../lib/api-client';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setAuth: (user: AuthUser, token: string) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  setAuth: (user, token) => {
    tokenStore.set(token);
    set({ user, token, error: null });
  },

  clear: () => {
    tokenStore.clear();
    set({ user: null, token: null, error: null });
  },

  hydrate: async () => {
    const token = tokenStore.get();
    if (!token) return;
    set({ token, isLoading: true });
    try {
      const { user } = await apiClient.get<{ user: AuthUser }>('/auth/me');
      set({ user, isLoading: false });
    } catch {
      tokenStore.clear();
      set({ user: null, token: null, isLoading: false });
    }
  },

  register: async (email, password, name) => {
    set({ isLoading: true, error: null });
    try {
      const { user, token } = await apiClient.post<{ user: AuthUser; token: string }>(
        '/auth/register',
        { email, password, name }
      );
      tokenStore.set(token);
      set({ user, token, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Registration failed', isLoading: false });
      throw err;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { user, token } = await apiClient.post<{ user: AuthUser; token: string }>(
        '/auth/login',
        { email, password }
      );
      tokenStore.set(token);
      set({ user, token, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Login failed', isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout', {});
    } catch {}
    tokenStore.clear();
    set({ user: null, token: null });
  },
}));
