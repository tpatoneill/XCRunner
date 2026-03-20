import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../../../../shared/store/useAuthStore';

export default function ProtectedRoute() {
  const currentProfile = useAuthStore((s) => s.currentProfile);

  if (!currentProfile) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
