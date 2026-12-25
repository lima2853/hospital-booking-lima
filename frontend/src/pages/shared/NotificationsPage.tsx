import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notification.service';
import { useDataSource } from '../../context/DataSourceContext';
import { useToast } from '../../context/ToastContext';

export function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const queryClient = useQueryClient();
  const {
    isMock,
    mockNotifications,
    markMockNotificationRead,
    markAllMockNotificationsRead,
  } = useDataSource();
  const { showToast } = useToast();

  const {
    data,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: () => fetchNotifications({ limit: 50, unreadOnly: filter === 'unread' }),
    enabled: !isMock,
  });

  const markOneMutation = useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      showToast({
        variant: 'success',
        title: 'Notifications cleared',
        description: 'All notifications have been marked as read.',
      });
    },
  });

  const notifications = isMock
    ? filter === 'unread'
      ? mockNotifications.filter((n) => !n.isRead)
      : mockNotifications
    : data?.notifications || [];
  const unreadCount = isMock
    ? mockNotifications.filter((n) => !n.isRead).length
    : data?.unreadCount || 0;
  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  return (
    <AppShellLayout
      title="Notifications"
      breadcrumb="Account / Alerts & Activity"
      actions={
        unreadCount > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (isMock) {
                markAllMockNotificationsRead();
                showToast({
                  variant: 'success',
                  title: 'Notifications cleared (Mock)',
                  description: 'All sample alerts marked as read.',
                });
                return;
              }
              markAllMutation.mutate();
            }}
            isLoading={markAllMutation.isPending}
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            <span>Mark all read</span>
          </Button>
        ) : null
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === 'all'
                  ? 'bg-sky-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Notifications
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                filter === 'unread'
                  ? 'bg-sky-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
          </p>
        </div>

        {isLoading ? (
          <Card>
            <SkeletonRows rows={5} />
          </Card>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description={
              filter === 'unread'
                ? 'You are all caught up on appointment and schedule updates.'
                : 'Appointment confirmations, status changes, and schedule alerts will appear here.'
            }
          />
        ) : (
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {notifications.map((item) => (
              <div
                key={item._id}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between ${
                  item.isRead ? 'bg-white' : 'bg-sky-50/40'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-950">{item.title}</p>
                    {!item.isRead ? (
                      <span className="text-xs font-semibold text-sky-700">New</span>
                    ) : null}
                  </div>
                  <p className="text-sm text-slate-600">{item.message}</p>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                {!item.isRead ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      isMock
                        ? markMockNotificationRead(item._id)
                        : markOneMutation.mutate(item._id)
                    }
                    isLoading={
                      markOneMutation.isPending && markOneMutation.variables === item._id
                    }
                  >
                    Mark read
                  </Button>
                ) : (
                  <span className="text-xs text-slate-400 shrink-0">Read</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShellLayout>
  );
}
