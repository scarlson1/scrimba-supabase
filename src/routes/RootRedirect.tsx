import { Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

const RootRedirect = () => {
  const { session } = useAuth();

  if (session === undefined) return <div>Loading...</div>;

  return session ? <Navigate to='/dashboard' /> : <Navigate to='/signin' />;
};

export default RootRedirect;
