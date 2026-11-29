import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { token, usuario } = useAuth();

  if (!token || !usuario) {
    return <Navigate to="/login" replace />;
  }

  return children;
}