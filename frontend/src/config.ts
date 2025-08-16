// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Other configuration constants
export const APP_NAME = 'Fintech AI Advisor';
export const DEFAULT_PAGE_SIZE = 10;

// Feature flags
export const FEATURE_FLAGS = {
  ENABLE_GOALS: true,
  ENABLE_CRYPTO: true,
  ENABLE_AI_RECOMMENDATIONS: true,
  ENABLE_GAMIFICATION: true,
};

// Local storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  THEME_PREFERENCE: 'theme_preference',
  USER_PREFERENCES: 'user_preferences',
};
