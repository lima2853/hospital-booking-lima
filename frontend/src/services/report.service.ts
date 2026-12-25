import { API_BASE_URL, apiRequest } from './api';
import type {
  AppointmentReport,
  DoctorDashboardSummary,
  ManagerDashboardSummary,
  PatientDashboardSummary,
} from '../types/index';

export async function fetchDashboardSummary<
  T extends
    | PatientDashboardSummary
    | DoctorDashboardSummary
    | ManagerDashboardSummary =
    | PatientDashboardSummary
    | DoctorDashboardSummary
    | ManagerDashboardSummary,
>(): Promise<T> {
  const response = await apiRequest<T>('/reports/dashboard', { method: 'GET' });
  return response.data;
}

export async function fetchAppointmentsReport(filters?: {
  dateFrom?: string;
  dateTo?: string;
  doctorId?: string;
  status?: string;
}): Promise<AppointmentReport> {
  const params = new URLSearchParams();
  if (filters?.dateFrom) params.set('dateFrom', filters.dateFrom);
  if (filters?.dateTo) params.set('dateTo', filters.dateTo);
  if (filters?.doctorId && filters.doctorId !== 'all') params.set('doctorId', filters.doctorId);
  if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
  const qs = params.toString();

  const response = await apiRequest<AppointmentReport>(
    `/reports/appointments${qs ? `?${qs}` : ''}`,
    { method: 'GET' }
  );
  return response.data;
}

export async function downloadAppointmentsCsv(filters?: {
  dateFrom?: string;
  dateTo?: string;
  doctorId?: string;
  status?: string;
}): Promise<void> {
  const params = new URLSearchParams();
  if (filters?.dateFrom) params.set('dateFrom', filters.dateFrom);
  if (filters?.dateTo) params.set('dateTo', filters.dateTo);
  if (filters?.doctorId && filters.doctorId !== 'all') params.set('doctorId', filters.doctorId);
  if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
  const qs = params.toString();

  const response = await fetch(`${API_BASE_URL}/reports/appointments/export${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to export appointments CSV');
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `teranga-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
