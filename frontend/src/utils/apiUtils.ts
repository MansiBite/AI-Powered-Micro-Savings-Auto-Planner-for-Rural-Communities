import { AxiosError, AxiosResponse } from 'axios';
import { store } from '../app/store';
import { showSnackbar } from '../features/ui/snackbarSlice';

/**
 * Standard API response format for successful responses
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp?: string;
  statusCode?: number;
}

/**
 * Standard API error format
 */
export interface ApiError {
  success: false;
  message: string;
  statusCode: number;
  error?: string;
  validationErrors?: Record<string, string[]>;
  timestamp?: string;
  path?: string;
}

/**
 * Type guard to check if an error is an AxiosError
 */
export const isAxiosError = (error: unknown): error is AxiosError => {
  return (error as AxiosError).isAxiosError !== undefined;
};

/**
 * Type guard to check if an error is an ApiError
 */
export const isApiError = (error: unknown): error is ApiError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'success' in error &&
    (error as any).success === false &&
    'message' in error
  );
};

/**
 * Process an API response to extract data in a consistent format
 * @param response Axios response object
 * @returns Processed API response
 */
export const processApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  const { data } = response;
  
  if (data.success === false) {
    throw {
      success: false,
      message: data.message || 'Request failed',
      statusCode: response.status,
    } as ApiError;
  }
  
  return data.data;
};

/**
 * Handle API errors in a consistent way
 * @param error The error to handle
 * @param defaultMessage Default error message if none is provided
 * @returns The processed error
 */
export const handleApiError = (
  error: unknown,
  defaultMessage: string = 'An error occurred. Please try again.'
): ApiError => {
  console.error('API Error:', error);
  
  // Handle Axios errors
  if (isAxiosError(error)) {
    const response = error.response;
    
    // Handle 401 Unauthorized
    if (response?.status === 401) {
      // The interceptor in apiClient will handle the logout and redirect
      return {
        success: false,
        message: 'Your session has expired. Please log in again.',
        statusCode: 401,
        error: 'Unauthorized',
      };
    }
    
    // Handle validation errors (422)
    if (response?.status === 422 && response.data) {
      const data = response.data as any;
      return {
        success: false,
        message: data.message || 'Validation failed',
        statusCode: 422,
        error: 'Validation Error',
        validationErrors: data.errors || {},
      };
    }
    
    // Handle server errors with messages
    if (response?.data && typeof response.data === 'object') {
      const data = response.data as any;
      return {
        success: false,
        message: data.message || defaultMessage,
        statusCode: response.status,
        error: data.error || 'Request Failed',
      };
    }
    
    // Handle network errors
    if (error.code === 'ECONNABORTED') {
      return {
        success: false,
        message: 'Request timeout. Please check your internet connection and try again.',
        statusCode: 408,
        error: 'Request Timeout',
      };
    }
    
    if (!window.navigator.onLine) {
      return {
        success: false,
        message: 'No internet connection. Please check your network and try again.',
        statusCode: 0,
        error: 'Offline',
      };
    }
  }
  
  // Handle custom API errors
  if (isApiError(error)) {
    return error;
  }
  
  // Handle other types of errors
  return {
    success: false,
    message: defaultMessage,
    statusCode: 500,
    error: 'Unknown Error',
  };
};

/**
 * Show an error message to the user
 * @param error The error to display
 * @param defaultMessage Default message if error doesn't have one
 */
export const showError = (
  error: unknown,
  defaultMessage: string = 'An error occurred. Please try again.'
): void => {
  const apiError = handleApiError(error, defaultMessage);
  
  // Don't show the default "Network Error" message
  if (apiError.error === 'Network Error') {
    store.dispatch(
      showSnackbar({
        message: 'Unable to connect to the server. Please check your internet connection.',
        severity: 'error',
      })
    );
    return;
  }
  
  // Show validation errors if they exist
  if (apiError.validationErrors) {
    const firstError = Object.values(apiError.validationErrors)[0]?.[0];
    if (firstError) {
      store.dispatch(
        showSnackbar({
          message: firstError,
          severity: 'error',
        })
      );
      return;
    }
  }
  
  // Show the error message
  store.dispatch(
    showSnackbar({
      message: apiError.message || defaultMessage,
      severity: 'error',
    })
  );
};

/**
 * Show a success message to the user
 * @param message The message to display
 */
export const showSuccess = (message: string): void => {
  store.dispatch(
    showSnackbar({
      message,
      severity: 'success',
    })
  );
};

/**
 * Show an info message to the user
 * @param message The message to display
 */
export const showInfo = (message: string): void => {
  store.dispatch(
    showSnackbar({
      message,
      severity: 'info',
    })
  );
};

/**
 * Show a warning message to the user
 * @param message The message to display
 */
export const showWarning = (message: string): void => {
  store.dispatch(
    showSnackbar({
      message,
      severity: 'warning',
    })
  );
};

/**
 * Helper function to create a query key for React Query
 * @param baseKey The base key for the query
 * @param params Optional parameters to include in the key
 * @returns An array that can be used as a query key
 */
export const createQueryKey = (
  baseKey: string,
  params?: Record<string, any>
): (string | Record<string, any>)[] => {
  if (!params) return [baseKey];
  return [baseKey, params];
};

/**
 * Helper function to create a mutation key for React Query
 * @param baseKey The base key for the mutation
 * @returns An array that can be used as a mutation key
 */
export const createMutationKey = (baseKey: string): string[] => {
  return [baseKey];
};

/**
 * Helper function to create a query configuration for React Query
 * @param options Additional options for the query
 * @returns A query configuration object
 */
export const createQueryConfig = (options: {
  enabled?: boolean;
  staleTime?: number;
  cacheTime?: number;
  refetchOnWindowFocus?: boolean;
  retry?: boolean | number;
  onSuccess?: (data: any) => void;
  onError?: (error: unknown) => void;
} = {}) => {
  return {
    enabled: options.enabled !== false,
    staleTime: options.staleTime ?? 5 * 60 * 1000, // 5 minutes
    cacheTime: options.cacheTime ?? 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: options.refetchOnWindowFocus ?? false,
    retry: options.retry ?? 1,
    onSuccess: options.onSuccess,
    onError: (error: unknown) => {
      if (options.onError) {
        options.onError(error);
      } else {
        showError(error);
      }
    },
  };
};

/**
 * Helper function to create a mutation configuration for React Query
 * @param options Additional options for the mutation
 * @returns A mutation configuration object
 */
export const createMutationConfig = (options: {
  onSuccess?: (data: any, variables: any, context: any) => void;
  onError?: (error: unknown, variables: any, context: any) => void;
  onSettled?: (data: any, error: unknown, variables: any, context: any) => void;
  onMutate?: (variables: any) => any;
} = {}) => {
  return {
    onSuccess: (data: any, variables: any, context: any) => {
      if (options.onSuccess) {
        options.onSuccess(data, variables, context);
      }
    },
    onError: (error: unknown, variables: any, context: any) => {
      if (options.onError) {
        options.onError(error, variables, context);
      } else {
        showError(error);
      }
    },
    onSettled: options.onSettled,
    onMutate: options.onMutate,
  };
};
