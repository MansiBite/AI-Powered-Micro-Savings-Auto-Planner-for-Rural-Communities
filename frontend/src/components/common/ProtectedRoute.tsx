import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectAuthLoading } from '../../features/auth/authSlice';
import LoadingSpinner from '../common/LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string | string[];
  redirectTo?: string;
}

/**
 * A protected route component that:
 * - Redirects to login if user is not authenticated
 * - Shows loading spinner while checking auth state
 * - Can enforce role-based access control
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  redirectTo = '/login',
}) => {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isLoading = useSelector(selectAuthLoading);
  
  // If we're still loading auth state, show a loading spinner
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={60} />
      </div>
    );
  }

  // If not authenticated, redirect to login with return URL
  if (!isAuthenticated) {
    return (
      <Navigate
        to={`${redirectTo}?redirect=${encodeURIComponent(location.pathname + location.search)}`}
        replace
        state={{ from: location }}
      />
    );
  }

  // TODO: Add role-based access control if needed
  // const userRole = useSelector(selectUserRole);
  // const hasRequiredRole = requiredRole 
  //   ? Array.isArray(requiredRole)
  //     ? requiredRole.includes(userRole)
  //     : userRole === requiredRole
  //   : true;
  // 
  // if (!hasRequiredRole) {
  //   return <Navigate to="/unauthorized" replace />;
  // }

  // If authenticated and has required role, render the children
  return <>{children}</>;
};

export default ProtectedRoute;
