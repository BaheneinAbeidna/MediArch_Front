import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, tap, switchMap, catchError, map } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';
import {
  AuthUser,
  AuthResponse,
  LoginRequest,
  MeResponse,
  SignupRequest,
} from '../models/auth.model';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly currentUser = signal<AuthUser | null>(this.loadStoredUser());

  readonly displayName = computed(() => this.buildDisplayName());
  readonly userEmail = computed(() => this.buildUserEmail());
  readonly initials = computed(() => this.buildInitials());
  readonly roleLabel = computed(() => this.buildRoleLabel());

  login(credentials: LoginRequest): Observable<AuthUser> {
    return this.http
      .post<AuthResponse>(apiUrl(API_ENDPOINTS.auth.login), credentials)
      .pipe(switchMap((res) => this.finishAuth(res)));
  }

  /** POST /api/auth/signup — crée le compte et stocke le JWT renvoyé */
  signup(payload: SignupRequest): Observable<AuthUser> {
    const body = this.buildSignupBody(payload);
    return this.http
      .post<AuthResponse>(apiUrl(API_ENDPOINTS.auth.signup), body)
      .pipe(switchMap((res) => this.finishAuth(res)));
  }

  private buildSignupBody(payload: SignupRequest): Record<string, unknown> {
    const body: Record<string, unknown> = {
      name: payload.name,
      login: payload.login,
      password: payload.password,
      role: payload.role ?? 'MEDECIN',
    };
    if (payload.medecinId != null && payload.medecinId !== undefined) {
      body['medecinId'] = payload.medecinId;
    }
    return body;
  }

  fetchMe(): Observable<AuthUser> {
    const stored = this.currentUser();
    return this.http.get<MeResponse>(apiUrl(API_ENDPOINTS.auth.me)).pipe(
      map((me) =>
        this.mergeMe(
          {
            login: me.username,
            username: me.username,
            name: stored?.name,
            role: me.role ?? stored?.role,
          },
          me
        )
      ),
      tap((user) => this.setUser(user))
    );
  }

  restoreSession(): Observable<AuthUser | null> {
    if (!this.isAuthenticated()) {
      return of(null);
    }
    return this.fetchMe().pipe(
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private finishAuth(res: AuthResponse): Observable<AuthUser> {
    this.storeToken(res);
    const user = this.userFromAuthResponse(res);
    return this.http.get<MeResponse>(apiUrl(API_ENDPOINTS.auth.me)).pipe(
      map((me) => this.mergeMe(user, me)),
      catchError(() => of(user)),
      tap((u) => this.setUser(u))
    );
  }

  private userFromAuthResponse(res: AuthResponse): AuthUser {
    return {
      login: res.login,
      username: res.login,
      name: res.name,
      role: res.role,
    };
  }

  private mergeMe(user: AuthUser, me: MeResponse): AuthUser {
    return {
      ...user,
      login: me.username,
      username: me.username,
      name: me.name ?? user.name,
      role: me.role ?? user.role,
    };
  }

  private buildDisplayName(): string {
    const u = this.currentUser();
    if (!u) return '';
    return u.name || u.login || u.username || '';
  }

  private buildUserEmail(): string {
    const u = this.currentUser();
    if (!u) return '';
    return u.login || u.username || '';
  }

  private buildInitials(): string {
    const name = this.buildDisplayName();
    if (!name) return '?';
    return name.slice(0, 2).toUpperCase();
  }

  private buildRoleLabel(): string {
    const role = (this.currentUser()?.role ?? '').toUpperCase();
    const labels: Record<string, string> = {
      MEDECIN: 'Médecin',
      ADMIN: 'Administrateur',
      CHERCHEUR: 'Chercheur',
    };
    return labels[role] ?? (role || 'Personnel médical');
  }

  private setUser(user: AuthUser): void {
    this.currentUser.set(user);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  private storeToken(response: AuthResponse): void {
    if (response.token) {
      localStorage.setItem(TOKEN_KEY, response.token);
    }
  }

  private loadStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }
}
