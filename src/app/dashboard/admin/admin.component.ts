import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { Facility, Patient, Emergency, Ambulance, UserProfile } from '../../shared/models/models';

type Tab = 'overview'|'facilities'|'patients'|'ambulances'|'users';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="fade-in-up">
    <div class="page-header"><h2>Admin Panel</h2><p>System overview and management</p></div>

    <!-- Tabs -->
    <div class="cc-tabs mb-4">
      @for (t of tabs; track t.key) {
        <button class="cc-tab" [class.active]="activeTab()===t.key" (click)="activeTab.set(t.key)">
          <i class="bi me-1" [class]="t.icon"></i>{{t.label}}
        </button>
      }
    </div>

    <!-- Overview -->
    @if (activeTab()==='overview') {
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3">
          <div class="metric-card"><div class="metric-icon" style="background:#dbeafe;color:#1d4ed8"><i class="bi bi-building-fill"></i></div><div><div class="metric-label">Facilities</div><div class="metric-value">{{facilities().length}}</div></div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="metric-card"><div class="metric-icon" style="background:#d1fae5;color:#065f46"><i class="bi bi-people"></i></div><div><div class="metric-label">Patients</div><div class="metric-value">{{patients().length}}</div></div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="metric-card"><div class="metric-icon" style="background:#fee2e2;color:#dc2626"><i class="bi bi-exclamation-triangle"></i></div><div><div class="metric-label">Pending Emg.</div><div class="metric-value">{{emergencies().length}}</div></div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="metric-card"><div class="metric-icon" style="background:#fef3c7;color:#92400e"><i class="bi bi-truck"></i></div><div><div class="metric-label">Ambulances</div><div class="metric-value">{{ambulances().length}}</div></div></div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-6">
          <div class="section-card">
            <div class="section-card-title"><i class="bi bi-building me-2 text-primary-cc"></i>Facility Status</div>
            @for (f of facilities().slice(0,5); track f.facilityId) {
              <div class="facility-row">
                <div><div style="font-size:13px;font-weight:600">{{f.name}}</div><div style="font-size:11px;color:var(--cc-text-muted)">{{f.type}} · {{f.address}}</div></div>
                <span class="badge ms-auto" [ngClass]="f.status==='ACTIVE'?'badge-active':'badge-inactive'">{{f.status}}</span>
              </div>
            }
          </div>
        </div>
        <div class="col-lg-6">
          <div class="section-card">
            <div class="section-card-title"><i class="bi bi-people me-2 text-primary-cc"></i>Recent Patients</div>
            @for (p of patients().slice(0,5); track p.patientId) {
              <div class="facility-row">
                <div><div style="font-size:13px;font-weight:600">Patient #{{p.patientId}}</div><div style="font-size:11px;color:var(--cc-text-muted)">{{p.admissionReason}}</div></div>
                <span class="badge ms-auto" [ngClass]="p.status==='ADMITTED'?'badge-dispatched':p.status==='DISCHARGED'?'badge-closed':'badge-reported'">{{p.status}}</span>
              </div>
            }
          </div>
        </div>
      </div>
    }

    <!-- Facilities -->
    @if (activeTab()==='facilities') {
      <div class="section-card mb-3">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span>Facilities</span>
          <button class="btn btn-sm btn-primary" (click)="showFacModal.set(true)"><i class="bi bi-plus me-1"></i>Add Facility</button>
        </div>
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead><tr><th>Name</th><th>Type</th><th>Address</th><th>Capacity</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @for (f of facilities(); track f.facilityId) {
                <tr>
                  <td class="fw-medium">{{f.name}}</td>
                  <td>{{f.type}}</td>
                  <td class="text-muted">{{f.address}}</td>
                  <td>{{f.capacity}}</td>
                  <td><span class="badge" [ngClass]="f.status==='ACTIVE'?'badge-active':'badge-inactive'">{{f.status}}</span></td>
                  <td>
                    <button class="btn btn-xs btn-outline-danger" (click)="toggleFacStatus(f)">
                      {{f.status==='ACTIVE'?'Deactivate':'Activate'}}
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- Patients -->
    @if (activeTab()==='patients') {
      <div class="section-card">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span>All Patients</span>
          <button class="btn btn-sm btn-primary" (click)="showAdmitModal.set(true)"><i class="bi bi-plus me-1"></i>Admit Patient</button>
        </div>
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead><tr><th>ID</th><th>Citizen</th><th>Facility</th><th>Reason</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              @for (p of patients(); track p.patientId) {
                <tr>
                  <td>#{{p.patientId}}</td>
                  <td>Citizen #{{p.citizenId}}</td>
                  <td>F-{{p.facilityId}}</td>
                  <td class="text-muted" style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{p.admissionReason}}</td>
                  <td><span class="badge" [ngClass]="p.status==='ADMITTED'?'badge-dispatched':'badge-closed'">{{p.status}}</span></td>
                  <td class="text-muted">{{p.createdAt | date:'MMM d'}}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- Ambulances -->
    @if (activeTab()==='ambulances') {
      <div class="section-card">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span>All Ambulances</span>
          <button class="btn btn-sm btn-primary" (click)="showAmbModal.set(true)"><i class="bi bi-plus me-1"></i>Add Ambulance</button>
        </div>
        <div class="row g-3 mt-1">
          @for (a of ambulances(); track a.ambulanceId) {
            <div class="col-md-6 col-lg-4">
              <div class="amb-item">
                <div class="amb-badge"><i class="bi bi-truck-front-fill"></i></div>
                <div class="amb-details">
                  <div class="fw-600">{{a.vehicleNumber}}</div>
                  <div class="text-muted" style="font-size:12px">{{a.model || 'Standard Ambulance'}}</div>
                </div>
                <span class="badge ms-auto" [ngClass]="a.status==='AVAILABLE'?'badge-active':a.status==='DISPATCHED'?'badge-dispatched':'badge-inactive'">{{a.status}}</span>
              </div>
            </div>
          }
        </div>
      </div>
    }

    <!-- Users / Profiles -->
    @if (activeTab() === 'users') {
      <div class="section-card">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span><i class="bi bi-people-fill me-2 text-primary-cc"></i>User Directory</span>
          <button class="btn btn-sm btn-outline-secondary" (click)="loadAll()"><i class="bi bi-arrow-clockwise"></i></button>
        </div>
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Avatar</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (u of users(); track u.userId) {
                <tr>
                  <td>
                    <div style="width: 32px; height: 32px; border-radius: 8px; background: var(--cc-primary-light); color: var(--cc-primary); display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px;">
                      {{u.name[0].toUpperCase()}}
                    </div>
                  </td>
                  <td class="fw-medium">{{u.name}}</td>
                  <td class="text-muted">{{u.email}}</td>
                  <td>
                    <span class="badge" [ngClass]="u.role==='ADMIN'?'badge-active':u.role==='CITIZEN'?'badge-read':'badge-dispatched'">
                      {{u.role}}
                    </span>
                  </td>
                  <td class="text-muted">{{u.phone || 'N/A'}}</td>
                  <td><span class="badge badge-active">{{u.status || 'ACTIVE'}}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- Add Facility Modal -->
    @if (showFacModal()) {
      <div class="modal-backdrop-custom" (click)="showFacModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>Add Facility</span><button class="icon-btn" (click)="showFacModal.set(false)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-2"><input class="form-control" [(ngModel)]="fForm.name" placeholder="Facility name"></div>
            <div class="mb-2">
              <select class="form-select" [(ngModel)]="fForm.type">
                <option value="">Select type...</option>
                <option value="HOSPITAL">Hospital</option>
                <option value="CLINIC">Clinic</option>
                <option value="TRAUMA_CENTER">Trauma Center</option>
              </select>
            </div>
            <div class="mb-2"><input class="form-control" [(ngModel)]="fForm.address" placeholder="Address"></div>
            <div class="mb-2"><input class="form-control" [(ngModel)]="fForm.phone" placeholder="Phone"></div>
            <div class="mb-3"><input class="form-control" type="number" [(ngModel)]="fForm.capacity" placeholder="Capacity"></div>
            <div class="d-flex gap-2">
              <button class="btn btn-primary flex-fill" (click)="addFacility()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Add Facility
              </button>
              <button class="btn btn-outline-secondary" (click)="showFacModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Admit Patient Modal -->
    @if (showAdmitModal()) {
      <div class="modal-backdrop-custom" (click)="showAdmitModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>Admit Patient</span><button class="icon-btn" (click)="showAdmitModal.set(false)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-2"><input class="form-control" type="number" [(ngModel)]="aForm.citizenId" placeholder="Citizen ID"></div>
            <div class="mb-2"><input class="form-control" type="number" [(ngModel)]="aForm.facilityId" placeholder="Facility ID"></div>
            <div class="mb-3"><textarea class="form-control" rows="2" [(ngModel)]="aForm.admissionReason" placeholder="Admission reason..."></textarea></div>
            <div class="d-flex gap-2">
              <button class="btn btn-primary flex-fill" (click)="admitPatient()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Admit
              </button>
              <button class="btn btn-outline-secondary" (click)="showAdmitModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Add Ambulance Modal -->
    @if (showAmbModal()) {
      <div class="modal-backdrop-custom" (click)="showAmbModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>Add Ambulance</span><button class="icon-btn" (click)="showAmbModal.set(false)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-2"><input class="form-control" [(ngModel)]="ambForm.vehicleNumber" placeholder="Vehicle number (e.g. TN33AA1234)"></div>
            <div class="mb-3"><input class="form-control" [(ngModel)]="ambForm.model" placeholder="Model (e.g. Tata Winger)"></div>
            <div class="d-flex gap-2">
              <button class="btn btn-primary flex-fill" (click)="addAmbulance()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Add
              </button>
              <button class="btn btn-outline-secondary" (click)="showAmbModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }
  </div>
  `,
  styles: [`
    .cc-tabs { display:flex; gap:.35rem; border-bottom:2px solid var(--cc-border); padding-bottom:.25rem; }
    .cc-tab { background:none; border:none; padding:.45rem 1rem; border-radius:8px 8px 0 0; font-size:13px; font-weight:500; color:var(--cc-text-muted); cursor:pointer; transition:all .15s; }
    .cc-tab.active { color:var(--cc-primary); background:var(--cc-primary-light); }
    .facility-row { display:flex; align-items:center; padding:.6rem 0; border-bottom:1px solid var(--cc-border); }
    .facility-row:last-child { border-bottom:none; }
    .amb-item { display:flex; align-items:center; gap:.75rem; background:var(--cc-bg); border:1px solid var(--cc-border); border-radius:10px; padding:.75rem; }
    .amb-badge { width:40px; height:40px; background:#dbeafe; color:#1d4ed8; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:1.2rem; flex-shrink:0; }
    .btn-xs { font-size:11px; padding:.2rem .55rem; }
    .modal-backdrop-custom { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:1055; display:flex; align-items:center; justify-content:center; padding:1rem; }
    .modal-card { background:#fff; border-radius:16px; width:100%; max-width:460px; box-shadow:var(--cc-shadow-md); overflow:hidden; }
    .modal-card-header { padding:1rem 1.25rem; border-bottom:1px solid var(--cc-border); display:flex; align-items:center; justify-content:space-between; font-weight:600; }
    .modal-card-body { padding:1.25rem; }
    .icon-btn { background:none; border:none; cursor:pointer; padding:.25rem; color:var(--cc-text-muted); }
  `]
})
export class AdminComponent implements OnInit {
  private api   = inject(ApiService);
  private toast = inject(ToastService);

  tabs = [
    { key:'overview' as Tab,    label:'Overview',    icon:'bi-grid-3x3-gap' },
    { key:'facilities' as Tab,  label:'Facilities',  icon:'bi-building' },
    { key:'patients' as Tab,    label:'Patients',    icon:'bi-people' },
    { key:'ambulances' as Tab,  label:'Ambulances',  icon:'bi-truck' },
    { key:'users' as Tab,       label:'Users',       icon:'bi-person-vcard' },
  ];

  activeTab     = signal<Tab>('overview');
  facilities    = signal<Facility[]>([]);
  patients      = signal<Patient[]>([]);
  emergencies   = signal<Emergency[]>([]);
  ambulances    = signal<Ambulance[]>([]);
  users         = signal<UserProfile[]>([]);
  loading       = signal(false);
  submitting    = signal(false);
  showFacModal  = signal(false);
  showAdmitModal= signal(false);
  showAmbModal  = signal(false);

  fForm   = { name:'', type:'', address:'', phone:'', capacity: 0 };
  aForm   = { citizenId: 0, facilityId: 0, admissionReason: '' };
  ambForm = { vehicleNumber:'', model:'' };

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.api.getAllFacilities().subscribe(r   => { if (r.success) this.facilities.set(r.data); });
    this.api.getAllPatients().subscribe(r     => { if (r.success) this.patients.set(r.data); });
    this.api.getPendingEmergencies().subscribe(r => { if (r.success) this.emergencies.set(r.data); });
    this.api.getAllAmbulances().subscribe(r   => { if (r.success) this.ambulances.set(r.data); });
    this.api.getAllUsers().subscribe(r        => { if (r.success) this.users.set(r.data); });
  }

  addFacility() {
    if (!this.fForm.name || !this.fForm.type) { this.toast.error('Name and type are required.'); return; }
    this.submitting.set(true);
    this.api.createFacility(this.fForm).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Facility added.'); this.showFacModal.set(false); this.loadAll(); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed to add facility.'); }
    });
  }

  toggleFacStatus(f: Facility) {
    const next = f.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.api.updateFacilityStatus(f.facilityId, next).subscribe(r => {
      if (r.success) { this.toast.success(`Facility ${next.toLowerCase()}.`); this.loadAll(); }
    });
  }

  admitPatient() {
    if (!this.aForm.citizenId || !this.aForm.facilityId) { this.toast.error('All fields required.'); return; }
    this.submitting.set(true);
    this.api.admitPatient(this.aForm).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Patient admitted.'); this.showAdmitModal.set(false); this.loadAll(); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed to admit patient.'); }
    });
  }

  addAmbulance() {
    if (!this.ambForm.vehicleNumber) { this.toast.error('Vehicle number required.'); return; }
    this.submitting.set(true);
    this.api.addAmbulance(this.ambForm).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Ambulance added.'); this.showAmbModal.set(false); this.loadAll(); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed to add ambulance.'); }
    });
  }
}
