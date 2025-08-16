import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../../features/auth/authSlice';

interface PublicRouteProps {
  children: React.ReactNode;
  restricted?: boolean;
  redirectTo?: string;
}

/**
 * A public route component that:
 * - Redirects to a specified route (default: /dashboard) if user is authenticated
 * - Can be restricted to only unauthenticated users (e.g., login/register pages)
 */
const PublicRoute: React.FC<PublicRouteProps> = ({
  children,
  restricted = false,
  redirectTo = '/dashboard',
}) => {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const from = (location.state as any)?.from?.pathname || '/';

  // If the route is restricted and user is authenticated, redirect to the specified path
  if (isAuthenticated && restricted) {
    return <Navigate to={from || redirectTo} replace />;
  }

  // Otherwise, render the children
  return <>{children}</>;
};

export default PublicRoute;
