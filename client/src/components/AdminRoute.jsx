import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
  const { token, usuario } = useAuth();

  if (!token || !usuario || usuario.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}