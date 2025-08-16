import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../store/store';

// Define the base URL from environment variables or use a default
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    prepareHeaders: (headers, { getState }) => {
      // Get the token from the Redux store
      const token = (getState() as RootState).auth.token;
      
      // If we have a token, add it to the headers
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      
      // Set content type to JSON
      headers.set('Content-Type', 'application/json');
      
      return headers;
    },
  }),
  tagTypes: [
    'User',
    'Investment',
    'Transaction',
    'Goal',
    'Badge',
    'Milestone',
    'Streak',
  ],
  endpoints: (builder) => ({
    // Auth endpoints
    login: builder.mutation({
      query: (credentials: { email: string; password: string }) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['User'],
    }),
    
    register: builder.mutation({
      query: (userData: {
        email: string;
        password: string;
        full_name: string;
      }) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    
    getCurrentUser: builder.query({
      query: () => '/users/me',
      providesTags: ['User'],
    }),
    
    // User endpoints
    updateProfile: builder.mutation({
      query: (profileData: any) => ({
        url: '/users/profile',
        method: 'PUT',
        body: profileData,
      }),
      invalidatesTags: ['User'],
    }),
    
    updateSettings: builder.mutation({
      query: (settingsData: any) => ({
        url: '/users/settings',
        method: 'PUT',
        body: settingsData,
      }),
      invalidatesTags: ['User'],
    }),
    
    changePassword: builder.mutation({
      query: (passwordData: { current_password: string; new_password: string }) => ({
        url: '/users/password',
        method: 'PUT',
        body: passwordData,
      }),
    }),
    
    // Investment endpoints
    getInvestments: builder.query({
      query: () => '/investments',
      providesTags: ['Investment'],
    }),
    
    getInvestment: builder.query({
      query: (id: string) => `/investments/${id}`,
      providesTags: (result, error, id) => [{ type: 'Investment', id }],
    }),
    
    createInvestment: builder.mutation({
      query: (investmentData: any) => ({
        url: '/investments',
        method: 'POST',
        body: investmentData,
      }),
      invalidatesTags: ['Investment'],
    }),
    
    updateInvestment: builder.mutation({
      query: ({ id, ...updates }: { id: string; [key: string]: any }) => ({
        url: `/investments/${id}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Investment', id },
        'Investment',
      ],
    }),
    
    deleteInvestment: builder.mutation({
      query: (id: string) => ({
        url: `/investments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Investment'],
    }),
    
    // Transaction endpoints
    getTransactions: builder.query({
      query: (investmentId: string) => `/investments/${investmentId}/transactions`,
      providesTags: (result, error, investmentId) => [
        { type: 'Transaction', id: investmentId },
      ],
    }),
    
    createTransaction: builder.mutation({
      query: ({
        investmentId,
        ...transactionData
      }: {
        investmentId: string;
        [key: string]: any;
      }) => ({
        url: `/investments/${investmentId}/transactions`,
        method: 'POST',
        body: transactionData,
      }),
      invalidatesTags: (result, error, { investmentId }) => [
        { type: 'Transaction', id: investmentId },
        'Investment',
      ],
    }),
    
    // Goal endpoints
    getGoals: builder.query({
      query: () => '/goals',
      providesTags: ['Goal'],
    }),
    
    createGoal: builder.mutation({
      query: (goalData: any) => ({
        url: '/goals',
        method: 'POST',
        body: goalData,
      }),
      invalidatesTags: ['Goal'],
    }),
    
    // Gamification endpoints
    getBadges: builder.query({
      query: () => '/gamification/badges',
      providesTags: ['Badge'],
    }),
    
    getMilestones: builder.query({
      query: () => '/gamification/milestones',
      providesTags: ['Milestone'],
    }),
    
    getStreak: builder.query({
      query: () => '/gamification/streaks/login',
      providesTags: ['Streak'],
    }),
    
    updateLoginStreak: builder.mutation({
      query: () => ({
        url: '/gamification/streaks/login/update',
        method: 'POST',
      }),
      invalidatesTags: ['Streak', 'Badge'],
    }),
    
    // Recommendation endpoints
    getRecommendations: builder.query({
      query: (params?: { risk_profile?: string; amount?: number }) => ({
        url: '/recommendations/portfolio',
        params,
      }),
    }),
    
    analyzeRisk: builder.query({
      query: () => '/recommendations/analyze-risk',
    }),
    
    // Simulation endpoints
    simulateInvestment: builder.mutation({
      query: (simulationData: {
        initial_amount: number;
        monthly_contribution: number;
        years: number;
        expected_return: number;
      }) => ({
        url: '/recommendations/simulate',
        method: 'POST',
        body: simulationData,
      }),
    }),
  }),
});

export const {
  // Auth
  useLoginMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  
  // User
  useUpdateProfileMutation,
  useUpdateSettingsMutation,
  useChangePasswordMutation,
  
  // Investments
  useGetInvestmentsQuery,
  useGetInvestmentQuery,
  useCreateInvestmentMutation,
  useUpdateInvestmentMutation,
  useDeleteInvestmentMutation,
  
  // Transactions
  useGetTransactionsQuery,
  useCreateTransactionMutation,
  
  // Goals
  useGetGoalsQuery,
  useCreateGoalMutation,
  
  // Gamification
  useGetBadgesQuery,
  useGetMilestonesQuery,
  useGetStreakQuery,
  useUpdateLoginStreakMutation,
  
  // Recommendations
  useGetRecommendationsQuery,
  useAnalyzeRiskQuery,
  useSimulateInvestmentMutation,
} = api;
