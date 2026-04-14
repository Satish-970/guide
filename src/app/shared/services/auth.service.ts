import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, of, delay } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuthResponse, LoginRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient, private router: Router) {}

  login(req: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.base}/auth/login`, req).pipe(
      tap(res => {
        if (res.success && res.data) {
          localStorage.setItem('cc_token',   res.data.token);
          localStorage.setItem('cc_user',    JSON.stringify(res.data));
          localStorage.setItem('cc_role',    res.data.role);
          localStorage.setItem('cc_userId',  String(res.data.userId));
        }
      })
    );
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  getToken(): string | null { return localStorage.getItem('cc_token'); }
  getRole(): string | null  { return localStorage.getItem('cc_role'); }
  getUserId(): number       { return Number(localStorage.getItem('cc_userId')); }
  getUser(): AuthResponse | null {
    const u = localStorage.getItem('cc_user');
    return u ? JSON.parse(u) : null;
  }
  isLoggedIn(): boolean { return !!this.getToken(); }

  redirectByRole() {
    const role = this.getRole();
    const routes: Record<string,string> = {
      CITIZEN:             '/dashboard/citizen',
      DOCTOR:              '/dashboard/doctor',
      NURSE:               '/dashboard/doctor',
      DISPATCHER:          '/dashboard/dispatcher',
      ADMIN:               '/dashboard/admin',
      COMPLIANCE_OFFICER:  '/dashboard/compliance',
      CITY_HEALTH_OFFICER: '/dashboard/compliance',
    };
    this.router.navigate([routes[role || ''] || '/login']);
  }
}
