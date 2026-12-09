import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Api } from './api';
import { LoginRequest } from '../models/login-request';
import { LoginResponse } from '../models/login-response';
import { RegisterRequest } from '../models/register-request';
import { User } from '../models/user';
export interface UserPermissions {
  userId: number;
  roleId: number;
  permissions: string[];
}
@Injectable({
  providedIn: 'root',
})
export class Auth {
  private api = inject(Api);

  login(loginRequest: LoginRequest): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('auth/login', loginRequest);
  }

  register(registerRequest: RegisterRequest): Observable<User> {
    return this.api.post<User>('users', registerRequest);
  }

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  saveRefreshToken(refreshToken: string): void {
    localStorage.setItem('refreshToken', refreshToken);
  }

  refreshToken(): Observable<LoginResponse> {
    const refreshToken = localStorage.getItem('refreshToken');

    return this.api.post<LoginResponse>('auth/refresh-token', { refreshToken });
  }

  getMyPermissions(): Observable<UserPermissions> {
    return this.api.get<UserPermissions>('auth/me/permissions');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUserId(): number | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Number(payload.userId);
    } catch (error) {
      console.error('Invalid token', error);
      return null;
    }
  }

  logout(): Observable<{ message: string }> {
    const accessToken = this.getToken();
    const refreshToken = localStorage.getItem('refreshToken');

    return this.api.post<{ message: string }>('auth/logout', { accessToken, refreshToken });
  }

  clearToken(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  }
  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }
}
