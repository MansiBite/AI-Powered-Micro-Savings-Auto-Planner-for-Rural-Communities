import { configureStore } from '@reduxjs/toolkit';
import type { ThunkAction, Action } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from '../features/auth/authSlice';
import investmentsReducer from '../features/investments/investmentsSlice';
import goalsReducer from '../features/goals/goalsSlice';
import userReducer from '../features/user/userSlice';
import snackbarReducer from '../features/ui/snackbarSlice';
import { authApi } from '../services/api/authApi2';
import { setAuthTokenGetter, setOnUnauthenticated } from '../services/api/apiClient';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    investments: investmentsReducer,
    goals: goalsReducer,
    user: userReducer,
    snackbar: snackbarReducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware),
});

// Optional: Enable refetchOnFocus/refetchOnReconnect behaviors
setupListeners(store.dispatch);

// Set up the token getter for the API client
setAuthTokenGetter(() => store.getState().auth.token);

// Set up the unauthenticated handler
setOnUnauthenticated(() => {
  store.dispatch({ type: 'auth/logout' });
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
