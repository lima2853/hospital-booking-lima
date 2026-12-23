import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { getDefaultDashboardRoute, useAuth } from '../context/AuthContext';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handlePrimaryAction = () => {
    if (isAuthenticated && user) {
      navigate(getDefaultDashboardRoute(user.role));
      return;
    }
    navigate('/register');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
          >
            <img
              src="/assets/aistudio/495A4004-71FE-4068-8C6F-D7DAD7EDF69A_1030a88f.png"
              alt="Teranga Hospital logo"
              className="h-9 w-auto rounded-md object-cover border border-slate-200/80 shrink-0"
            />
            <span>Teranga Hospital</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="/#specialties"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Specialties
            </a>
            <a
              href="/#physicians"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Physicians
            </a>
            <a
              href="/#how-it-works"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            {isAuthenticated && user ? (
              <Link
                to={getDefaultDashboardRoute(user.role)}
                className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Portal
              </Link>
            ) : (
              <Link
                to="/login"
                className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <Button size="sm" onClick={handlePrimaryAction}>
              {isAuthenticated ? 'Open Dashboard' : 'Book Appointment'}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
              <a
                href="/#specialties"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-slate-50"
              >
                Specialties
              </a>
              <a
                href="/#physicians"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-slate-50"
              >
                Physicians
              </a>
              <a
                href="/#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-slate-50"
              >
                How It Works
              </a>
              <Link
                to={isAuthenticated && user ? getDefaultDashboardRoute(user.role) : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-slate-50"
              >
                {isAuthenticated ? 'Open Portal' : 'Sign In'}
              </Link>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <Button
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handlePrimaryAction();
                }}
              >
                {isAuthenticated ? 'Open Dashboard' : 'Book Appointment'}
              </Button>
            </div>
          </div>
        ) : null}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/495A4004-71FE-4068-8C6F-D7DAD7EDF69A_1030a88f.png"
                  alt="Teranga Hospital logo"
                  className="h-12 w-auto rounded-lg object-cover border border-slate-200 shrink-0"
                />
                <div>
                  <p className="font-display text-base font-bold text-slate-950">
                    Teranga Hospital
                  </p>
                  <p className="text-xs italic text-slate-500">
                    Care Today... Healthier Tomorrow
                  </p>
                </div>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-slate-600">
                Outpatient appointment scheduling and specialist care in The Gambia.
              </p>
              <p className="text-xs text-slate-500">
                18 Bertil Harding Highway, Kanifing, The Gambia · Mon–Sat 08:00–19:00 · +220 449 6200
              </p>
            </div>
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-900">Patient Services</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <a href="/#physicians" className="hover:text-slate-950">
                    Find a Specialist
                  </a>
                </li>
                <li>
                  <Link to="/register" className="hover:text-slate-950">
                    Patient Registration
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-slate-950">
                    Track Booking Status
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-900">Clinic Portals</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/login" className="hover:text-slate-950">
                    Physician Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-slate-950">
                    Manager Administration
                  </Link>
                </li>
                <li>
                  <a href="/#contact" className="hover:text-slate-950">
                    Reception & Hours
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Teranga Hospital. Academic Demonstration System.</p>
            <p>Appointment Management Scope Only · Fictional Clinic Records</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
