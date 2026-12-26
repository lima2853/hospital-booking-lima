export type UserRole = 'patient' | 'doctor' | 'manager';

export type AccountStatus = 'active' | 'inactive';

export type AppointmentStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled'
  | 'Completed'
  | 'No-show';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiFieldError {
  field?: string;
  message: string;
}

export interface UserProfileSummary {
  _id?: string;
  phone?: string;
  dateOfBirth?: string | null;
  gender?: string;
  address?: string;
  specialty?: string;
  qualifications?: string;
  yearsOfExperience?: number;
  bio?: string;
  consultationDurationMinutes?: number;
  availabilityStatus?: 'available' | 'unavailable';
  avatarUrl?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  lastLoginAt?: string | null;
  createdAt?: string;
  profile?: UserProfileSummary | null;
}

export interface HealthStatus {
  service: string;
  apiVersion: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: {
    connected: boolean;
    readyState: number;
    mode: 'external' | 'memory' | 'disconnected';
  };
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  dateOfBirth?: string | null;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  address?: string;
}

export interface RegisterStaffPayload {
  name: string;
  email: string;
  password: string;
  role: 'doctor' | 'manager';
  specialty?: string;
  qualifications?: string;
  yearsOfExperience?: number;
  staffCode?: string;
}

export interface AuthConfig {
  staffCodeRequired: boolean;
  staffSelfRegistrationEnabled: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  expectedRole?: UserRole;
}

export interface ScheduleBreakPeriod {
  startTime: string;
  endTime: string;
}

export interface DoctorScheduleDay {
  _id?: string;
  doctor?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakPeriods: ScheduleBreakPeriod[];
  appointmentDurationMinutes: number;
  maxAppointmentsPerDay?: number | null;
  isActive: boolean;
}

export interface DoctorSummary {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  qualifications: string;
  yearsOfExperience: number;
  bio: string;
  consultationDurationMinutes: number;
  availabilityStatus: 'available' | 'unavailable';
  avatarUrl?: string;
  workingDays: number[];
}

export interface DoctorDetail {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  qualifications: string;
  yearsOfExperience: number;
  bio: string;
  consultationDurationMinutes: number;
  availabilityStatus: 'available' | 'unavailable';
  accountStatus: AccountStatus;
  avatarUrl?: string;
  schedules: DoctorScheduleDay[];
}

export interface AvailableSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface AvailableSlotsResult {
  doctorId: string;
  date: string;
  dayOfWeek: number;
  slots: AvailableSlot[];
  reason?: string;
}

export interface AppointmentStatusHistoryItem {
  status: AppointmentStatus;
  changedBy: string;
  changedByRole: UserRole;
  note: string;
  changedAt: string;
}

export interface AppointmentCancellationInfo {
  cancelledBy?: string;
  cancelledByRole?: UserRole;
  reason?: string;
  cancelledAt?: string;
}

export interface Appointment {
  _id: string;
  bookingReference: string;
  patient: {
    _id: string;
    name: string;
    email: string;
  };
  doctor: {
    _id: string;
    specialty: string;
    qualifications?: string;
    consultationDurationMinutes?: number;
    user: {
      _id: string;
      name: string;
      email?: string;
    };
  };
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  reason: string;
  rejectionReason?: string;
  cancellationInfo?: AppointmentCancellationInfo;
  statusHistory: AppointmentStatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  _id: string;
  recipient: string;
  type:
    | 'appointment_requested'
    | 'appointment_approved'
    | 'appointment_rejected'
    | 'appointment_cancelled'
    | 'appointment_completed'
    | 'appointment_no_show'
    | 'appointment_reminder'
    | 'schedule_updated';
  title: string;
  message: string;
  isRead: boolean;
  readAt?: string | null;
  relatedAppointment?: string | null;
  createdAt: string;
}

export interface PatientDirectoryItem {
  id: string;
  name: string;
  email: string;
  accountStatus: AccountStatus;
  createdAt: string;
  phone: string;
  gender: string;
  appointmentCount: number;
}

export interface ManagerDoctorItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  specialty: string;
  qualifications: string;
  yearsOfExperience: number;
  bio: string;
  consultationDurationMinutes: number;
  availabilityStatus: 'available' | 'unavailable';
  accountStatus: AccountStatus;
  avatarUrl?: string;
  schedules: DoctorScheduleDay[];
}

export interface PatientDashboardSummary {
  role: 'patient';
  today: string;
  unreadNotifications: number;
  metrics: {
    totalAppointments: number;
    upcomingCount: number;
    pendingCount: number;
    approvedCount: number;
    completedCount: number;
    cancelledCount: number;
  };
  statusCounts: Record<AppointmentStatus, number>;
  upcomingAppointments: Appointment[];
  recentAppointments: Appointment[];
}

export interface DoctorDashboardSummary {
  role: 'doctor';
  today: string;
  unreadNotifications: number;
  doctorProfileId?: string;
  metrics: {
    totalAppointments: number;
    todayCount: number;
    pendingCount: number;
    approvedCount: number;
    completedCount: number;
    noShowCount: number;
  };
  statusCounts: Record<AppointmentStatus, number>;
  todaysAppointments: Appointment[];
  pendingRequests: Appointment[];
  upcomingAppointments: Appointment[];
}

export interface ManagerDashboardSummary {
  role: 'manager';
  today: string;
  unreadNotifications: number;
  metrics: {
    totalPatients: number;
    totalDoctors: number;
    activeDoctors: number;
    totalAppointments: number;
    todaysAppointments: number;
    pendingCount: number;
    approvedCount: number;
    completedCount: number;
    cancelledCount: number;
    rejectedCount: number;
    noShowCount: number;
  };
  statusCounts: Record<AppointmentStatus, number>;
  dailyTrend: Array<{
    date: string;
    total: number;
    completed: number;
    cancelled: number;
  }>;
  doctorActivity: Array<{
    doctorId: string;
    name: string;
    specialty: string;
    total: number;
    pending: number;
    approved: number;
    completed: number;
    cancelled: number;
    noShow: number;
  }>;
  recentAppointments: Appointment[];
}

export interface AppointmentReport {
  summary: {
    total: number;
    Pending: number;
    Approved: number;
    Rejected: number;
    Cancelled: number;
    Completed: number;
    'No-show': number;
  };
  dailyTotals: Array<{ date: string; count: number }>;
  monthlyTotals: Array<{ month: string; count: number }>;
  byDoctor: Array<{
    doctorId: string;
    doctorName: string;
    specialty: string;
    total: number;
    completed: number;
    cancelled: number;
    rejected: number;
    noShow: number;
  }>;
  appointments: Appointment[];
}
