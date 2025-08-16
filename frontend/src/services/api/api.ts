import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../../store/store';
import { authApi } from './authApi2';

// Create our baseQuery instance
const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  prepareHeaders: (headers, { getState }) => {
    // Get the token from the Redux store
    const token = (getState() as RootState).auth.token;
    
    // If we have a token, add it to the headers
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    
    // Always set the content type
    headers.set('Content-Type', 'application/json');
    
    return headers;
  },
  credentials: 'include', // Important for cookies
});

// Create our API service
const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Auth', 'User', 'Investments', 'Goals', 'Recommendations'],
  endpoints: () => ({}),
});

// Export hooks for usage in functional components
export {
  api,
  // Re-export auth API endpoints
  useLoginMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  useLogoutMutation,
} from './authApi2';

export default api;
