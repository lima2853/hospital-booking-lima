import { Database, Server, CheckCircle2, Layers } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card, CardHeader } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { SkeletonRows, ErrorState } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { useHealth } from '../../hooks/useHealth';

const UPCOMING_MODULES = [
  {
    phase: 'Phase 2',
    title: 'User Profiles & Account Administration',
    status: 'Next: Patient profile updates, manager account controls, and doctor onboarding.',
  },
  {
    phase: 'Phase 3',
    title: 'Doctor Directory & Availability Scheduling',
    status: 'Working days, consultation windows, break intervals, and live slot generation.',
  },
  {
    phase: 'Phase 4',
    title: 'Appointment Booking & 6-State Workflow',
    status: 'Unique MED-YYYY-XXXXXX references, conflict locking, approvals, and cancellations.',
  },
  {
    phase: 'Phase 5',
    title: 'In-App Notifications & Email Abstraction',
    status: 'Persistent MongoDB notifications with read/unread tracking and SMTP/dev logger.',
  },
  {
    phase: 'Phase 6',
    title: 'Role Dashboards & Operational Reports',
    status: 'Real database aggregations, charts, date-range filters, and CSV export.',
  },
];

export function RoleDashboardShell({ sectionTitle }: { sectionTitle?: string }) {
  const { user } = useAuth();
  const { data: health, isLoading, isError, refetch } = useHealth();

  const roleTitle =
    user?.role === 'doctor'
      ? 'Physician Workspace'
      : user?.role === 'manager'
        ? 'Clinic Management Console'
        : 'Patient Appointment Portal';

  const heading = sectionTitle ? `${roleTitle} — ${sectionTitle}` : roleTitle;

  return (
    <AppShellLayout
      title={heading}
      breadcrumb={`Oakhaven Medical / ${user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Portal'}`}
    >
      <div className="space-y-6">
        {/* Verified Session & Account Summary */}
        <Card>
          <CardHeader
            title={`Welcome, ${user?.name || 'User'}`}
            subtitle="Your session is authenticated via an HTTP-only JWT cookie and verified against MongoDB."
            action={user ? <StatusBadge status={user.accountStatus} /> : null}
          />
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Account Role</p>
              <p className="mt-1 text-sm font-semibold capitalize text-slate-900">
                {user?.role}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Registered Email</p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">{user?.email}</p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">User ID (MongoDB)</p>
              <p className="mt-1 truncate font-mono text-xs font-medium text-slate-700 tabular-nums">
                {user?.id}
              </p>
            </div>
          </div>
        </Card>

        {/* Live API & MongoDB Health Check */}
        <Card>
          <CardHeader
            title="Phase 1 Infrastructure Verification"
            subtitle="Live connection telemetry from GET /api/v1/health."
          />
          <div className="mt-4">
            {isLoading ? (
              <SkeletonRows rows={2} />
            ) : isError ? (
              <ErrorState
                title="Backend API unreachable"
                description="Could not reach /api/v1/health. Ensure the Express server is running."
                onRetry={() => void refetch()}
              />
            ) : health ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
                  <Server className="mt-0.5 h-5 w-5 text-sky-700 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">REST API</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {health.service} ({health.apiVersion})
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                      Uptime: {health.uptimeSeconds}s
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
                  <Database className="mt-0.5 h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">MongoDB Persistence</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {health.database.connected ? 'Connected' : 'Disconnected'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Mode: {health.database.mode}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Phase 1 Status</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      Architecture & Auth Active
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      6 Mongoose models registered
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </Card>

        {/* Phased Implementation Roadmap */}
        <Card>
          <CardHeader
            title="System Implementation Roadmap"
            subtitle="Phase 1 foundation is active. Subsequent phases add clinical scheduling, booking workflows, notifications, and analytics."
          />
          <div className="mt-4 divide-y divide-slate-100">
            {UPCOMING_MODULES.map((mod) => (
              <div key={mod.phase} className="flex items-start gap-4 py-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-sky-800">{mod.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span>Scheduled</span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">{mod.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{mod.status}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShellLayout>
  );
}
