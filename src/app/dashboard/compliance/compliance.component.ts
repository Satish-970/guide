import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { ComplianceRecord, Audit } from '../../shared/models/models';

@Component({
  selector: 'app-compliance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="fade-in-up">
    <div class="page-header"><h2>Compliance Center</h2><p>Manage records and audits</p></div>

    <div class="cc-tabs mb-4">
      <button class="cc-tab" [class.active]="tab()==='records'" (click)="tab.set('records')"><i class="bi bi-file-earmark-text me-1"></i>Records</button>
      <button class="cc-tab" [class.active]="tab()==='audits'"  (click)="tab.set('audits')"><i class="bi bi-clipboard2-check me-1"></i>Audits</button>
    </div>

    <!-- Compliance Records -->
    @if (tab()==='records') {
      <div class="section-card">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span>Compliance Records</span>
          <button class="btn btn-sm btn-primary" (click)="showRecModal.set(true)"><i class="bi bi-plus me-1"></i>New Record</button>
        </div>
        @if (loading()) {
          <div class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary-cc"></div></div>
        } @else if (records().length === 0) {
          <div class="text-center py-4 text-muted">No compliance records found.</div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead><tr><th>ID</th><th>Entity</th><th>Type</th><th>Result</th><th>Notes</th><th>Date</th></tr></thead>
              <tbody>
                @for (r of records(); track r.complianceId) {
                  <tr>
                    <td>#{{r.complianceId}}</td>
                    <td>#{{r.entityId}}</td>
                    <td>{{r.entityType}}</td>
                    <td><span class="badge" [ngClass]="r.result==='COMPLIANT'?'badge-compliant':'badge-noncompliant'">{{r.result}}</span></td>
                    <td class="text-muted" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{r.notes}}</td>
                    <td class="text-muted">{{r.createdAt | date:'MMM d'}}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }

    <!-- Audits -->
    @if (tab()==='audits') {
      <div class="section-card">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span>Audits</span>
          <button class="btn btn-sm btn-primary" (click)="showAuditModal.set(true)"><i class="bi bi-plus me-1"></i>New Audit</button>
        </div>
        @if (audits().length === 0) {
          <div class="text-center py-4 text-muted">No audits found.</div>
        } @else {
          <div class="audit-list">
            @for (a of audits(); track a.auditId) {
              <div class="audit-item">
                <div class="audit-icon"><i class="bi bi-clipboard2-check-fill"></i></div>
                <div class="audit-info">
                  <div class="fw-medium" style="font-size:13px">{{a.auditType}} — Entity #{{a.entityId}} ({{a.entityType}})</div>
                  <div class="text-muted" style="font-size:12px">Scheduled: {{a.scheduledDate | date:'MMM d, y'}}</div>
                  @if (a.findings) { <div class="audit-findings">{{a.findings}}</div> }
                </div>
                <div class="ms-auto d-flex flex-column align-items-end gap-1">
                  <span class="badge" [ngClass]="auditStatusClass(a.status)">{{a.status}}</span>
                  @if (a.status !== 'COMPLETED') {
                    <button class="btn btn-xs btn-outline-success" (click)="openComplete(a)">Complete</button>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    }

    <!-- New Record Modal -->
    @if (showRecModal()) {
      <div class="modal-backdrop-custom" (click)="showRecModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>New Compliance Record</span><button class="icon-btn" (click)="showRecModal.set(false)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-2"><input class="form-control" type="number" [(ngModel)]="rForm.entityId" placeholder="Entity ID"></div>
            <div class="mb-2">
              <select class="form-select" [(ngModel)]="rForm.entityType">
                <option value="">Entity type...</option>
                <option value="FACILITY">Facility</option>
                <option value="STAFF">Staff</option>
                <option value="PATIENT">Patient</option>
              </select>
            </div>
            <div class="mb-2">
              <select class="form-select" [(ngModel)]="rForm.result">
                <option value="">Result...</option>
                <option value="COMPLIANT">Compliant</option>
                <option value="NON_COMPLIANT">Non-Compliant</option>
              </select>
            </div>
            <div class="mb-3"><textarea class="form-control" rows="2" [(ngModel)]="rForm.notes" placeholder="Notes..."></textarea></div>
            <div class="d-flex gap-2">
              <button class="btn btn-primary flex-fill" (click)="createRecord()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Create
              </button>
              <button class="btn btn-outline-secondary" (click)="showRecModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- New Audit Modal -->
    @if (showAuditModal()) {
      <div class="modal-backdrop-custom" (click)="showAuditModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>Create Audit</span><button class="icon-btn" (click)="showAuditModal.set(false)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-2"><input class="form-control" type="number" [(ngModel)]="auditForm.entityId" placeholder="Entity ID"></div>
            <div class="mb-2">
              <select class="form-select" [(ngModel)]="auditForm.entityType">
                <option value="">Entity type...</option>
                <option value="FACILITY">Facility</option>
                <option value="STAFF">Staff</option>
              </select>
            </div>
            <div class="mb-2">
              <select class="form-select" [(ngModel)]="auditForm.auditType">
                <option value="">Audit type...</option>
                <option value="FIRE_SAFETY">Fire Safety</option>
                <option value="MEDICAL">Medical Compliance</option>
                <option value="FINANCIAL">Financial</option>
                <option value="SAFETY">General Safety</option>
              </select>
            </div>
            <div class="mb-3"><input class="form-control" type="date" [(ngModel)]="auditForm.scheduledDate"></div>
            <div class="d-flex gap-2">
              <button class="btn btn-primary flex-fill" (click)="createAudit()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Create
              </button>
              <button class="btn btn-outline-secondary" (click)="showAuditModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Complete Audit Modal -->
    @if (completeTarget()) {
      <div class="modal-backdrop-custom" (click)="completeTarget.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>Complete Audit #{{completeTarget()!.auditId}}</span><button class="icon-btn" (click)="completeTarget.set(null)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-3"><textarea class="form-control" rows="3" [(ngModel)]="findings" placeholder="Enter findings and observations..."></textarea></div>
            <div class="d-flex gap-2">
              <button class="btn btn-success flex-fill" (click)="completeAudit()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Mark Completed
              </button>
              <button class="btn btn-outline-secondary" (click)="completeTarget.set(null)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }
  </div>
  `,
  styles: [`
    .cc-tabs { display:flex; gap:.35rem; border-bottom:2px solid var(--cc-border); padding-bottom:.25rem; }
    .cc-tab { background:none; border:none; padding:.45rem 1rem; border-radius:8px 8px 0 0; font-size:13px; font-weight:500; color:var(--cc-text-muted); cursor:pointer; }
    .cc-tab.active { color:var(--cc-primary); background:var(--cc-primary-light); }
    .audit-list { display:flex; flex-direction:column; gap:.75rem; }
    .audit-item { display:flex; align-items:flex-start; gap:.85rem; background:var(--cc-bg); border:1px solid var(--cc-border); border-radius:10px; padding:.85rem 1rem; }
    .audit-icon { width:38px; height:38px; background:#ede9fe; color:#6d28d9; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
    .audit-findings { font-size:11px; color:var(--cc-text-muted); margin-top:3px; font-style:italic; }
    .btn-xs { font-size:11px; padding:.2rem .55rem; }
    .modal-backdrop-custom { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:1055; display:flex; align-items:center; justify-content:center; padding:1rem; }
    .modal-card { background:#fff; border-radius:16px; width:100%; max-width:460px; box-shadow:var(--cc-shadow-md); overflow:hidden; }
    .modal-card-header { padding:1rem 1.25rem; border-bottom:1px solid var(--cc-border); display:flex; align-items:center; justify-content:space-between; font-weight:600; }
    .modal-card-body { padding:1.25rem; }
    .icon-btn { background:none; border:none; cursor:pointer; padding:.25rem; color:var(--cc-text-muted); }
  `]
})
export class ComplianceComponent implements OnInit {
  private api   = inject(ApiService);
  private toast = inject(ToastService);

  tab            = signal<'records'|'audits'>('records');
  records        = signal<ComplianceRecord[]>([]);
  audits         = signal<Audit[]>([]);
  loading        = signal(false);
  submitting     = signal(false);
  showRecModal   = signal(false);
  showAuditModal = signal(false);
  completeTarget = signal<Audit | null>(null);
  findings       = '';

  rForm     = { entityId: 0, entityType: '', result: '', notes: '' };
  auditForm = { entityId: 0, entityType: '', auditType: '', scheduledDate: '' };

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.loading.set(true);
    this.api.getComplianceRecords().subscribe(r => { this.loading.set(false); if (r.success) this.records.set(r.data); });
    this.api.getAudits().subscribe(r => { if (r.success) this.audits.set(r.data); });
  }

  createRecord() {
    if (!this.rForm.entityId || !this.rForm.result) { this.toast.error('Fill all fields.'); return; }
    this.submitting.set(true);
    this.api.createComplianceRecord(this.rForm).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Record created.'); this.showRecModal.set(false); this.loadAll(); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed.'); }
    });
  }

  createAudit() {
    if (!this.auditForm.entityId || !this.auditForm.auditType) { this.toast.error('Fill all fields.'); return; }
    this.submitting.set(true);
    this.api.createAudit(this.auditForm).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Audit created.'); this.showAuditModal.set(false); this.loadAll(); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed.'); }
    });
  }

  openComplete(a: Audit) { this.completeTarget.set(a); this.findings = ''; }

  completeAudit() {
    const a = this.completeTarget();
    if (!a) return;
    this.submitting.set(true);
    this.api.completeAudit(a.auditId, 'COMPLETED', this.findings).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Audit completed.'); this.completeTarget.set(null); this.loadAll(); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed.'); }
    });
  }

  auditStatusClass(s: string) {
    return { 'badge-active': s==='COMPLETED', 'badge-dispatched': s==='IN_PROGRESS', 'badge-reported': s==='PENDING' };
  }
}
