import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function AdminRoute() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!['admin', 'ADMIN'].includes(user?.role ?? '')) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
