import { apiRequest } from './api';
import type { HealthStatus } from '../types/index';

export async function fetchHealthStatus(): Promise<HealthStatus> {
  const response = await apiRequest<HealthStatus>('/health', { method: 'GET' });
  return response.data;
}
