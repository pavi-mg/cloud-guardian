import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

/**
 * Loading spinner shown while auth state is being determined.
 */
function AuthLoadingIndicator() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-dark">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Verifying session...</p>
      </div>
    </div>
  );
}

/**
 * ProtectedRoute - Guards authenticated routes.
 *
 * Behavior:
 * - While loading: shows a spinner (no content or redirect)
 * - When authenticated: renders children or Outlet
 * - When not authenticated: redirects to /signin
 *
 * Validates: Requirements 3.1, 3.2, 3.3, 3.4
 */
export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingIndicator />;
  }

  if (!isAuthenticated) {
    // Redirect to sign-in, preserving the attempted location for potential redirect-back
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

/**
 * GuestRoute - Guards auth pages (signin/signup).
 *
 * Behavior:
 * - While loading: shows a spinner
 * - When authenticated: redirects to /dashboard
 * - When not authenticated: renders children or Outlet
 *
 * Validates: Requirement 3.5
 */
export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <AuthLoadingIndicator />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
