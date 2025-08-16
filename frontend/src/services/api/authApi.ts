import apiClient from './apiClient';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  };
}

export interface ErrorResponse {
  message: string;
  statusCode: number;
  error?: string;
}

export const authApi = {
  // Login user
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  // Register new user
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', userData);
    return response.data;
  },

  // Get current user
  async getCurrentUser(): Promise<AuthResponse['user']> {
    const response = await apiClient.get<AuthResponse['user']>('/auth/me');
    return response.data;
  },

  // Refresh token
  async refreshToken(): Promise<{ token: string }> {
    const response = await apiClient.post<{ token: string }>('/auth/refresh-token');
    return response.data;
  },

  // Logout user
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Even if the logout API fails, we still want to clear the token
      console.error('Error during logout:', error);
    }
  },

  // Request password reset
  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
    return response.data;
  },

  // Reset password with token
  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/reset-password', {
      token,
      password,
    });
    return response.data;
  },

  // Verify email
  async verifyEmail(token: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/verify-email', { token });
    return response.data;
  },

  // Enable/disable 2FA
  async toggleTwoFactor(code?: string): Promise<{ message: string; enabled: boolean }> {
    const response = await apiClient.post<{ message: string; enabled: boolean }>(
      '/auth/two-factor',
      { code }
    );
    return response.data;
  },

  // Get 2FA setup data (QR code, secret key)
  async getTwoFactorSetup(): Promise<{ secret: string; qrCodeUrl: string }> {
    const response = await apiClient.get<{ secret: string; qrCodeUrl: string }>(
      '/auth/two-factor/setup'
    );
    return response.data;
  },
};

// Export individual functions for easier imports
export const {
  login,
  register,
  getCurrentUser,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  toggleTwoFactor,
  getTwoFactorSetup,
} = authApi;
