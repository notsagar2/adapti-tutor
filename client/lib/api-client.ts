// Typed fetch wrapper for the Adapti Tutor API.
// Handles base URL prefixing and JWT token injection from localStorage.
import { API_BASE_URL } from './constants';

class APIError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
  }
}

const TOKEN_KEY = 'adapti_token';

export const tokenStore = {
  get(): string | null {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  set(token: string) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(TOKEN_KEY, token);
  },
  clear() {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(TOKEN_KEY);
  },
};

const buildUrl = (path: string): string => {
  if (/^https?:\/\//i.test(path)) return path;
  const base = API_BASE_URL.replace(/\/$/, '');
  const suffix = path.startsWith('/') ? path : `/${path}`;
  const cleaned = suffix.startsWith('/api/') ? suffix.slice(4) : suffix;
  return `${base}${cleaned}`;
};

const authHeaders = (): Record<string, string> => {
  const token = tokenStore.get();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handle = async (res: Response) => {
  if (!res.ok) {
    let body: any = {};
    try {
      body = await res.json();
    } catch {}
    throw new APIError(res.status, body.message || res.statusText, body.code);
  }
  if (res.status === 204) return null;
  return res.json();
};

export const apiClient = {
  async post<T>(url: string, data?: unknown): Promise<T> {
    const res = await fetch(buildUrl(url), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(data ?? {}),
    });
    return handle(res);
  },

  async get<T>(url: string): Promise<T> {
    const res = await fetch(buildUrl(url), {
      headers: { ...authHeaders() },
    });
    return handle(res);
  },

  async patch<T>(url: string, data?: unknown): Promise<T> {
    const res = await fetch(buildUrl(url), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(data ?? {}),
    });
    return handle(res);
  },

  async del<T>(url: string): Promise<T> {
    const res = await fetch(buildUrl(url), {
      method: 'DELETE',
      headers: { ...authHeaders() },
    });
    return handle(res);
  },
};

export { APIError };
