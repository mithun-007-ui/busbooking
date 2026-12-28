import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../context/AuthContext';

/**
 * Guards authenticated customer routes and redirects to /login when not signed in.
 */
function ProtectedRoute() {
  const { isAuthenticated, isAuthLoading, sessionExpired } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-secondary-text font-body">
        Verifying your session...
      </div>
    );
  }

  if (!isAuthenticated) {
    const sessionMessage = sessionExpired
      ? 'Your session has expired. Please sign in again.'
      : 'Please sign in to continue with bus booking.';

    return (
      <Navigate
        to={ROUTES.LOGIN}
        state={{ from: location.pathname + location.search, sessionMessage }}
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
