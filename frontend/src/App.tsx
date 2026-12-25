import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { DataSourceProvider } from './context/DataSourceContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { PatientDashboardPage } from './pages/patient/PatientDashboardPage';
import { DoctorDirectoryPage } from './pages/patient/DoctorDirectoryPage';
import { BookAppointmentPage } from './pages/patient/BookAppointmentPage';
import { PatientAppointmentsPage } from './pages/patient/PatientAppointmentsPage';
import { DoctorDashboardPage } from './pages/doctor/DoctorDashboardPage';
import { DoctorAppointmentsPage } from './pages/doctor/DoctorAppointmentsPage';
import { DoctorSchedulePage } from './pages/doctor/DoctorSchedulePage';
import { VerifyReferencePage } from './pages/doctor/VerifyReferencePage';
import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage';
import { ManagerDoctorsPage } from './pages/manager/ManagerDoctorsPage';
import { ManagerAppointmentsPage } from './pages/manager/ManagerAppointmentsPage';
import { ManagerPatientsPage } from './pages/manager/ManagerPatientsPage';
import { ManagerReportsPage } from './pages/manager/ManagerReportsPage';
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ProfilePage } from './pages/shared/ProfilePage';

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
        <DataSourceProvider>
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
                    <PatientDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/doctors"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <DoctorDirectoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/book"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <BookAppointmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/appointments"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <PatientAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/notifications"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/profile"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Doctor Portal Routes */}
              <Route
                path="/doctor/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <DoctorDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/appointments"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <DoctorAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/schedule"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <DoctorSchedulePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/verify"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <VerifyReferencePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/notifications"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/profile"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Manager Portal Routes */}
              <Route
                path="/manager/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <ManagerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/appointments"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <ManagerAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/doctors"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <ManagerDoctorsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/patients"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <ManagerPatientsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/reports"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <ManagerReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/notifications"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager/profile"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </BrowserRouter>
          </AuthProvider>
        </DataSourceProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
