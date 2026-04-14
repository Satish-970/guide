import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/services/api.service';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { UserProfile } from '../../shared/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="fade-in-up">
    <div class="page-header d-flex align-items-center gap-3">
      <div class="profile-avatar-large">{{initial}}</div>
      <div>
        <h2>My Profile</h2>
        <p>Manage your personal information and account settings</p>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-lg-4">
        <!-- Profile Card -->
        <div class="section-card text-center mb-4">
          <div class="profile-avatar-xl mx-auto mb-3">{{initial}}</div>
          <h4 class="mb-1" style="font-family: 'Sora', sans-serif; font-weight: 600;">{{profile()?.name || user?.name}}</h4>
          <p class="text-muted mb-2">{{profile()?.email || user?.email}}</p>
          <span class="badge" [ngClass]="getRoleBadgeClass(profile()?.role || user?.role || '')">
            {{getRoleDisplay(profile()?.role || user?.role || '')}}
          </span>
          <hr class="my-4" style="border-color: var(--cc-border)">
          <div class="d-flex justify-content-between mb-2" style="font-size: 13px;">
            <span class="text-muted">Account Status</span>
            <span class="fw-semibold text-success"><i class="bi bi-shield-check me-1"></i>Active</span>
          </div>
          <div class="d-flex justify-content-between" style="font-size: 13px;">
            <span class="text-muted">Member Since</span>
            <span class="fw-semibold">Jan 2024</span>
          </div>
        </div>
      </div>

      <div class="col-lg-8">
        <!-- Edit Form -->
        <div class="section-card">
          <div class="section-card-title d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
            <span><i class="bi bi-person-lines-fill me-2 text-primary-cc"></i>Personal Information</span>
          </div>

          @if (loading()) {
            <div class="text-center py-5">
              <div class="spinner-border text-primary-cc"></div>
              <p class="mt-2 text-muted">Loading profile...</p>
            </div>
          } @else {
            <form (ngSubmit)="saveProfile()" #f="ngForm">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-medium">Full Name</label>
                  <input class="form-control" name="name" [(ngModel)]="editForm.name" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-medium">Email Address</label>
                  <input class="form-control bg-light" name="email" [value]="editForm.email" disabled title="Email cannot be changed">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-medium">Phone Number</label>
                  <input class="form-control" name="phone" [(ngModel)]="editForm.phone" placeholder="+1 ...">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-medium">Date of Birth</label>
                  <input class="form-control" type="date" name="dob" [(ngModel)]="editForm.dateOfBirth">
                </div>
                <div class="col-12">
                  <label class="form-label fw-medium">Physical Address</label>
                  <textarea class="form-control" name="address" rows="3" [(ngModel)]="editForm.address" placeholder="Enter your full residential address..."></textarea>
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2 mt-4 pt-4 border-top">
                <button type="button" class="btn btn-outline-secondary px-4" (click)="resetForm()">Reset</button>
                <button type="submit" class="btn btn-primary px-4" [disabled]="saving() || !f.valid">
                  @if (saving()) { <span class="spinner-border spinner-border-sm me-2"></span> }
                  <i class="bi bi-floppy me-2"></i>Save Changes
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .profile-avatar-large {
      width: 50px; height: 50px; border-radius: 12px;
      background: var(--cc-primary); color: #fff;
      font-size: 20px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }
    .profile-avatar-xl {
      width: 80px; height: 80px; border-radius: 50%;
      background: var(--cc-primary-light); color: var(--cc-primary);
      font-size: 32px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }
    .form-control:disabled, .form-control[readonly] {
      background-color: var(--cc-bg);
      opacity: 0.7;
    }
  `]
})
export class ProfileComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  user = this.auth.getUser();
  initial = (this.user?.name || 'U')[0].toUpperCase();
  
  profile = signal<UserProfile | null>(null);
  loading = signal(true);
  saving = signal(false);

  editForm: Partial<UserProfile> = {};

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    const uid = this.auth.getUserId();
    if (!uid) return;
    
    this.loading.set(true);
    this.api.getUserProfile(uid).subscribe({
      next: r => {
        this.loading.set(false);
        if (r.success && r.data) {
          this.profile.set(r.data);
          this.resetForm();
        } else {
          // If no mock user found, populate with Auth user info
          this.editForm = {
            name: this.user?.name || '',
            email: this.user?.email || '',
            role: this.user?.role || ''
          };
        }
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Could not load profile details.');
      }
    });
  }

  resetForm() {
    const p = this.profile();
    if (p) {
      this.editForm = { ...p };
    }
  }

  saveProfile() {
    const uid = this.auth.getUserId();
    if (!uid) return;

    this.saving.set(true);
    this.api.updateUserProfile(uid, this.editForm).subscribe({
      next: r => {
        this.saving.set(false);
        if (r.success && r.data) {
          this.profile.set(r.data);
          this.toast.success('Profile updated successfully!');
          // Update local storage user name too if changed
          if (this.user && this.editForm.name) {
             const updatedUser = { ...this.user, name: this.editForm.name };
             localStorage.setItem('cc_user', JSON.stringify(updatedUser));
          }
        }
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Failed to save profile changes.');
      }
    });
  }

  getRoleDisplay(role: string): string {
    const roles: any = {
      'ADMIN': 'Administrator',
      'DOCTOR': 'Doctor',
      'DISPATCHER': 'Dispatcher',
      'CITIZEN': 'Citizen',
      'COMPLIANCE_OFFICER': 'Compliance Officer'
    };
    return roles[role] || role;
  }

  getRoleBadgeClass(role: string): string {
    if (role === 'ADMIN') return 'badge-active';
    if (role === 'DOCTOR') return 'badge-dispatched';
    if (role === 'DISPATCHER') return 'badge-reported';
    return 'badge-closed';
  }
}
