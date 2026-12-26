import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  Users,
  BarChart3,
  Clock,
  CheckSquare,
  Bell,
  X,
  UserCircle,
  CalendarPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDataSource } from '../context/DataSourceContext';
import { useToast } from '../context/ToastContext';
import { fetchNotifications } from '../services/notification.service';
import { TerangaLogo } from '../components/ui/TerangaLogo';
import type { UserRole } from '../types/index';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  showUnread?: boolean;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  patient: [
    { label: 'Overview', to: '/patient/dashboard', icon: LayoutDashboard },
    { label: 'Find Doctors', to: '/patient/doctors', icon: Stethoscope },
    { label: 'Book Appointment', to: '/patient/book', icon: CalendarPlus },
    { label: 'My Appointments', to: '/patient/appointments', icon: Calendar },
    { label: 'Notifications', to: '/patient/notifications', icon: Bell, showUnread: true },
    { label: 'Profile', to: '/patient/profile', icon: UserCircle },
  ],
  doctor: [
    { label: 'Overview', to: '/doctor/dashboard', icon: LayoutDashboard },
    { label: 'Appointments', to: '/doctor/appointments', icon: Calendar },
    { label: 'My Schedule', to: '/doctor/schedule', icon: Clock },
    { label: 'Verify Reference', to: '/doctor/verify', icon: CheckSquare },
    { label: 'Notifications', to: '/doctor/notifications', icon: Bell, showUnread: true },
    { label: 'Profile', to: '/doctor/profile', icon: UserCircle },
  ],
  manager: [
    { label: 'Overview', to: '/manager/dashboard', icon: LayoutDashboard },
    { label: 'Appointments', to: '/manager/appointments', icon: Calendar },
    { label: 'Doctors & Schedules', to: '/manager/doctors', icon: Stethoscope },
    { label: 'Patients', to: '/manager/patients', icon: Users },
    { label: 'Reports', to: '/manager/reports', icon: BarChart3 },
    { label: 'Notifications', to: '/manager/notifications', icon: Bell, showUnread: true },
    { label: 'Profile', to: '/manager/profile', icon: UserCircle },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  patient: 'Patient Portal',
  doctor: 'Doctor Portal',
  manager: 'Hospital Administration',
};

export function AppShellLayout({
  title,
  breadcrumb,
  actions,
  children,
}: {
  title: string;
  breadcrumb: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const { dataMode, isMock, setDataMode, mockNotifications } = useDataSource();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role: UserRole = user?.role || 'patient';
  const navItems = ROLE_NAV[role];

  const { data: notifSummary } = useQuery({
    queryKey: ['notifications', 'unread-badge'],
    queryFn: () => fetchNotifications({ limit: 1, unreadOnly: true }),
    enabled: Boolean(user) && !isMock,
    refetchInterval: isMock ? false : 30_000,
  });

  const unreadCount = isMock
    ? mockNotifications.filter((n) => !n.isRead).length
    : notifSummary?.unreadCount || 0;

  const handleModeSwitch = (mode: 'live' | 'mock') => {
    if (mode === dataMode) return;
    setDataMode(mode);
    if (mode === 'live') {
      void queryClient.invalidateQueries();
    }
    showToast({
      variant: 'info',
      title: mode === 'mock' ? 'Switched to Mock Data' : 'Switched to Live Data',
      description:
        mode === 'mock'
          ? 'Showing sample preview data. Live database records are untouched.'
          : 'Now showing live records from the database.',
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      showToast({
        variant: 'info',
        title: 'Signed out',
        description: 'Your session has been closed securely.',
      });
      navigate('/login');
    } catch {
      showToast({
        variant: 'error',
        title: 'Sign-out failed',
        description: 'Please try again.',
      });
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-950 text-slate-200">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link
            to="/"
            className="flex items-center whitespace-nowrap rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            aria-label="Teranga Hospital home"
          >
            <TerangaLogo variant="horizontal" theme="dark" markClassName="h-9 w-auto shrink-0" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-2">
          <p className="text-xs font-medium text-slate-400">{ROLE_LABELS[role]}</p>
        </div>

        <nav className="space-y-1 px-3" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-700 text-white'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.showUnread && unreadCount > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-md bg-sky-500/20 px-1.5 py-0.5 text-xs font-semibold text-sky-200 tabular-nums">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4 space-y-3">
        {user ? (
          <div className="px-1">
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg border border-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-900 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block lg:h-screen lg:w-64 lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-full overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-xs text-slate-500">{breadcrumb}</p>
              <h1 className="truncate text-base font-semibold text-slate-950">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label="Dashboard data source"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            >
              <button
                type="button"
                aria-pressed={!isMock}
                onClick={() => handleModeSwitch('live')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  !isMock
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${!isMock ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  aria-hidden="true"
                />
                <span>Live</span>
              </button>
              <button
                type="button"
                aria-pressed={isMock}
                onClick={() => handleModeSwitch('mock')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isMock
                    ? 'bg-white text-amber-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${isMock ? 'bg-amber-500' : 'bg-slate-300'}`}
                  aria-hidden="true"
                />
                <span>Mock</span>
              </button>
            </div>
            {actions}
            <Link
              to="/"
              className="hidden sm:inline text-xs font-medium text-slate-600 hover:text-slate-950 whitespace-nowrap"
            >
              Clinic Home
            </Link>
          </div>
        </header>

        {isMock ? (
          <div
            role="status"
            className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-900 sm:px-6 lg:px-8"
          >
            Previewing sample mock data — switch back to <strong>Live</strong> to view and update
            real database records.
          </div>
        ) : null}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
