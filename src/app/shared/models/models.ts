export interface LoginRequest { email: string; password: string; }
export interface AuthResponse {
  userId: number; name: string; email: string;
  role: 'CITIZEN'|'DOCTOR'|'NURSE'|'DISPATCHER'|'ADMIN'|'COMPLIANCE_OFFICER'|'CITY_HEALTH_OFFICER';
  token: string;
}
export interface UserProfile {
  userId: number; name: string; email: string; role: string;
  phone?: string; address?: string; dateOfBirth?: string;
  status?: string;
}
export interface ApiResponse<T> { success: boolean; message: string; data: T; }
export interface Emergency {
  emergencyId: number; citizenId: number; type: string;
  location: string; description: string;
  status: 'REPORTED'|'DISPATCHED'|'ADMITTED'|'CLOSED';
  dispatcherId?: number; ambulance?: Ambulance;
  createdAt: string; updatedAt: string;
}
export interface EmergencyRequest {
  type: string; location: string; description: string; citizenId?: number; 
}
export interface Ambulance { ambulanceId: number; vehicleNumber: string; model: string; status: string; }
export interface Patient {
  patientId: number; citizenId: number; facilityId: number;
  emergencyId?: number; admissionReason: string;
  status: 'ADMITTED'|'STABLE'|'CRITICAL'|'DISCHARGED'; createdAt: string;
}
export interface Treatment {
  treatmentId: number; patientId: number; doctorId: number;
  description: string; diagnosis: string;
  status: 'ONGOING'|'COMPLETED'|'CANCELLED'; createdAt: string;
}
export interface Facility {
  facilityId: number; name: string; type: string;
  address: string; phone: string; capacity: number;
  status: 'ACTIVE'|'INACTIVE'|'UNDER_MAINTENANCE';
}
export interface ComplianceRecord {
  complianceId: number; entityId: number; entityType: string;
  result: string; notes: string; createdAt: string;
}
export interface Audit {
  auditId: number; entityId: number; entityType: string;
  auditType: string; status: string; findings?: string;
  scheduledDate: string; createdAt: string;
}
export interface Notification {
  notificationId: number; userId: number; title: string;
  message: string; category: string; status: 'UNREAD'|'READ';
  channel: string; createdDate: string;
}
export interface BotMessage { role: 'user'|'bot'; text: string; timestamp: Date; }
export interface BotResponse {
  reply: string; intent: string; actionTaken: boolean;
  actionDetails?: any; processingTimeMs: number;
}
