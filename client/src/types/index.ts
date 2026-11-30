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
  consultationDurationMinutes?: number;
  availabilityStatus?: 'available' | 'unavailable';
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

export interface LoginPayload {
  email: string;
  password: string;
}
