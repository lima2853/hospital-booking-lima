import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CalendarPlus, Search } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DataTable, type TableColumn } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { AppointmentDetailModal } from '../../components/appointments/AppointmentDetailModal';
import { cancelAppointment, fetchAppointments } from '../../services/appointment.service';
import { useDataSource } from '../../context/DataSourceContext';
import { useToast } from '../../context/ToastContext';
import { filterMockAppointments } from '../../data/mockDashboardData';
import { ApiClientError } from '../../services/api';
import type { Appointment } from '../../types/index';

const STATUS_TABS = ['all', 'Pending', 'Approved', 'Completed', 'Cancelled', 'Rejected', 'No-show'];

export function PatientAppointmentsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [detailTarget, setDetailTarget] = useState<Appointment | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const queryClient = useQueryClient();
  const { isMock, mockAppointments, mockPatients, updateMockAppointmentStatus } = useDataSource();
  const { showToast } = useToast();

  const {
    data,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['appointments', 'patient', statusFilter, search],
    queryFn: () =>
      fetchAppointments({
        status: statusFilter,
        search,
        limit: 30,
      }),
    enabled: !isMock,
  });

  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      cancelAppointment(id, reason),
    onSuccess: (updated) => {
      setCancelTarget(null);
      setCancelReason('');
      setDetailTarget((prev) => (prev?._id === updated._id ? updated : prev));
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      showToast({
        variant: 'info',
        title: `Cancelled ${updated.bookingReference}`,
        description: 'Your appointment slot has been released.',
      });
    },
    onError: (err) => {
      showToast({
        variant: 'error',
        title: 'Cancellation failed',
        description:
          err instanceof ApiClientError
            ? err.message
            : 'Unable to cancel this appointment.',
      });
    },
  });

  const appointments = isMock
    ? filterMockAppointments(
        mockAppointments.filter((a) => a.patient._id === mockPatients[0]?.id),
        {
          status: statusFilter,
          search,
        }
      )
    : data?.appointments || [];

  const columns: TableColumn<Appointment>[] = [
    {
      key: 'ref',
      header: 'Reference',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
          {row.bookingReference}
        </span>
      ),
    },
    {
      key: 'doctor',
      header: 'Physician',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.doctor?.user?.name || 'Physician'}</p>
          <p className="text-xs text-slate-500">{row.doctor?.specialty}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900 tabular-nums">{row.appointmentDate}</p>
          <p className="text-xs text-slate-500 tabular-nums">
            {row.startTime} – {row.endTime}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => {
        const canCancel = row.status === 'Pending' || row.status === 'Approved';
        return (
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setDetailTarget(row)}>
              Details
            </Button>
            {canCancel ? (
              <Button variant="danger" size="sm" onClick={() => setCancelTarget(row)}>
                Cancel
              </Button>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <AppShellLayout
      title="My Appointments"
      breadcrumb="Patient Portal / My Appointments"
      actions={
        <Link to="/patient/book">
          <Button size="sm">
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>New Booking</span>
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        <Card>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === status
                      ? 'bg-sky-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference MED-..."
                aria-label="Search booking reference"
                className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>
        </Card>

        {isLoading ? (
          <Card>
            <SkeletonRows rows={5} />
          </Card>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <DataTable
            columns={columns}
            data={appointments}
            keyExtractor={(row) => row._id}
            emptyState={
              <EmptyState
                icon={Calendar}
                title="No appointments found"
                description="No appointments match the selected filter. Book a consultation slot to get started."
              />
            }
          />
        )}
      </div>

      <AppointmentDetailModal
        appointment={detailTarget}
        onClose={() => setDetailTarget(null)}
        footerActions={
          detailTarget &&
          (detailTarget.status === 'Pending' || detailTarget.status === 'Approved') ? (
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setCancelTarget(detailTarget);
                setDetailTarget(null);
              }}
            >
              Cancel Appointment
            </Button>
          ) : undefined
        }
      />

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => {
          setCancelTarget(null);
          setCancelReason('');
        }}
        title={
          cancelTarget
            ? `Cancel ${cancelTarget.bookingReference}`
            : 'Cancel Appointment'
        }
        description="This releases the reserved consultation slot immediately."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCancelTarget(null);
                setCancelReason('');
              }}
            >
              Keep Booking
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={cancelMutation.isPending}
              onClick={() => {
                if (!cancelTarget) return;
                if (isMock) {
                  const updated = updateMockAppointmentStatus(
                    cancelTarget._id,
                    'Cancelled',
                    'patient',
                    cancelReason.trim() || 'Cancelled by patient'
                  );
                  setCancelTarget(null);
                  setCancelReason('');
                  if (updated) {
                    setDetailTarget((prev) => (prev?._id === updated._id ? updated : prev));
                    showToast({
                      variant: 'info',
                      title: `Cancelled ${updated.bookingReference} (Mock)`,
                      description: 'Updated in sample preview data only.',
                    });
                  }
                  return;
                }
                cancelMutation.mutate({
                  id: cancelTarget._id,
                  reason: cancelReason.trim(),
                });
              }}
            >
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {cancelTarget?.status === 'Approved' ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Note: Approved appointments cannot be cancelled online within 12 hours of the
              scheduled start time.
            </p>
          ) : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">
              Reason for cancellation (optional)
            </label>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Schedule conflict, symptoms resolved, etc."
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </div>
      </Modal>
    </AppShellLayout>
  );
}
