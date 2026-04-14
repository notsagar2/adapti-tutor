// useAuth: exposes auth state and login/logout actions to components.
export function useAuth() {
  return { user: null as null | { id: string }, isAuthenticated: false };
}
