// User related types
export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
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
  investment_horizon?: number; // in years
  existing_investments?: string;
  financial_goals?: string;
  risk_assessment_score?: number;
  reward_points?: number;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme?: 'light' | 'dark' | 'system';
  language?: string;
  currency?: string;
  notifications_enabled?: boolean;
  email_notifications?: boolean;
  push_notifications?: boolean;
  sms_notifications?: boolean;
  two_factor_auth?: boolean;
  risk_profile_updated?: boolean;
  kyc_completed?: boolean;
  email_verified?: boolean;
  created_at: string;
  updated_at: string;
}

// Investment related types
export enum InvestmentType {
  MUTUAL_FUND = 'mutual_fund',
  STOCK = 'stock',
  FIXED_DEPOSIT = 'fixed_deposit',
  PPF = 'ppf',
  NPS = 'nps',
  GOLD = 'gold',
  CRYPTO = 'crypto',
  OTHER = 'other',
}

export interface Investment {
  id: string;
  user_id: string;
  name: string;
  code: string;
  investment_type: InvestmentType;
  amount_invested: number;
  current_value: number;
  units: number;
  nav: number;
  purchase_date: string;
  sale_date?: string;
  maturity_date?: string;
  interest_rate?: number;
  is_active: boolean;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export enum TransactionType {
  BUY = 'buy',
  SELL = 'sell',
  DIVIDEND = 'dividend',
  INTEREST = 'interest',
  BONUS = 'bonus',
  SPLIT = 'split',
  OTHER = 'other',
}

export interface Transaction {
  id: string;
  investment_id: string;
  transaction_type: TransactionType;
  amount: number;
  units: number;
  nav: number;
  transaction_date: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Goal related types
export interface Goal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
  priority: number;
  description?: string;
  is_achieved: boolean;
  achieved_at?: string;
  created_at: string;
  updated_at: string;
}

// Gamification related types
export interface Badge {
  id: string;
  name: string;
  description: string;
  badge_type: 'investment' | 'savings' | 'goal' | 'engagement' | 'achievement';
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  awarded_at: string;
  is_new: boolean;
  badge: Badge;
}

export interface Milestone {
  id: string;
  name: string;
  description: string;
  milestone_type: 'savings' | 'investment' | 'goal' | 'engagement' | 'learning';
  target_value: number;
  reward_points: number;
  created_at: string;
  updated_at: string;
  progress?: number;
  completed_at?: string;
}

export interface UserMilestone {
  id: string;
  user_id: string;
  milestone_id: string;
  completed_at: string;
  reward_points: number;
  milestone: Milestone;
}

export interface Streak {
  id: string;
  user_id: string;
  streak_type: 'login' | 'investment' | 'savings';
  current_streak: number;
  longest_streak: number;
  last_updated: string;
  created_at: string;
  updated_at: string;
}

export interface RewardTransaction {
  id: string;
  user_id: string;
  points: number;
  balance_after: number;
  reason: string;
  created_at: string;
}

// Recommendation related types
export interface RiskAssessment {
  risk_score: number;
  risk_category: 'conservative' | 'moderate' | 'aggressive';
  description: string;
}

export interface PortfolioAllocation {
  asset_class: string;
  percentage: number;
  amount?: number;
  description: string;
  recommended_products: string[];
}

export interface InvestmentGoal {
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
  priority: number;
  description: string;
}

export interface InvestmentRecommendation {
  risk_profile: string;
  risk_score: number;
  investment_horizon_years: number;
  portfolio_allocation: PortfolioAllocation[];
  investment_goals: InvestmentGoal[];
  last_updated: string;
}

export interface InvestmentSimulationResult {
  initial_amount: number;
  monthly_contribution: number;
  years: number;
  expected_return: number;
  final_value: number;
  total_contributions: number;
  total_interest: number;
  simulation: Array<{
    year: number;
    value: number;
    contributions: number;
    interest_earned: number;
  }>;
  timestamp: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  status_code: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

// Form data types
export interface LoginFormData {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface RegisterFormData {
  email: string;
  password: string;
  full_name: string;
  confirm_password: string;
}

export interface PasswordChangeFormData {
  current_password: string;
  new_password: string;
  confirm_new_password: string;
}

export interface InvestmentFormData {
  name: string;
  code: string;
  investment_type: InvestmentType;
  amount_invested: number;
  current_value: number;
  units: number;
  nav: number;
  purchase_date: string;
  sale_date?: string;
  maturity_date?: string;
  interest_rate?: number;
  is_active: boolean;
  metadata?: Record<string, any>;
}

export interface TransactionFormData {
  investment_id: string;
  transaction_type: TransactionType;
  amount: number;
  units: number;
  nav: number;
  transaction_date: string;
  notes?: string;
}

export interface GoalFormData {
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
  priority: number;
  description?: string;
}

export interface SimulationFormData {
  initial_amount: number;
  monthly_contribution: number;
  years: number;
  expected_return: number;
}
