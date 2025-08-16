import React, { createContext, useContext, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation, useGetCurrentUserQuery } from '../services/api';
import { loginSuccess, logout, setCredentials } from '../store/slices/authSlice';
import { RootState, AppDispatch } from '../store/store';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  
  // Get auth state from Redux
  const { user, isAuthenticated, loading, error } = useSelector(
    (state: RootState) => state.auth
  );
  
  // RTK Query hooks
  const [loginUser, { isLoading: isLoginLoading }] = useLoginMutation();
  const { data: currentUser, isLoading: isUserLoading } = useGetCurrentUserQuery(
    undefined,
    { skip: !isAuthenticated }
  );
  
  // Update user data when currentUser changes
  useEffect(() => {
    if (currentUser) {
      dispatch(setCredentials({ user: currentUser }));
    }
  }, [currentUser, dispatch]);
  
  // Login function
  const login = async (email: string, password: string) => {
    try {
      const response = await loginUser({ email, password }).unwrap();
      dispatch(loginSuccess(response));
      navigate('/dashboard');
    } catch (err: any) {
      // Error is handled by the loginFailure action in the slice
      console.error('Login failed:', err);
    }
  };
  
  // Logout function
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };
  
  // Clear error function
  const clearError = () => {
    dispatch({ type: 'auth/clearError' });
  };
  
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading: loading || isLoginLoading || isUserLoading,
        error,
        login,
        logout: handleLogout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Protected route component
export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);
  
  if (isLoading) {
    return <div>Loading...</div>; // Replace with a proper loading component
  }
  
  return isAuthenticated ? <>{children}</> : null;
};

// Public route component (for login/register pages)
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);
  
  return !isAuthenticated ? <>{children}</> : null;
};
