import { apiRequest } from './api';
import type { DoctorScheduleDay } from '../types/index';

export async function fetchMySchedule(): Promise<{
  doctorId: string;
  schedules: DoctorScheduleDay[];
}> {
  const response = await apiRequest<{
    doctorId: string;
    schedules: DoctorScheduleDay[];
  }>('/schedules/me', { method: 'GET' });
  return response.data;
}

export async function fetchScheduleForDoctor(doctorId: string): Promise<DoctorScheduleDay[]> {
  const response = await apiRequest<{ schedules: DoctorScheduleDay[] }>(
    `/schedules/doctor/${doctorId}`,
    { method: 'GET' }
  );
  return response.data.schedules;
}

export async function updateDoctorSchedule(
  doctorId: string,
  schedules: Array<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    breakPeriods: Array<{ startTime: string; endTime: string }>;
    appointmentDurationMinutes: number;
    maxAppointmentsPerDay?: number | null;
    isActive: boolean;
  }>
): Promise<DoctorScheduleDay[]> {
  const response = await apiRequest<{ schedules: DoctorScheduleDay[] }>(
    `/schedules/doctor/${doctorId}`,
    {
      method: 'PUT',
      body: JSON.stringify({ schedules }),
    }
  );
  return response.data.schedules;
}
