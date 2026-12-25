import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Search } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DataTable, type TableColumn } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { AppointmentDetailModal } from '../../components/appointments/AppointmentDetailModal';
import {
  approveAppointment,
  cancelAppointment,
  completeAppointment,
  fetchAppointments,
  noShowAppointment,
  rejectAppointment,
} from '../../services/appointment.service';
import { fetchManagerDoctors } from '../../services/user.service';
import { useDataSource } from '../../context/DataSourceContext';
import { useToast } from '../../context/ToastContext';
import { filterMockAppointments } from '../../data/mockDashboardData';
import { ApiClientError } from '../../services/api';
import type { Appointment, AppointmentStatus } from '../../types/index';

const STATUS_OPTIONS = ['all', 'Pending', 'Approved', 'Completed', 'Cancelled', 'Rejected', 'No-show'];

export function ManagerAppointmentsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [doctorFilter, setDoctorFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');

  const [detailTarget, setDetailTarget] = useState<Appointment | null>(null);
  const [reasonModal, setReasonModal] = useState<{
    mode: 'reject' | 'cancel';
    appointment: Appointment;
  } | null>(null);
  const [noteText, setNoteText] = useState('');

  const queryClient = useQueryClient();
  const { isMock, mockDoctors, mockAppointments, updateMockAppointmentStatus } = useDataSource();
  const { showToast } = useToast();

  const { data: liveDoctors = [] } = useQuery({
    queryKey: ['manager-doctors', 'filter'],
    queryFn: () => fetchManagerDoctors(),
    enabled: !isMock,
  });

  const doctors = isMock ? mockDoctors : liveDoctors;

  const {
    data,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['appointments', 'manager', statusFilter, doctorFilter, dateFrom, dateTo, search],
    queryFn: () =>
      fetchAppointments({
        status: statusFilter,
        doctorId: doctorFilter,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        search,
        limit: 50,
      }),
    enabled: !isMock,
  });

  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  const runMockStatus = (id: string, nextStatus: AppointmentStatus, label: string, note?: string) => {
    const updated = updateMockAppointmentStatus(id, nextStatus, 'manager', note);
    setReasonModal(null);
    setNoteText('');
    if (updated) {
      setDetailTarget((prev) => (prev?._id === updated._id ? updated : prev));
      showToast({
        variant: 'success',
        title: `${label} (Mock)`,
        description: `${updated.bookingReference} updated in preview mode.`,
      });
    }
  };

  const handleSuccess = (updated: Appointment, title: string) => {
    setReasonModal(null);
    setNoteText('');
    setDetailTarget((prev) => (prev?._id === updated._id ? updated : prev));
    void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    void queryClient.invalidateQueries({ queryKey: ['reports'] });
    showToast({ variant: 'success', title, description: updated.bookingReference });
  };

  const handleError = (err: unknown) => {
    showToast({
      variant: 'error',
      title: 'Update failed',
      description: err instanceof ApiClientError ? err.message : 'Unable to update booking.',
    });
  };

  const approveMut = useMutation({
    mutationFn: (id: string) => approveAppointment(id),
    onSuccess: (u) => handleSuccess(u, 'Approved'),
    onError: handleError,
  });

  const completeMut = useMutation({
    mutationFn: (id: string) => completeAppointment(id),
    onSuccess: (u) => handleSuccess(u, 'Completed'),
    onError: handleError,
  });

  const noShowMut = useMutation({
    mutationFn: (id: string) => noShowAppointment(id),
    onSuccess: (u) => handleSuccess(u, 'Marked No-show'),
    onError: handleError,
  });

  const rejectMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      rejectAppointment(id, reason),
    onSuccess: (u) => handleSuccess(u, 'Rejected'),
    onError: handleError,
  });

  const cancelMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      cancelAppointment(id, reason),
    onSuccess: (u) => handleSuccess(u, 'Cancelled'),
    onError: handleError,
  });

  const appointments = isMock
    ? filterMockAppointments(mockAppointments, {
        status: statusFilter,
        doctorId: doctorFilter,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        search,
      })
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
      key: 'patient',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.patient?.name || 'Patient'}</p>
          <p className="text-xs text-slate-500">{row.patient?.email}</p>
        </div>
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
      header: 'Slot',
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
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Button variant="outline" size="sm" onClick={() => setDetailTarget(row)}>
            Details
          </Button>
          {row.status === 'Pending' ? (
            <>
              <Button
                size="sm"
                onClick={() =>
                  isMock
                    ? runMockStatus(row._id, 'Approved', 'Approved')
                    : approveMut.mutate(row._id)
                }
                isLoading={approveMut.isPending && approveMut.variables === row._id}
              >
                Approve
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setReasonModal({ mode: 'reject', appointment: row })}
              >
                Reject
              </Button>
            </>
          ) : null}
          {row.status === 'Approved' ? (
            <>
              <Button
                size="sm"
                onClick={() =>
                  isMock
                    ? runMockStatus(row._id, 'Completed', 'Completed')
                    : completeMut.mutate(row._id)
                }
                isLoading={completeMut.isPending && completeMut.variables === row._id}
              >
                Complete
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  isMock
                    ? runMockStatus(row._id, 'No-show', 'Marked No-show')
                    : noShowMut.mutate(row._id)
                }
                isLoading={noShowMut.isPending && noShowMut.variables === row._id}
              >
                No-show
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setReasonModal({ mode: 'cancel', appointment: row })}
              >
                Cancel
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <AppShellLayout
      title="All Clinic Appointments"
      breadcrumb="Clinic Administration / Appointments"
    >
      <div className="space-y-5">
        <Card>
          <div className="grid gap-3 md:grid-cols-5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Reference MED-..."
                aria-label="Search booking reference"
                className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900"
              />
            </div>

            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              aria-label="Filter by physician"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
            >
              <option value="all">All physicians</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st === 'all' ? 'All statuses' : st}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="From date"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums"
            />

            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="To date"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums"
            />
          </div>
        </Card>

        {isLoading ? (
          <Card>
            <SkeletonRows rows={6} />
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
                description="Try clearing filters to inspect all clinic appointments."
              />
            }
          />
        )}
      </div>

      <AppointmentDetailModal
        appointment={detailTarget}
        onClose={() => setDetailTarget(null)}
      />

      <Modal
        isOpen={Boolean(reasonModal)}
        onClose={() => {
          setReasonModal(null);
          setNoteText('');
        }}
        title={
          reasonModal?.mode === 'reject'
            ? `Reject ${reasonModal.appointment.bookingReference}`
            : reasonModal
              ? `Cancel ${reasonModal.appointment.bookingReference}`
              : 'Confirm Action'
        }
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setReasonModal(null);
                setNoteText('');
              }}
            >
              Close
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={rejectMut.isPending || cancelMut.isPending}
              onClick={() => {
                if (!reasonModal) return;
                if (isMock) {
                  runMockStatus(
                    reasonModal.appointment._id,
                    reasonModal.mode === 'reject' ? 'Rejected' : 'Cancelled',
                    reasonModal.mode === 'reject' ? 'Rejected' : 'Cancelled',
                    noteText.trim()
                  );
                  return;
                }
                if (reasonModal.mode === 'reject') {
                  rejectMut.mutate({ id: reasonModal.appointment._id, reason: noteText.trim() });
                } else {
                  cancelMut.mutate({ id: reasonModal.appointment._id, reason: noteText.trim() });
                }
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <textarea
          rows={3}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Optional administrative note..."
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        />
      </Modal>
    </AppShellLayout>
  );
}
