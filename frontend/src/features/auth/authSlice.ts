import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { AppDispatch } from '../../app/store';
import { authApi } from '../../services/api/authApi2';
import type { LoginRequest, RegisterRequest, AuthResponse } from '../../services/api/authApi2';

interface AuthState {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  } | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  twoFactorRequired: boolean;
  twoFactorEnabled: boolean;
}

// Load initial state from localStorage if available
const loadInitialState = (): AuthState => {
  const token = localStorage.getItem('token');
  const userString = localStorage.getItem('user');
  
  return {
    user: userString ? JSON.parse(userString) : null,
    token,
    isAuthenticated: !!token,
    loading: false,
    error: null,
    twoFactorRequired: false,
    twoFactorEnabled: false,
  };
};

const initialState: AuthState = loadInitialState();

// Async thunks
export const login = createAsyncThunk<
  AuthResponse,
  LoginRequest,
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue, dispatch }) => {
  try {
    const response = await authApi.endpoints.login.initiate(credentials);
    if ('error' in response) {
      throw new Error(response.error?.toString());
    }
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.message || 'Login failed. Please try again.'
    );
  }
});

export const register = createAsyncThunk<
  AuthResponse,
  RegisterRequest,
  { rejectValue: string }
>('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const response = await authApi.endpoints.register.initiate(userData);
    if ('error' in response) {
      throw new Error(response.error?.toString());
    }
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.message || 'Registration failed. Please try again.'
    );
  }
});

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.endpoints.getCurrentUser.initiate();
      if ('error' in response) {
        throw new Error(response.error?.toString());
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.message || 'Failed to fetch user data'
      );
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  try {
    await authApi.endpoints.logout.initiate();
  } catch (error) {
    // Even if the API call fails, we still want to clear the auth state
    console.error('Error during logout:', error);
  }
  // Clear the auth state regardless of API call success/failure
  dispatch(resetAuthState());
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
    // Set 2FA required
    setTwoFactorRequired: (state, action: PayloadAction<boolean>) => {
      state.twoFactorRequired = action.payload;
    },
    // Reset auth state
    resetAuthState: () => initialState,
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        const { token, user } = action.payload;
        state.token = token;
        state.user = user;
        state.isAuthenticated = true;
        state.loading = false;
        state.error = null;
        
        // Save to localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
      });

    // Register
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        const { token, user } = action.payload;
        state.token = token;
        state.user = user;
        state.isAuthenticated = true;
        state.loading = false;
        state.error = null;
        
        // Save to localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
      });

    // Fetch current user
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
        state.error = null;
        
        // Update user in localStorage
        localStorage.setItem('user', JSON.stringify(action.payload));
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      });

    // Logout
    builder
      .addCase(logout.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.twoFactorRequired = false;
        
        // Clear localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      });
  },
});

// Selectors
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectAuthLoading = (state: RootState) => state.auth.loading;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectTwoFactorRequired = (state: RootState) => state.auth.twoFactorRequired;
export const selectTwoFactorEnabled = (state: RootState) => state.auth.twoFactorEnabled;

// Actions
export const { clearError, setTwoFactorRequired, resetAuthState } = authSlice.actions;

export default authSlice.reducer;
