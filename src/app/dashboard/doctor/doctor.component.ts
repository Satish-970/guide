import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/services/api.service';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { Patient, Treatment } from '../../shared/models/models';

@Component({
  selector: 'app-doctor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="fade-in-up">
    <div class="page-header">
      <h2>Clinical Dashboard</h2>
      <p>Manage patients and treatments</p>
    </div>

    <!-- Metrics -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#dbeafe;color:#1d4ed8"><i class="bi bi-people"></i></div>
          <div><div class="metric-label">Total Patients</div><div class="metric-value">{{patients().length}}</div></div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#fee2e2;color:#dc2626"><i class="bi bi-heart-pulse"></i></div>
          <div><div class="metric-label">Critical</div><div class="metric-value">{{criticalCount}}</div></div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#d1fae5;color:#065f46"><i class="bi bi-clipboard2-pulse"></i></div>
          <div><div class="metric-label">Treatments</div><div class="metric-value">{{treatments().length}}</div></div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#fef3c7;color:#92400e"><i class="bi bi-person-check"></i></div>
          <div><div class="metric-label">Admitted</div><div class="metric-value">{{admittedCount}}</div></div>
        </div>
      </div>
    </div>

    <div class="row g-3">
      <!-- Patients list -->
      <div class="col-lg-7">
        <div class="section-card">
          <div class="section-card-title d-flex justify-content-between align-items-center">
            <span><i class="bi bi-people me-2 text-primary-cc"></i>Admitted Patients</span>
            <button class="btn btn-sm btn-outline-secondary" (click)="loadAll()"><i class="bi bi-arrow-clockwise"></i></button>
          </div>
          @if (loading()) {
            <div class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary-cc"></div></div>
          } @else if (patients().length === 0) {
            <div class="text-center py-4 text-muted">No patients currently admitted.</div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead><tr><th>ID</th><th>Reason</th><th>Status</th><th>Facility</th><th>Action</th></tr></thead>
                <tbody>
                  @for (p of patients(); track p.patientId) {
                    <tr>
                      <td><span class="fw-medium">#{{p.patientId}}</span></td>
                      <td class="text-muted" style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{p.admissionReason}}</td>
                      <td><span class="badge" [ngClass]="statusClass(p.status)">{{p.status}}</span></td>
                      <td class="text-muted">F-{{p.facilityId}}</td>
                      <td>
                        <button class="btn btn-xs btn-outline-primary" (click)="selectPatient(p)">
                          <i class="bi bi-eye"></i> View
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>

      <!-- Patient detail + add treatment -->
      <div class="col-lg-5">
        @if (selectedPatient()) {
          <div class="section-card mb-3">
            <div class="section-card-title">
              <i class="bi bi-person-badge me-2 text-primary-cc"></i>Patient #{{selectedPatient()!.patientId}}
            </div>
            <div class="patient-detail">
              <div class="detail-row"><span>Status</span><span class="badge" [ngClass]="statusClass(selectedPatient()!.status)">{{selectedPatient()!.status}}</span></div>
              <div class="detail-row"><span>Facility</span><span>Facility #{{selectedPatient()!.facilityId}}</span></div>
              <div class="detail-row"><span>Admitted</span><span>{{selectedPatient()!.createdAt | date:'MMM d, y'}}</span></div>
              <div class="detail-row"><span>Reason</span><span>{{selectedPatient()!.admissionReason}}</span></div>
            </div>
            <div class="mt-3 d-flex gap-2">
              <button class="btn btn-sm btn-success" (click)="updateStatus(selectedPatient()!.patientId, 'STABLE')">Mark Stable</button>
              <button class="btn btn-sm btn-outline-secondary" (click)="updateStatus(selectedPatient()!.patientId, 'DISCHARGED')">Discharge</button>
            </div>
          </div>

          <!-- AI Summary -->
          @if (aiSummary()) {
            <div class="section-card mb-3" style="border-left:4px solid var(--cc-primary)">
              <div class="section-card-title"><i class="bi bi-robot me-2 text-primary-cc"></i>AI Summary</div>
              <p style="font-size:13px;color:var(--cc-text-muted);margin:0">{{aiSummary()}}</p>
            </div>
          }

          <!-- Add Treatment -->
          <div class="section-card">
            <div class="section-card-title"><i class="bi bi-plus-circle me-2 text-success"></i>Add Treatment</div>
            <div class="mb-2">
              <input class="form-control mb-2" [(ngModel)]="tForm.diagnosis" placeholder="Diagnosis (e.g. NSTEMI)">
              <textarea class="form-control mb-2" rows="2" [(ngModel)]="tForm.description" placeholder="Treatment description..."></textarea>
              <button class="btn btn-primary btn-sm w-100" (click)="addTreatment()" [disabled]="submitting()">
                @if (submitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                Add Treatment
              </button>
            </div>
          </div>
        } @else {
          <div class="section-card text-center py-4">
            <i class="bi bi-person-badge fs-2 text-muted"></i>
            <p class="text-muted mt-2 mb-0">Select a patient to view details</p>
          </div>
        }
      </div>
    </div>
  </div>
  `,
  styles: [`
    .patient-detail { display:flex; flex-direction:column; gap:.5rem; }
    .detail-row { display:flex; justify-content:space-between; align-items:center; font-size:13px; padding:.35rem 0; border-bottom:1px solid var(--cc-border); }
    .detail-row:last-child { border-bottom:none; }
    .detail-row span:first-child { color:var(--cc-text-muted); font-weight:500; }
    .btn-xs { font-size:11px; padding:.2rem .55rem; }
  `]
})
export class DoctorComponent implements OnInit {
  private api   = inject(ApiService);
  private auth  = inject(AuthService);
  private toast = inject(ToastService);

  patients        = signal<Patient[]>([]);
  treatments      = signal<Treatment[]>([]);
  selectedPatient = signal<Patient | null>(null);
  aiSummary       = signal('');
  loading         = signal(false);
  submitting      = signal(false);

  tForm = { diagnosis: '', description: '' };

  get criticalCount() { return this.patients().filter(p => p.status === 'CRITICAL').length; }
  get admittedCount() { return this.patients().filter(p => p.status === 'ADMITTED').length; }

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.loading.set(true);
    this.api.getAllPatients().subscribe({
      next: r => { this.loading.set(false); if (r.success) this.patients.set(r.data); },
      error: () => this.loading.set(false)
    });
    this.api.getAllTreatments().subscribe(r => { if (r.success) this.treatments.set(r.data); });
  }

  selectPatient(p: Patient) {
    this.selectedPatient.set(p);
    this.aiSummary.set('');
    this.api.getTreatmentsForPatient(p.patientId).subscribe(r => {
      if (r.success && r.data.length > 0) {
        const desc = r.data[0].description;
        this.api.aiTreatmentSummary(desc, p.admissionReason).subscribe(s => {
          if (s.success) this.aiSummary.set(s.data.reply);
        });
      }
    });
  }

  addTreatment() {
    const p = this.selectedPatient();
    if (!p || !this.tForm.description) { this.toast.error('Description is required.'); return; }
    this.submitting.set(true);
    this.api.addTreatment({ patientId: p.patientId, doctorId: this.auth.getUserId(), ...this.tForm }).subscribe({
      next: r => {
        this.submitting.set(false);
        if (r.success) { this.toast.success('Treatment added.'); this.tForm = { diagnosis:'', description:'' }; this.loadAll(); }
      },
      error: () => { this.submitting.set(false); this.toast.error('Failed to add treatment.'); }
    });
  }

  updateStatus(id: number, status: string) {
    this.api.updatePatientStatus(id, status).subscribe(r => {
      if (r.success) { this.toast.success(`Patient marked as ${status}`); this.loadAll(); this.selectedPatient.set(null); }
    });
  }

  statusClass(s: string) {
    return { 'badge-admitted':s==='ADMITTED', 'badge-closed':s==='DISCHARGED', 'badge-dispatched':s==='STABLE', 'badge-reported':s==='CRITICAL' };
  }
}
