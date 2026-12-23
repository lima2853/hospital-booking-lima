import { apiRequest } from './api';
import type { AvailableSlotsResult, DoctorDetail, DoctorSummary } from '../types/index';

export async function fetchDoctors(filters?: {
  search?: string;
  specialty?: string;
  availabilityStatus?: string;
}): Promise<DoctorSummary[]> {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set('search', filters.search.trim());
  if (filters?.specialty && filters.specialty !== 'all') params.set('specialty', filters.specialty);
  if (filters?.availabilityStatus && filters.availabilityStatus !== 'all') {
    params.set('availabilityStatus', filters.availabilityStatus);
  }
  const qs = params.toString();
  const response = await apiRequest<{ doctors: DoctorSummary[] }>(
    `/doctors${qs ? `?${qs}` : ''}`,
    { method: 'GET' }
  );
  return response.data.doctors;
}

export async function fetchSpecialties(): Promise<string[]> {
  const response = await apiRequest<{ specialties: string[] }>('/doctors/specialties', {
    method: 'GET',
  });
  return response.data.specialties;
}

export async function fetchDoctorById(doctorId: string): Promise<DoctorDetail> {
  const response = await apiRequest<{ doctor: DoctorDetail }>(`/doctors/${doctorId}`, {
    method: 'GET',
  });
  return response.data.doctor;
}

export async function fetchAvailableSlots(
  doctorId: string,
  date: string
): Promise<AvailableSlotsResult> {
  const params = new URLSearchParams({ date });
  const response = await apiRequest<AvailableSlotsResult>(
    `/doctors/${doctorId}/available-slots?${params.toString()}`,
    { method: 'GET' }
  );
  return response.data;
}
