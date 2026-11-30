import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, CalendarPlus, CheckCircle2, Clock, Stethoscope } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchDashboardSummary } from '../../services/report.service';
import type { PatientDashboardSummary } from '../../types/index';

export function PatientDashboardPage() {
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard', 'patient'],
    queryFn: () => fetchDashboardSummary<PatientDashboardSummary>(),
  });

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
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Upcoming Visits</p>
                <Calendar className="h-4 w-4 text-sky-700" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.upcomingCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Pending or approved from today</p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Pending Review</p>
                <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.pendingCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Awaiting physician approval</p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Completed Visits</p>
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.metrics.completedCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Out of {data.metrics.totalAppointments} total</p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Unread Alerts</p>
                <Stethoscope className="h-4 w-4 text-slate-500" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-950 tabular-nums">
                {data.unreadNotifications}
              </p>
              <Link
                to="/patient/notifications"
                className="mt-1 inline-block text-xs font-medium text-sky-700 hover:underline"
              >
                View notifications
              </Link>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card
              title="Upcoming Appointments"
              description="Your scheduled consultations from today onward"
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
                  description="Browse our specialists and select an available consultation time slot."
                  actionLabel="Find a Doctor"
                  onAction={() => navigate('/patient/doctors')}
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.upcomingAppointments.map((appt) => (
                    <div
                      key={appt._id}
                      className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-0.5 min-w-0">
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

            <Card
              title="Quick Actions"
              description="Manage your outpatient care"
            >
              <div className="space-y-3">
                <Link to="/patient/book" className="block">
                  <div className="rounded-lg border border-slate-200 p-3.5 hover:border-sky-600 hover:bg-sky-50/40 transition-colors">
                    <p className="text-sm font-semibold text-slate-900">Book New Consultation</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Choose a specialist, date, and real-time slot.
                    </p>
                  </div>
                </Link>
                <Link to="/patient/doctors" className="block">
                  <div className="rounded-lg border border-slate-200 p-3.5 hover:border-sky-600 hover:bg-sky-50/40 transition-colors">
                    <p className="text-sm font-semibold text-slate-900">Explore Clinic Physicians</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Filter specialists by department and clinic hours.
                    </p>
                  </div>
                </Link>
                <Link to="/patient/appointments" className="block">
                  <div className="rounded-lg border border-slate-200 p-3.5 hover:border-sky-600 hover:bg-sky-50/40 transition-colors">
                    <p className="text-sm font-semibold text-slate-900">Booking History</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Track booking references and manage cancellations.
                    </p>
                  </div>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppShellLayout>
  );
}
