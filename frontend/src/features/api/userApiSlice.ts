import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { 
  BaseQueryFn, 
  FetchArgs, 
  FetchBaseQueryError 
} from '@reduxjs/toolkit/query';
import type { RootState } from '../../app/store';
import { API_BASE_URL } from '../../config';

// Define types locally to avoid circular dependencies
interface User {
  id: string;
  email: string;
  full_name: string;
  // Add other user properties as needed
}

interface UserProfile {
  id: string;
  user_id: string;
  date_of_birth?: string;
  phone_number?: string;
  address?: string;
  // Add other profile properties as needed
}

interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  currency: string;
  notifications_enabled: boolean;
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  two_factor_auth: boolean;
}

interface Investment {
  id: string;
  user_id: string;
  // Add investment properties as needed
}

interface Goal {
  id: string;
  user_id: string;
  // Add goal properties as needed
}

interface UserBadge {
  id: string;
  user_id: string;
  // Add badge properties as needed
}

interface UserMilestone {
  id: string;
  user_id: string;
  // Add milestone properties as needed
}

interface Streak {
  current_streak: number;
  longest_streak: number;
  last_activity: string;
}

interface RewardTransaction {
  id: string;
  user_id: string;
  // Add reward transaction properties as needed
}

interface RiskAssessment {
  risk_level: 'low' | 'medium' | 'high';
  score: number;
  // Add risk assessment properties as needed
}

interface PortfolioAllocation {
  asset_class: string;
  percentage: number;
  // Add portfolio allocation properties as needed
}

interface InvestmentRecommendation {
  id: string;
  user_id: string;
  // Add recommendation properties as needed
}

interface InvestmentSimulationResult {
  success: boolean;
  data: any; // Replace with actual type
  message?: string;
}

interface PasswordChangeFormData {
  current_password: string;
  new_password: string;
  confirm_new_password: string;
}

interface GoalFormData {
  id?: string;
  title: string;
  target_amount: number;
  target_date: string;
  current_amount: number;
  // Add other goal form fields as needed
}

interface SimulationFormData {
  initial_investment: number;
  monthly_contribution: number;
  investment_horizon: number;
  risk_tolerance: 'low' | 'medium' | 'high';
  // Add other simulation form fields as needed
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  status_code: number;
}

interface UpdateProfileDto {
  full_name?: string;
  date_of_birth?: string;
  phone_number?: string;
  address?: string;
  // Add other update fields as needed
}

interface UpdateSettingsDto {
  theme?: 'light' | 'dark' | 'system';
  language?: string;
  currency?: string;
  notifications_enabled?: boolean;
  email_notifications?: boolean;
  push_notifications?: boolean;
  sms_notifications?: boolean;
  two_factor_auth?: boolean;
}

interface NotificationPreferences {
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  marketing_emails: boolean;
  account_activity: boolean;
  investment_updates: boolean;
  goal_progress: boolean;
  security_alerts: boolean;
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  currency: string;
  timezone: string;
  date_format: string;
  number_format: string;
  dashboard_view: 'summary' | 'detailed' | 'minimal';
}

// Define the base query with proper typing
const baseQuery = fetchBaseQuery({
  baseUrl: `${API_BASE_URL}/api/users`,
  prepareHeaders: (headers: Headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Create a base query with error handling
const baseQueryWithErrorHandling: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  
  // Handle 401 Unauthorized
  if (result.error && result.error.status === 401) {
    window.location.href = '/login';
  }
  
  return result;
};

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: baseQueryWithErrorHandling,
  tagTypes: ['User', 'Profile', 'Settings', 'Sessions', 'Investments', 'Goals', 'Badges', 'Milestones', 'Rewards'],
  endpoints: (builder) => ({
    // Get current user profile - using /me/profile endpoint with better error handling
    getProfile: builder.query<ApiResponse<UserProfile>, void>({
      query: () => '/me/profile',
      providesTags: ['Profile'],
    }),

    // Update user profile - using /me/profile endpoint with better error handling
    updateProfile: builder.mutation<ApiResponse<UserProfile>, UpdateProfileDto>({
      query: (profileData) => ({
        url: '/me/profile',
        method: 'PATCH',
        body: profileData,
      }),
      invalidatesTags: ['Profile'],
    }),

    // Get user settings - using /me/settings endpoint with better error handling
    getSettings: builder.query<ApiResponse<UserSettings>, void>({
      query: () => '/me/settings',
      providesTags: ['Settings'],
    }),

    // Update user settings - using /me/settings endpoint with better error handling
    updateSettings: builder.mutation<ApiResponse<UserSettings>, UpdateSettingsDto>({
      query: (settings) => ({
        url: '/me/settings',
        method: 'PATCH',
        body: settings,
      }),
      invalidatesTags: ['Settings'],
    }),

    // Update user password
    updatePassword: builder.mutation<ApiResponse<{ message: string }>, PasswordChangeFormData>({
      query: (passwords) => ({
        url: '/me/password',
        method: 'PATCH',
        body: passwords,
      }),
    }),

    // Get active sessions - with better typing and error handling
    getSessions: builder.query<ApiResponse<Array<{
      id: string;
      ip_address: string;
      user_agent: string;
      last_activity: string;
      is_current: boolean;
    }>>, void>({
      query: () => '/me/sessions',
      providesTags: ['Sessions'],
    }),

    // Revoke session - with better error handling
    revokeSession: builder.mutation<ApiResponse<{ message: string }>, string>({
      query: (sessionId) => ({
        url: `/me/sessions/${sessionId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Sessions'],
    }),

    // Revoke all other sessions
    revokeOtherSessions: builder.mutation<ApiResponse<{ message: string }>, void>({
      query: () => ({
        url: '/me/sessions/other',
        method: 'DELETE',
      }),
      invalidatesTags: ['Sessions'],
    }),
    // Get current user
    getCurrentUser: builder.query<User, void>({
      query: () => '/me',
      providesTags: ['User'],
    }),


    // Get user investments
    getInvestments: builder.query<PaginatedResponse<Investment>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => ({
        url: '/investments',
        params: { page, limit },
      }),
      providesTags: ['Investments'],
    }),

    // Get investment by ID
    getInvestmentById: builder.query<Investment, string>({
      query: (id) => `/investments/${id}`,
      providesTags: (result, error, id) => [{ type: 'Investments', id }],
    }),

    // Get user goals
    getGoals: builder.query<PaginatedResponse<Goal>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => ({
        url: '/goals',
        params: { page, limit },
      }),
      providesTags: ['Goals'],
    }),

    // Create a new goal
    createGoal: builder.mutation<Goal, Omit<GoalFormData, 'id'>>({
      query: (data) => ({
        url: '/goals',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Goals'],
    }),

    // Update a goal
    updateGoal: builder.mutation<Goal, { id: string; data: Partial<GoalFormData> }>({
      query: ({ id, data }) => ({
        url: `/goals/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        'Goals',
        { type: 'Goals', id },
      ],
    }),

    // Delete a goal
    deleteGoal: builder.mutation<void, string>({
      query: (id) => ({
        url: `/goals/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Goals'],
    }),

    // Get user badges
    getBadges: builder.query<UserBadge[], void>({
      query: () => '/badges',
      providesTags: ['Badges'],
    }),

    // Get user milestones
    getMilestones: builder.query<PaginatedResponse<UserMilestone>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => ({
        url: '/milestones',
        params: { page, limit },
      }),
      providesTags: ['Milestones'],
    }),

    // Get user streak
    getStreak: builder.query<Streak, void>({
      query: () => '/streak',
      providesTags: ['User'],
    }),

    // Get reward transactions
    getRewardTransactions: builder.query<PaginatedResponse<RewardTransaction>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => ({
        url: '/rewards/transactions',
        params: { page, limit },
      }),
      providesTags: ['Rewards'],
    }),

    // Get risk assessment
    getRiskAssessment: builder.query<RiskAssessment, void>({
      query: () => '/risk-assessment',
      providesTags: ['User'],
    }),

    // Get portfolio allocation
    getPortfolioAllocation: builder.query<PortfolioAllocation[], void>({
      query: () => '/portfolio/allocation',
      providesTags: ['User'],
    }),

    // Get investment recommendations
    getRecommendations: builder.query<InvestmentRecommendation, void>({
      query: () => '/recommendations',
      providesTags: ['User'],
    }),

    // Simulate investment
    simulateInvestment: builder.mutation<InvestmentSimulationResult, SimulationFormData>({
      query: (data) => ({
        url: '/simulate',
        method: 'POST',
        body: data,
      }),
    }),

    // Change password
    changePassword: builder.mutation<{ message: string }, PasswordChangeFormData>({
      query: (data) => ({
        url: '/change-password',
        method: 'POST',
        body: {
          current_password: data.current_password,
          new_password: data.new_password,
          confirm_new_password: data.confirm_new_password,
        },
      }),
      invalidatesTags: ['User'],
    }),

    // Update profile image
    updateProfileImage: builder.mutation<{ profileImage: string }, FormData>({
      query: (formData) => ({
        url: '/me/profile-image',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['User'],
    }),

    // Delete profile image
    deleteProfileImage: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/me/profile-image',
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),

    // Get user preferences
    getPreferences: builder.query<UserPreferences, void>({
      query: () => '/me/preferences',
      providesTags: ['User'],
    }),

    // Update user preferences
    updatePreferences: builder.mutation<UserPreferences, Partial<UserPreferences>>({
      query: (data) => ({
        url: '/me/preferences',
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    // Get notification preferences
    getNotificationPreferences: builder.query<NotificationPreferences, void>({
      query: () => '/me/notification-preferences',
      providesTags: ['User'],
    }),

    // Update notification preferences
    updateNotificationPreferences: builder.mutation<
      NotificationPreferences,
      Partial<NotificationPreferences>
    >({
      query: (data) => ({
        url: '/me/notification-preferences',
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    // Request email verification
    requestEmailVerification: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/me/verify-email/request',
        method: 'POST',
      }),
    }),

    // Request phone verification
    requestPhoneVerification: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/me/verify-phone/request',
        method: 'POST',
      }),
    }),

    // Verify phone with code
    verifyPhone: builder.mutation<
      { message: string; verified: boolean },
      { code: string }
    >({
      query: ({ code }) => ({
        url: '/me/verify-phone/verify',
        method: 'POST',
        body: { code },
      }),
      invalidatesTags: ['User'],
    }),


    // Revoke all sessions except current
    revokeAllSessions: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/me/sessions',
        method: 'DELETE',
      }),
      invalidatesTags: ['Sessions'],
    }),
  }),
});

// Export hooks for usage in functional components
export const {
  // User
  useGetCurrentUserQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useChangePasswordMutation,
  useUpdateProfileImageMutation,
  useDeleteProfileImageMutation,
  
  // Investments
  useGetInvestmentsQuery,
  useGetInvestmentByIdQuery,
  
  // Goals
  useGetGoalsQuery,
  useCreateGoalMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation,
  
  // Gamification
  useGetBadgesQuery,
  useGetMilestonesQuery,
  useGetStreakQuery,
  useGetRewardTransactionsQuery,
  
  // Financial Planning
  useGetRiskAssessmentQuery,
  useGetPortfolioAllocationQuery,
  useGetRecommendationsQuery,
  useSimulateInvestmentMutation,
  
  // Preferences
  useGetPreferencesQuery,
  useUpdatePreferencesMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
  
  // Verification
  useRequestEmailVerificationMutation,
  useRequestPhoneVerificationMutation,
  useVerifyPhoneMutation,
  
  // Sessions
  useGetSessionsQuery,
  useRevokeSessionMutation,
  useRevokeAllSessionsMutation,
} = userApi;
