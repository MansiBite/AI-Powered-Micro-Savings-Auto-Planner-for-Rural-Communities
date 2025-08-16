import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

type TokenGetter = () => string | null;
type OnUnauthenticated = () => void;

let tokenGetter: TokenGetter = () => null;
let onUnauthenticated: OnUnauthenticated = () => {
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

// Export functions to set the token getter and unauthenticated handler
export const setAuthTokenGetter = (getter: TokenGetter) => {
  tokenGetter = getter;
};

export const setOnUnauthenticated = (handler: OnUnauthenticated) => {
  onUnauthenticated = handler;
};

// Create axios instance with base URL and headers
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for sending cookies with requests
});

// Request interceptor to add auth token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = tokenGetter();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    const { response } = error;
    
    // Handle 401 Unauthorized
    if (response?.status === 401) {
      onUnauthenticated();
    }
    
    // Handle other errors
    if (response?.data && typeof response.data === 'object' && 'message' in response.data) {
      console.error('API Error:', (response.data as { message: string }).message);
    } else if (!window.navigator.onLine) {
      console.error('No internet connection');
    } else {
      console.error('An error occurred. Please try again.');
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
