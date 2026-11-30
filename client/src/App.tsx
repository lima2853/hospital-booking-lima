import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { RoleDashboardShell } from './pages/dashboards/RoleDashboardShell';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Patient Portal Routes */}
              <Route
                path="/patient/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <RoleDashboardShell sectionTitle="Overview" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/doctors"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <RoleDashboardShell sectionTitle="Doctor Directory (Phase 3)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/appointments"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <RoleDashboardShell sectionTitle="My Appointments (Phase 4)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/notifications"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <RoleDashboardShell sectionTitle="Notifications (Phase 5)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/profile"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <RoleDashboardShell sectionTitle="Profile Settings (Phase 2)" />
                  </ProtectedRoute>
                }
              />

              {/* Doctor Portal Routes */}
              <Route
                path="/doctor/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <RoleDashboardShell sectionTitle="Overview" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/appointments"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <RoleDashboardShell sectionTitle="Assigned Appointments (Phase 4)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/schedule"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <RoleDashboardShell sectionTitle="My Schedule (Phase 3)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/verify"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <RoleDashboardShell sectionTitle="Verify Booking Reference (Phase 4)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/notifications"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <RoleDashboardShell sectionTitle="Notifications (Phase 5)" />
                  </ProtectedRoute>
                }
              />

              {/* Manager Portal Routes */}
              <Route
                path="/manager/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <RoleDashboardShell sectionTitle="Overview" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/appointments"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <RoleDashboardShell sectionTitle="All Appointments (Phase 4)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/doctors"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <RoleDashboardShell sectionTitle="Doctors & Schedules (Phase 2-3)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/patients"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <RoleDashboardShell sectionTitle="Patient Directory (Phase 2)" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/reports"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <RoleDashboardShell sectionTitle="Operational Reports (Phase 6)" />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
