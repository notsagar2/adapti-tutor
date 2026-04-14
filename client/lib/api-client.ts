// Typed fetch wrapper for the Adapti Tutor API.
class APIError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
  }
}

export const apiClient = {
  async post<T>(url: string, data: unknown): Promise<T> {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include',
    });

    if (!res.ok) {
      const error = await res.json();
      throw new APIError(res.status, error.message, error.code);
    }

    return res.json();
  },

  async get<T>(url: string): Promise<T> {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      const error = await res.json();
      throw new APIError(res.status, error.message, error.code);
    }
    return res.json();
  },
};

export { APIError };
