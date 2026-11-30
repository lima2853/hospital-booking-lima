import { apiRequest } from './api';
import type {
  AccountStatus,
  ManagerDoctorItem,
  PatientDirectoryItem,
  User,
} from '../types/index';

export async function updateMyProfile(payload: {
  name?: string;
  phone?: string;
  dateOfBirth?: string | null;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  address?: string;
  bio?: string;
  qualifications?: string;
  yearsOfExperience?: number;
  availabilityStatus?: 'available' | 'unavailable';
}): Promise<User> {
  const response = await apiRequest<{ user: User }>('/users/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return response.data.user;
}

export async function fetchManagerPatients(filters?: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set('search', filters.search.trim());
  if (filters?.page) params.set('page', String(filters.page));
  if (filters?.limit) params.set('limit', String(filters.limit));

  const qs = params.toString();
  const response = await apiRequest<{ patients: PatientDirectoryItem[] }>(
    `/users/patients${qs ? `?${qs}` : ''}`,
    { method: 'GET' }
  );
  return {
    patients: response.data.patients,
    meta: response.meta,
  };
}

export async function fetchManagerDoctors(filters?: {
  search?: string;
  specialty?: string;
}): Promise<ManagerDoctorItem[]> {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set('search', filters.search.trim());
  if (filters?.specialty && filters.specialty !== 'all') params.set('specialty', filters.specialty);
  const qs = params.toString();
  const response = await apiRequest<{ doctors: ManagerDoctorItem[] }>(
    `/users/doctors${qs ? `?${qs}` : ''}`,
    { method: 'GET' }
  );
  return response.data.doctors;
}

export async function createDoctorByManager(payload: {
  name: string;
  email: string;
  password: string;
  specialty: string;
  qualifications: string;
  yearsOfExperience: number;
  consultationDurationMinutes: number;
  bio?: string;
}): Promise<ManagerDoctorItem> {
  const response = await apiRequest<{ doctor: ManagerDoctorItem }>('/users/doctors', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data.doctor;
}

export async function updateDoctorByManager(
  doctorId: string,
  payload: {
    name?: string;
    specialty?: string;
    qualifications?: string;
    yearsOfExperience?: number;
    consultationDurationMinutes?: number;
    bio?: string;
    availabilityStatus?: 'available' | 'unavailable';
    accountStatus?: AccountStatus;
  }
): Promise<ManagerDoctorItem> {
  const response = await apiRequest<{ doctor: ManagerDoctorItem }>(`/users/doctors/${doctorId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return response.data.doctor;
}
