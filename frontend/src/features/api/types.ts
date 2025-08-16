import type { 
  User, 
  UserProfile, 
  UserSettings, 
  Investment, 
  Goal, 
  UserBadge, 
  UserMilestone, 
  Streak, 
  RewardTransaction, 
  RiskAssessment, 
  PortfolioAllocation, 
  InvestmentRecommendation, 
  InvestmentSimulationResult,
  PasswordChangeFormData,
  GoalFormData,
  SimulationFormData,
  PaginatedResponse
} from '../../types';

// Request types
export interface UpdateProfileDto {
  full_name?: string;
  date_of_birth?: string;
  phone_number?: string;
  address?: string;
  pan_number?: string;
  aadhar_number?: string;
  income?: number;
  income_stability?: 'high' | 'medium' | 'low';
  employment_type?: string;
  company_name?: string;
  occupation?: string;
  risk_tolerance?: 'low' | 'medium' | 'high';
  investment_experience?: 'beginner' | 'intermediate' | 'expert';
  investment_horizon?: number;
  existing_investments?: string;
  financial_goals?: string;
}

export interface UpdateSettingsDto {
  theme?: 'light' | 'dark' | 'system';
  language?: string;
  currency?: string;
  notifications_enabled?: boolean;
  email_notifications?: boolean;
  push_notifications?: boolean;
  sms_notifications?: boolean;
  two_factor_auth?: boolean;
}

export interface NotificationPreferences {
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  marketing_emails: boolean;
  account_activity: boolean;
  investment_updates: boolean;
  goal_progress: boolean;
  security_alerts: boolean;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  currency: string;
  timezone: string;
  date_format: string;
  number_format: string;
  dashboard_view: 'summary' | 'detailed' | 'minimal';
}

// Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  status_code: number;
}

// Re-export types from the main types file
export type {
  User,
  UserProfile,
  UserSettings,
  Investment,
  Goal,
  UserBadge,
  UserMilestone,
  Streak,
  RewardTransaction,
  RiskAssessment,
  PortfolioAllocation,
  InvestmentRecommendation,
  InvestmentSimulationResult,
  PasswordChangeFormData,
  GoalFormData,
  SimulationFormData,
  PaginatedResponse
};
