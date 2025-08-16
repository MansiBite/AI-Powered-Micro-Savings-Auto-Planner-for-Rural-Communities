import apiClient from './apiClient';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  profileImage?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  twoFactorEnabled: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  profileImage?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface NotificationPreferences {
  email: {
    accountActivity: boolean;
    investmentUpdates: boolean;
    marketNews: boolean;
    recommendations: boolean;
    securityAlerts: boolean;
  };
  push: {
    accountActivity: boolean;
    investmentUpdates: boolean;
    marketNews: boolean;
    recommendations: boolean;
    securityAlerts: boolean;
  };
  sms: {
    accountActivity: boolean;
    securityAlerts: boolean;
  };
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  currency: string;
  timezone: string;
  dateFormat: string;
  numberFormat: string;
  notifications: NotificationPreferences;
}

export const userApi = {
  // Get current user profile
  async getProfile(): Promise<UserProfile> {
    const response = await apiClient.get<UserProfile>('/users/me');
    return response.data;
  },

  // Update user profile
  async updateProfile(data: UpdateProfileDto): Promise<UserProfile> {
    const response = await apiClient.patch<UserProfile>('/users/me', data);
    return response.data;
  },

  // Change password
  async changePassword(data: ChangePasswordDto): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>(
      '/users/change-password',
      data
    );
    return response.data;
  },

  // Update profile image
  async updateProfileImage(file: File): Promise<{ profileImage: string }> {
    const formData = new FormData();
    formData.append('profileImage', file);
    
    const response = await apiClient.post<{ profileImage: string }>(
      '/users/me/profile-image',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Delete profile image
  async deleteProfileImage(): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(
      '/users/me/profile-image'
    );
    return response.data;
  },

  // Get user preferences
  async getPreferences(): Promise<UserPreferences> {
    const response = await apiClient.get<UserPreferences>('/users/me/preferences');
    return response.data;
  },

  // Update user preferences
  async updatePreferences(
    preferences: Partial<UserPreferences>
  ): Promise<UserPreferences> {
    const response = await apiClient.patch<UserPreferences>(
      '/users/me/preferences',
      preferences
    );
    return response.data;
  },

  // Get notification preferences
  async getNotificationPreferences(): Promise<NotificationPreferences> {
    const response = await apiClient.get<NotificationPreferences>(
      '/users/me/notifications'
    );
    return response.data;
  },

  // Update notification preferences
  async updateNotificationPreferences(
    preferences: Partial<NotificationPreferences>
  ): Promise<NotificationPreferences> {
    const response = await apiClient.patch<NotificationPreferences>(
      '/users/me/notifications',
      preferences
    );
    return response.data;
  },

  // Request email verification
  async requestEmailVerification(): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>(
      '/users/verify-email/request'
    );
    return response.data;
  },

  // Request phone verification
  async requestPhoneVerification(): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>(
      '/users/verify-phone/request'
    );
    return response.data;
  },

  // Verify phone with code
  async verifyPhone(
    code: string
  ): Promise<{ message: string; verified: boolean }> {
    const response = await apiClient.post<{ message: string; verified: boolean }>(
      '/users/verify-phone',
      { code }
    );
    return response.data;
  },

  // Get active sessions
  async getSessions(): Promise<
    Array<{
      id: string;
      ip: string;
      userAgent: string;
      lastUsed: string;
      current: boolean;
    }>
  > {
    const response = await apiClient.get<{
      id: string;
      ip: string;
      userAgent: string;
      lastUsed: string;
      current: boolean;
    }[]>('/users/me/sessions');
    return response.data;
  },

  // Revoke a session
  async revokeSession(sessionId: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(
      `/users/me/sessions/${sessionId}`
    );
    return response.data;
  },

  // Revoke all sessions except current
  async revokeAllSessions(): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(
      '/users/me/sessions'
    );
    return response.data;
  },
};
