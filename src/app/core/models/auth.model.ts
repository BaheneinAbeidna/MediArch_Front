/** Matches com.mediarch.backend.dto.request.LoginRequest */
export interface LoginRequest {
  login: string;
  password: string;
}

/** Matches com.mediarch.backend.dto.request.SignupRequest */
export interface SignupRequest {
  name: string;
  login: string;
  password: string;
  role?: string;
  medecinId?: number | null;
}

export type UserRole = 'ADMIN' | 'MEDECIN' | 'CHERCHEUR';

/** Matches com.mediarch.backend.dto.response.AuthResponse */
export interface AuthResponse {
  token: string;
  role: string;
  login: string;
  name?: string;
}

/** Matches GET /api/auth/me response */
export interface MeResponse {
  username: string;
  name?: string;
  role?: string;
}

export interface AuthUser {
  login: string;
  name?: string;
  username?: string;
  role?: string;
}
