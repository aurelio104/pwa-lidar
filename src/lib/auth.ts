/**
 * Auth - estructura para autenticación
 * Integrar con Supabase Auth, Auth0, o similar
 */

const AUTH_KEY = "lidar-auth";

export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
}

export function getAuthState(): AuthState {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return { user: null, token: null };
    return JSON.parse(raw) as AuthState;
  } catch {
    return { user: null, token: null };
  }
}

export function setAuthState(state: AuthState): void {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(state));
  } catch {}
}

export function clearAuth(): void {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {}
}
