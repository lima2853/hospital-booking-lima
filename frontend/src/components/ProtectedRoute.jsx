import { Navigate, useLocation } from "react-router-dom";
import { getDefaultDashboardRoute, useAuth } from "../context/AuthContext";
import { LoadingSpinner } from "./ui/States";
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label="Verifying your clinic session..." />
      </div>;
  }
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultDashboardRoute(user.role)} replace />;
  }
  return <>{children}</>;
}
export {
  ProtectedRoute
};
