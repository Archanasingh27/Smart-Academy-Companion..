import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const defaultPath =
      user.role === 'admin'
        ? '/admin'
        : user.role === 'faculty'
        ? '/faculty'
        : '/student';
    return <Navigate to={defaultPath} replace />;
  }

  return children;
}
