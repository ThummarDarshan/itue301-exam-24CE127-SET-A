import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="page-loading">Checking session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const dashboard = user?.role === 'admin'
      ? '/admin'
      : user?.role === 'agent'
      ? '/agent'
      : '/my-parcels';
    return <Navigate to={dashboard} replace />;
  }

  return children;
}

export default ProtectedRoute;
