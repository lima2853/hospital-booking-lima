import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Calendar, CheckCircle2, Stethoscope, Users } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchDashboardSummary } from '../../services/report.service';
import { useDataSource } from '../../context/DataSourceContext';
import { buildMockManagerDashboard } from '../../data/mockDashboardData';
import type { AppointmentStatus, ManagerDashboardSummary } from '../../types/index';

const STATUS_BAR_STYLES: Record<AppointmentStatus, string> = {
  Pending: 'bg-amber-500',
  Approved: 'bg-sky-600',
  Completed: 'bg-emerald-600',
  Cancelled: 'bg-slate-400',
  Rejected: 'bg-red-500',
  'No-show': 'bg-rose-500',
};

export function ManagerDashboardPage() {
  const { isMock, mockAppointments, mockDoctors, mockPatients, mockNotifications } = useDataSource();
  const {
    data: liveData,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['dashboard', 'manager'],
    queryFn: () => fetchDashboardSummary<ManagerDashboardSummary>(),
    enabled: !isMock,
  });

  const data = isMock
    ? buildMockManagerDashboard(
        mockAppointments,
        mockDoctors,
        mockPatients,
        mockNotifications.filter((n) => !n.isRead).length
      )
    : liveData;
  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  return (
    <AppShellLayout
      title="Clinic Overview"
      breadcrumb="Clinic Administration / Overview"
      actions={
        <Link to="/manager/reports">
          <Button variant="outline" size="sm">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Operational Reports</span>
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
                <p className="text-xs font-medium text-slate-500">Total Appointments</p>
                <Calendar className="h-4 w-4 text-sky-700" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.totalAppointments}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {data.metrics.todaysAppointments} scheduled today · {data.metrics.pendingCount} pending
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Completed Consultations</p>
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.completedCount}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {data.metrics.approvedCount} approved · {data.metrics.noShowCount} no-show
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Active Physicians</p>
                <Stethoscope className="h-4 w-4 text-sky-700" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.activeDoctors} / {data.metrics.totalDoctors}
              </p>
              <Link
                to="/manager/doctors"
                className="mt-1 inline-block text-xs font-medium text-sky-700 hover:underline"
              >
                Manage physicians
              </Link>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Registered Patients</p>
                <Users className="h-4 w-4 text-slate-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.totalPatients}
              </p>
              <Link
                to="/manager/patients"
                className="mt-1 inline-block text-xs font-medium text-sky-700 hover:underline"
              >
                View directory
              </Link>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Status Distribution">
              <div className="space-y-3">
                {(Object.keys(data.statusCounts) as AppointmentStatus[]).map((status) => {
                  const count = data.statusCounts[status] || 0;
                  const pct =
                    data.metrics.totalAppointments > 0
                      ? Math.round((count / data.metrics.totalAppointments) * 100)
                      : 0;
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800">{status}</span>
                        <span className="text-slate-600 tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${STATUS_BAR_STYLES[status]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card
              title="Physician Workload"
              headerAction={
                <Link
                  to="/manager/doctors"
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  Schedules
                </Link>
              }
            >
              {data.doctorActivity.length === 0 ? (
                <EmptyState
                  title="No activity recorded yet"
                  description="Physician totals appear here once appointments are booked."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Physician</th>
                        <th className="py-2 px-2 text-right font-semibold">Total</th>
                        <th className="py-2 px-2 text-right font-semibold">Pending</th>
                        <th className="py-2 pl-2 text-right font-semibold">Completed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.doctorActivity.map((row) => (
                        <tr key={row.doctorId}>
                          <td className="py-2.5 pr-3">
                            <p className="font-semibold text-slate-900">{row.name}</p>
                            <p className="text-slate-500">{row.specialty}</p>
                          </td>
                          <td className="py-2.5 px-2 text-right font-medium text-slate-900 tabular-nums">
                            {row.total}
                          </td>
                          <td className="py-2.5 px-2 text-right text-amber-700 tabular-nums">
                            {row.pending}
                          </td>
                          <td className="py-2.5 pl-2 text-right text-emerald-700 tabular-nums">
                            {row.completed}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          <Card
            title="Recent Hospital Activity"
            headerAction={
              <Link
                to="/manager/appointments"
                className="text-xs font-semibold text-sky-700 hover:text-sky-900"
              >
                Manage all
              </Link>
            }
          >
            {data.recentAppointments.length === 0 ? (
              <EmptyState
                title="No recent appointments"
                description="Bookings created by patients will appear here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentAppointments.map((appt) => (
                  <div
                    key={appt._id}
                    className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-mono text-xs font-semibold text-sky-800 tabular-nums">
                          {appt.bookingReference}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="font-semibold text-slate-950">
                          {appt.patient?.name}
                        </span>
                        <span className="text-slate-400">with</span>
                        <span className="font-medium text-slate-800">
                          {appt.doctor?.user?.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {appt.appointmentDate} · {appt.startTime} – {appt.endTime} ·{' '}
                        {appt.doctor?.specialty}
                      </p>
                    </div>
                    <StatusBadge status={appt.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </AppShellLayout>
  );
}
