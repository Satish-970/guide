import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { ToastService } from '../shared/services/toast.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="login-bg d-flex align-items-center justify-content-center min-vh-100">

    <!-- Left branding panel (hidden on mobile) -->
    <div class="login-brand d-none d-lg-flex">
      <div>
        <div class="brand-logo mb-4">
          <i class="bi bi-hospital-fill"></i>
        </div>
        <h1 class="brand-title">CityCare</h1>
        <p class="brand-sub">Urban Healthcare &amp;<br>Emergency Medical Response</p>
        <div class="brand-badges mt-4">
          <span class="brand-badge"><i class="bi bi-shield-check"></i> Secure</span>
          <span class="brand-badge"><i class="bi bi-lightning-fill"></i> Real-time</span>
          <span class="brand-badge"><i class="bi bi-robot"></i> AI-powered</span>
        </div>
      </div>
    </div>

    <!-- Login card -->
    <div class="login-card-wrap">
      <div class="login-card">

        <!-- Mobile logo -->
        <div class="d-flex d-lg-none align-items-center gap-2 mb-4">
          <span class="mobile-logo-icon"><i class="bi bi-hospital-fill"></i></span>
          <span class="mobile-logo-text">CityCare</span>
        </div>

        <h2 class="login-heading">Welcome back</h2>
        <p class="login-sub">Sign in to your CityCare account</p>


        <form (ngSubmit)="onLogin()" #f="ngForm">
          <div class="mb-3">
            <label class="form-label fw-medium">Email address</label>
            <div class="input-group">
              <span class="input-group-text bg-white">
                <i class="bi bi-envelope text-muted"></i>
              </span>
              <input type="email" class="form-control border-start-0"
                     [(ngModel)]="email" name="email"
                     placeholder="you@citycare.com" required autocomplete="username">
            </div>
          </div>

          <div class="mb-4">
            <label class="form-label fw-medium">Password</label>
            <div class="input-group">
              <span class="input-group-text bg-white">
                <i class="bi bi-lock text-muted"></i>
              </span>
              <input [type]="showPass ? 'text' : 'password'"
                     class="form-control border-start-0 border-end-0"
                     [(ngModel)]="password" name="password"
                     placeholder="••••••••" required autocomplete="current-password">
              <button type="button" class="input-group-text bg-white" (click)="showPass=!showPass">
                <i class="bi" [class]="showPass ? 'bi-eye-slash' : 'bi-eye'" class="text-muted"></i>
              </button>
            </div>
          </div>

          <button type="submit" class="btn btn-primary w-100 py-2 login-btn"
                  [disabled]="loading">
            @if (loading) {
              <span class="spinner-border spinner-border-sm me-2"></span> Signing in...
            } @else {
              Sign in
            }
          </button>
        </form>

        @if (error) {
          <div class="alert alert-danger mt-3 mb-0 py-2 fade-in-up">
            <i class="bi bi-exclamation-triangle me-1"></i> {{error}}
          </div>
        }

      </div>
    </div>
  </div>
  `,
  styles: [`
    .login-bg {
      background: linear-gradient(135deg, #f0fdfa 0%, #e0f2fe 100%);
      min-height: 100vh;
    }
    .login-brand {
      width: 420px; min-height: 100vh;
      background: var(--cc-primary);
      display: flex; align-items: center; justify-content: center;
      padding: 3rem;
      background-image: radial-gradient(circle at 20% 80%, rgba(255,255,255,.08) 0%, transparent 60%),
                        radial-gradient(circle at 80% 20%, rgba(255,255,255,.06) 0%, transparent 50%);
    }
    .brand-logo { font-size: 3rem; color: rgba(255,255,255,.9); }
    .brand-title { font-family: 'Sora',sans-serif; font-size: 2.5rem; font-weight: 700; color: #fff; margin: 0; }
    .brand-sub   { color: rgba(255,255,255,.75); font-size: 1.05rem; margin-top: .5rem; line-height: 1.6; }
    .brand-badges { display: flex; flex-wrap: wrap; gap: .5rem; }
    .brand-badge {
      background: rgba(255,255,255,.15); color: #fff;
      border-radius: 99px; padding: .3rem .85rem;
      font-size: 12px; font-weight: 500;
      display: flex; align-items: center; gap: .4rem;
    }
    .login-card-wrap {
      flex: 1; display: flex; align-items: center; justify-content: center;
      padding: 2rem;
    }
    .login-card {
      background: #fff; border-radius: 20px;
      padding: 2.5rem; width: 100%; max-width: 420px;
      box-shadow: 0 8px 40px rgba(0,0,0,.08);
    }
    .mobile-logo-icon { font-size: 1.8rem; color: var(--cc-primary); }
    .mobile-logo-text { font-family: 'Sora',sans-serif; font-size: 1.4rem; font-weight: 700; color: var(--cc-text); }
    .login-heading { font-size: 1.6rem; margin-bottom: .25rem; }
    .login-sub     { color: var(--cc-text-muted); margin-bottom: 1.5rem; font-size: 13px; }
    .login-btn { height: 44px; font-size: 15px; letter-spacing: .02em; }
    .input-group-text { border-color: var(--cc-border); }
    .form-control.border-start-0 { border-left: none; }
    .form-control.border-end-0   { border-right: none; }


  `]
})
export class LoginComponent {
  private auth  = inject(AuthService);
  private toast = inject(ToastService);

  email    = '';
  password = '';
  loading  = false;
  error    = '';
  showPass = false;


  onLogin() {
    if (!this.email || !this.password) { this.error = 'Please enter email and password.'; return; }
    this.loading = true; this.error = '';
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) { this.toast.success(`Welcome back, ${res.data.name}`); this.auth.redirectByRole(); }
        else { this.error = res.message || 'Login failed.'; }
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Invalid email or password.';
      }
    });
  }
}
