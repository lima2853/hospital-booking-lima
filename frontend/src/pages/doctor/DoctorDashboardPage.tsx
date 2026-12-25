import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle2, Clock, UserCheck } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchDashboardSummary } from '../../services/report.service';
import { approveAppointment, rejectAppointment } from '../../services/appointment.service';
import { useDataSource } from '../../context/DataSourceContext';
import { useToast } from '../../context/ToastContext';
import { buildMockDoctorDashboard } from '../../data/mockDashboardData';
import { ApiClientError } from '../../services/api';
import type { Appointment, DoctorDashboardSummary } from '../../types/index';

export function DoctorDashboardPage() {
  const queryClient = useQueryClient();
  const { isMock, mockAppointments, mockNotifications, updateMockAppointmentStatus } = useDataSource();
  const { showToast } = useToast();
  const [rejectTarget, setRejectTarget] = useState<Appointment | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const {
    data: liveData,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['dashboard', 'doctor'],
    queryFn: () => fetchDashboardSummary<DoctorDashboardSummary>(),
    enabled: !isMock,
  });

  const data = isMock
    ? buildMockDoctorDashboard(
        mockAppointments,
        mockNotifications.filter((n) => !n.isRead).length
      )
    : liveData;
  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    void queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveAppointment(id),
    onSuccess: (updated) => {
      invalidateAll();
      showToast({
        variant: 'success',
        title: `Approved ${updated.bookingReference}`,
        description: 'Patient has been notified of confirmation.',
      });
    },
    onError: (err) => {
      showToast({
        variant: 'error',
        title: 'Action failed',
        description: err instanceof ApiClientError ? err.message : 'Unable to approve booking.',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      rejectAppointment(id, reason),
    onSuccess: (updated) => {
      setRejectTarget(null);
      setRejectReason('');
      invalidateAll();
      showToast({
        variant: 'info',
        title: `Declined ${updated.bookingReference}`,
        description: 'The appointment slot has been released.',
      });
    },
    onError: (err) => {
      showToast({
        variant: 'error',
        title: 'Action failed',
        description: err instanceof ApiClientError ? err.message : 'Unable to decline booking.',
      });
    },
  });

  return (
    <AppShellLayout
      title="Physician Overview"
      breadcrumb="Physician Portal / Overview"
      actions={
        <Link to="/doctor/verify">
          <Button variant="outline" size="sm">
            Verify Booking Ref
          </Button>
        </Link>
      }
    >
      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <Card key={n}>
                <SkeletonRows rows={2} />
              </Card>
            ))}
          </div>
          <Card>
            <SkeletonRows rows={4} />
          </Card>
        </div>
      ) : isError || !data ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Today’s Clinic List</p>
                <Calendar className="h-4 w-4 text-sky-700" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.todayCount}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Pending Approval</p>
                <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.pendingCount}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Approved Queue</p>
                <UserCheck className="h-4 w-4 text-sky-700" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.approvedCount}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Completed Visits</p>
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.completedCount}
              </p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card
              title="Pending Approval Queue"
              headerAction={
                <Link
                  to="/doctor/appointments"
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  All appointments
                </Link>
              }
            >
              {data.pendingRequests.length === 0 ? (
                <EmptyState
                  title="No pending requests"
                  description="All incoming requests have been reviewed."
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.pendingRequests.map((appt) => (
                    <div key={appt._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-sky-800 tabular-nums">
                              {appt.bookingReference}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-sm font-semibold text-slate-950">
                              {appt.patient?.name}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {appt.appointmentDate} · {appt.startTime} – {appt.endTime}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              if (isMock) {
                                const updated = updateMockAppointmentStatus(
                                  appt._id,
                                  'Approved',
                                  'doctor',
                                  'Appointment approved'
                                );
                                if (updated) {
                                  showToast({
                                    variant: 'success',
                                    title: `Approved ${updated.bookingReference} (Mock)`,
                                    description: 'Updated in sample preview data only.',
                                  });
                                }
                                return;
                              }
                              approveMutation.mutate(appt._id);
                            }}
                            isLoading={
                              approveMutation.isPending && approveMutation.variables === appt._id
                            }
                          >
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setRejectTarget(appt)}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                      {appt.reason ? (
                        <p className="text-xs text-slate-600">{appt.reason}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card
              title="Today’s Schedule"
              headerAction={
                <Link
                  to="/doctor/schedule"
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  Edit hours
                </Link>
              }
            >
              {data.todaysAppointments.length === 0 ? (
                <EmptyState
                  title="No appointments today"
                  description="Check your upcoming queue or weekly schedule."
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.todaysAppointments.map((appt) => (
                    <div
                      key={appt._id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-950 truncate">
                          {appt.patient?.name}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {appt.startTime} – {appt.endTime} ·{' '}
                          <span className="font-mono">{appt.bookingReference}</span>
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => {
          setRejectTarget(null);
          setRejectReason('');
        }}
        title={
          rejectTarget ? `Decline ${rejectTarget.bookingReference}` : 'Decline Appointment'
        }
        description="Provide an optional reason for the patient before releasing the slot."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setRejectTarget(null);
                setRejectReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={rejectMutation.isPending}
              onClick={() => {
                if (!rejectTarget) return;
                if (isMock) {
                  const updated = updateMockAppointmentStatus(
                    rejectTarget._id,
                    'Rejected',
                    'doctor',
                    rejectReason.trim() || 'Declined by physician'
                  );
                  setRejectTarget(null);
                  setRejectReason('');
                  if (updated) {
                    showToast({
                      variant: 'info',
                      title: `Declined ${updated.bookingReference} (Mock)`,
                      description: 'Updated in sample preview data only.',
                    });
                  }
                  return;
                }
                rejectMutation.mutate({
                  id: rejectTarget._id,
                  reason: rejectReason.trim(),
                });
              }}
            >
              Confirm Rejection
            </Button>
          </>
        }
      >
        <textarea
          rows={3}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Optional note (e.g., specialist unavailable, suggest rebooking)"
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
        />
      </Modal>
    </AppShellLayout>
  );
}
