import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Emergency, EmergencyRequest, Patient, Treatment,
         Facility, Notification, Ambulance, BotResponse, Audit, ComplianceRecord, UserProfile } from '../models/models';
import { of, delay } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base  = environment.apiUrl;
  private aiUrl = environment.aiServiceUrl;
  private nUrl  = environment.notificationUrl;

  constructor(private http: HttpClient) {}

  // ── Users & Profiles ───────────────────────────────────────────────────────
  getUserProfile(id: number): Observable<ApiResponse<UserProfile>> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.base}/users/${id}`);
  }
  updateUserProfile(id: number, data: Partial<UserProfile>): Observable<ApiResponse<UserProfile>> {
    return this.http.put<ApiResponse<UserProfile>>(`${this.base}/users/${id}`, data);
  }
  getAllUsers(): Observable<ApiResponse<UserProfile[]>> {
    return this.http.get<ApiResponse<UserProfile[]>>(`${this.base}/users`);
  }

  // ── Emergency ──────────────────────────────────────────────────────────────
  reportEmergency(req: EmergencyRequest): Observable<ApiResponse<Emergency>> {
    return this.http.post<ApiResponse<Emergency>>(`${this.base}/emergencies/report`, req);
  }
  getMyEmergencies(): Observable<ApiResponse<Emergency[]>> {
    return this.http.get<ApiResponse<Emergency[]>>(`${this.base}/emergencies/my`);
  }
  getPendingEmergencies(): Observable<ApiResponse<Emergency[]>> {
    return this.http.get<ApiResponse<Emergency[]>>(`${this.base}/emergencies/pending`);
  }
  getDispatchedEmergencies(): Observable<ApiResponse<Emergency[]>> {
    return this.http.get<ApiResponse<Emergency[]>>(`${this.base}/emergencies/dispatched`);
  }
  getAvailableAmbulances(): Observable<ApiResponse<Ambulance[]>> {
    return this.http.get<ApiResponse<Ambulance[]>>(`${this.base}/emergencies/ambulances/available`);
  }
  dispatchAmbulance(id: number, body: any): Observable<ApiResponse<Emergency>> {
    return this.http.post<ApiResponse<Emergency>>(`${this.base}/emergencies/${id}/dispatch`, body);
  }
  updateEmergencyStatus(id: number, status: string): Observable<ApiResponse<Emergency>> {
    return this.http.put<ApiResponse<Emergency>>(`${this.base}/emergencies/${id}/status?status=${status}`, {});
  }
  getAllAmbulances(): Observable<ApiResponse<Ambulance[]>> {
    return this.http.get<ApiResponse<Ambulance[]>>(`${this.base}/emergencies/admin/ambulances`);
  }
  addAmbulance(body: any): Observable<ApiResponse<Ambulance>> {
    return this.http.post<ApiResponse<Ambulance>>(`${this.base}/emergencies/admin/ambulances`, body);
  }

  // ── Patient ────────────────────────────────────────────────────────────────
  getAllPatients(): Observable<ApiResponse<Patient[]>> {
    return this.http.get<ApiResponse<Patient[]>>(`${this.base}/patients`);
  }
  getPatientById(id: number): Observable<ApiResponse<Patient>> {
    return this.http.get<ApiResponse<Patient>>(`${this.base}/patients/${id}`);
  }
  admitPatient(body: any): Observable<ApiResponse<Patient>> {
    return this.http.post<ApiResponse<Patient>>(`${this.base}/patients/admit`, body);
  }
  updatePatientStatus(id: number, status: string): Observable<ApiResponse<Patient>> {
    return this.http.patch<ApiResponse<Patient>>(`${this.base}/patients/${id}/status?status=${status}`, {});
  }
  getTreatmentsForPatient(id: number): Observable<ApiResponse<Treatment[]>> {
    return this.http.get<ApiResponse<Treatment[]>>(`${this.base}/patients/${id}/treatments`);
  }
  addTreatment(body: any): Observable<ApiResponse<Treatment>> {
    return this.http.post<ApiResponse<Treatment>>(`${this.base}/treatments`, body);
  }
  getAllTreatments(): Observable<ApiResponse<Treatment[]>> {
    return this.http.get<ApiResponse<Treatment[]>>(`${this.base}/treatments`);
  }

  // ── Facility ───────────────────────────────────────────────────────────────
  getAllFacilities(): Observable<ApiResponse<Facility[]>> {
    return this.http.get<ApiResponse<Facility[]>>(`${this.base}/facilities`);
  }
  createFacility(body: any): Observable<ApiResponse<Facility>> {
    return this.http.post<ApiResponse<Facility>>(`${this.base}/facilities`, body);
  }
  updateFacilityStatus(id: number, status: string): Observable<ApiResponse<Facility>> {
    return this.http.patch<ApiResponse<Facility>>(`${this.base}/facilities/${id}/status?status=${status}`, {});
  }

  // ── Compliance ─────────────────────────────────────────────────────────────
  getComplianceRecords(): Observable<ApiResponse<ComplianceRecord[]>> {
    return this.http.get<ApiResponse<ComplianceRecord[]>>(`${this.base}/compliance/records`);
  }
  createComplianceRecord(body: any): Observable<ApiResponse<ComplianceRecord>> {
    return this.http.post<ApiResponse<ComplianceRecord>>(`${this.base}/compliance/records`, body);
  }
  getAudits(): Observable<ApiResponse<Audit[]>> {
    return this.http.get<ApiResponse<Audit[]>>(`${this.base}/compliance/audits`);
  }
  createAudit(body: any): Observable<ApiResponse<Audit>> {
    return this.http.post<ApiResponse<Audit>>(`${this.base}/compliance/audits`, body);
  }
  completeAudit(id: number, status: string, findings: string): Observable<ApiResponse<Audit>> {
    return this.http.patch<ApiResponse<Audit>>(
      `${this.base}/compliance/audits/${id}/status?status=${status}&findings=${encodeURIComponent(findings)}`, {});
  }

  // ── Notifications ──────────────────────────────────────────────────────────
  getNotifications(userId: number): Observable<ApiResponse<Notification[]>> {
    return this.http.get<ApiResponse<Notification[]>>(`${this.base}/notifications/user/${userId}`);
  }
  getUnreadCount(userId: number): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.base}/notifications/user/${userId}/unread/count`);
  }
  markAsRead(id: number): Observable<ApiResponse<Notification>> {
    return this.http.put<ApiResponse<Notification>>(`${this.base}/notifications/${id}/read`, {});
  }
  markAllRead(userId: number): Observable<ApiResponse<number>> {
    return this.http.put<ApiResponse<number>>(`${this.base}/notifications/user/${userId}/read-all`, {});
  }

  // ── AI Bot ─────────────────────────────────────────────────────────────────
  sendBotMessage(message: string, userId: number, userEmail: string, jwtToken: string, location?: string): Observable<ApiResponse<BotResponse>> {
    return this.http.post<ApiResponse<BotResponse>>(`${this.base}/ai/bot`, {
      message, userId, userEmail, jwtToken, location
    });
  }
  getEmergencyGuidance(type: string, details?: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.base}/ai/emergency-guidance?type=${type}${details ? '&details='+encodeURIComponent(details) : ''}`);
  }
  aiTreatmentSummary(description: string, condition?: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.base}/ai/treatment-summary?description=${encodeURIComponent(description)}${condition?'&condition='+encodeURIComponent(condition):''}`, {});
  }
}
