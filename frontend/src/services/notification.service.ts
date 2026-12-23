import { apiRequest } from './api';
import type { NotificationItem } from '../types/index';

export async function fetchNotifications(options?: {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}) {
  const params = new URLSearchParams();
  if (options?.page) params.set('page', String(options.page));
  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.unreadOnly) params.set('unreadOnly', 'true');

  const qs = params.toString();
  const response = await apiRequest<{
    notifications: NotificationItem[];
    unreadCount: number;
  }>(`/notifications${qs ? `?${qs}` : ''}`, { method: 'GET' });

  return {
    notifications: response.data.notifications,
    unreadCount: response.data.unreadCount,
    meta: response.meta,
  };
}

export async function markNotificationRead(id: string): Promise<NotificationItem> {
  const response = await apiRequest<{ notification: NotificationItem }>(
    `/notifications/${id}/read`,
    { method: 'PATCH' }
  );
  return response.data.notification;
}

export async function markAllNotificationsRead(): Promise<{ updatedCount: number }> {
  const response = await apiRequest<{ updatedCount: number }>('/notifications/read-all', {
    method: 'PATCH',
  });
  return response.data;
}
