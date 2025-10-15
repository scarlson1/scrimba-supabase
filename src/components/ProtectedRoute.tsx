import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { session } = useAuth();

  if (session === undefined) return <div>Loading...</div>;

  return session ? <>{children}</> : <Navigate to='/signin' />;
};

export default ProtectedRoute;
