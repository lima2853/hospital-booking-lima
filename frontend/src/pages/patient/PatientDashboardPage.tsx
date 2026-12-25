import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, CalendarPlus, CheckCircle2, Clock, Stethoscope } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchDashboardSummary } from '../../services/report.service';
import { useDataSource } from '../../context/DataSourceContext';
import { buildMockPatientDashboard } from '../../data/mockDashboardData';
import type { PatientDashboardSummary } from '../../types/index';

export function PatientDashboardPage() {
  const navigate = useNavigate();
  const { isMock, mockAppointments, mockNotifications } = useDataSource();

  const {
    data: liveData,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['dashboard', 'patient'],
    queryFn: () => fetchDashboardSummary<PatientDashboardSummary>(),
    enabled: !isMock,
  });

  const data = isMock
    ? buildMockPatientDashboard(
        mockAppointments,
        mockNotifications.filter((n) => !n.isRead).length
      )
    : liveData;
  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  return (
    <AppShellLayout
      title="Patient Overview"
      breadcrumb="Patient Portal / Overview"
      actions={
        <Link to="/patient/book">
          <Button size="sm">
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>Book Appointment</span>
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
                <p className="text-xs font-medium text-slate-500">Upcoming Visits</p>
                <Calendar className="h-4 w-4 text-sky-700" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.upcomingCount}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Pending Review</p>
                <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.pendingCount}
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

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Unread Alerts</p>
                <Stethoscope className="h-4 w-4 text-slate-500" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
                {data.unreadNotifications}
              </p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card
              title="Upcoming Appointments"
              className="lg:col-span-2"
              headerAction={
                <Link
                  to="/patient/appointments"
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  View all
                </Link>
              }
            >
              {data.upcomingAppointments.length === 0 ? (
                <EmptyState
                  title="No upcoming appointments"
                  description="Browse specialists to book a slot."
                  actionLabel="Find a Doctor"
                  onAction={() => navigate('/patient/doctors')}
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.upcomingAppointments.map((appt) => (
                    <div
                      key={appt._id}
                      className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-sky-800 tabular-nums">
                            {appt.bookingReference}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-sm font-semibold text-slate-950">
                            {appt.doctor?.user?.name || 'Physician'}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-xs text-slate-600">{appt.doctor?.specialty}</span>
                        </div>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {appt.appointmentDate} · {appt.startTime} – {appt.endTime}
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card title="Quick Actions">
              <div className="space-y-3">
                <Link
                  to="/patient/book"
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3.5 text-sm font-semibold text-slate-900 hover:border-sky-600 hover:bg-sky-50/40 transition-colors"
                >
                  <span>Book Consultation</span>
                  <span className="text-sky-700">→</span>
                </Link>
                <Link
                  to="/patient/doctors"
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3.5 text-sm font-semibold text-slate-900 hover:border-sky-600 hover:bg-sky-50/40 transition-colors"
                >
                  <span>Find a Specialist</span>
                  <span className="text-sky-700">→</span>
                </Link>
                <Link
                  to="/patient/appointments"
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3.5 text-sm font-semibold text-slate-900 hover:border-sky-600 hover:bg-sky-50/40 transition-colors"
                >
                  <span>Booking History</span>
                  <span className="text-sky-700">→</span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppShellLayout>
  );
}
