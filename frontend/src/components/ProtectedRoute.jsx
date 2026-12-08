import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div className="page-loading">Checking session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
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
