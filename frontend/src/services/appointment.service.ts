import { apiRequest } from './api';
import type { Appointment } from '../types/index';

export async function createAppointment(payload: {
  doctorId: string;
  appointmentDate: string;
  startTime: string;
  reason?: string;
}): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>('/appointments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data.appointment;
}

export async function fetchAppointments(filters?: {
  status?: string;
  doctorId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters?.doctorId && filters.doctorId !== 'all') params.set('doctorId', filters.doctorId);
  if (filters?.dateFrom) params.set('dateFrom', filters.dateFrom);
  if (filters?.dateTo) params.set('dateTo', filters.dateTo);
  if (filters?.search?.trim()) params.set('search', filters.search.trim());
  if (filters?.page) params.set('page', String(filters.page));
  if (filters?.limit) params.set('limit', String(filters.limit));

  const qs = params.toString();
  const response = await apiRequest<{ appointments: Appointment[] }>(
    `/appointments${qs ? `?${qs}` : ''}`,
    { method: 'GET' }
  );
  return {
    appointments: response.data.appointments,
    meta: response.meta,
  };
}

export async function fetchAppointmentById(id: string): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>(`/appointments/${id}`, {
    method: 'GET',
  });
  return response.data.appointment;
}

export async function verifyBookingReference(bookingReference: string): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>(
    `/appointments/verify/${encodeURIComponent(bookingReference.trim().toUpperCase())}`,
    { method: 'GET' }
  );
  return response.data.appointment;
}

export async function approveAppointment(id: string, note?: string): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>(`/appointments/${id}/approve`, {
    method: 'PATCH',
    body: JSON.stringify(note ? { note } : {}),
  });
  return response.data.appointment;
}

export async function rejectAppointment(
  id: string,
  rejectionReason?: string
): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>(`/appointments/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify(rejectionReason ? { rejectionReason } : {}),
  });
  return response.data.appointment;
}

export async function cancelAppointment(id: string, reason?: string): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>(`/appointments/${id}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify(reason ? { reason } : {}),
  });
  return response.data.appointment;
}

export async function completeAppointment(id: string): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>(`/appointments/${id}/complete`, {
    method: 'PATCH',
  });
  return response.data.appointment;
}

export async function noShowAppointment(id: string): Promise<Appointment> {
  const response = await apiRequest<{ appointment: Appointment }>(`/appointments/${id}/no-show`, {
    method: 'PATCH',
  });
  return response.data.appointment;
}
