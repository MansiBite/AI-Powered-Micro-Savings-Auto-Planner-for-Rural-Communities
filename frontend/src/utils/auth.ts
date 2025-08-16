import { LocalStorage } from './storage';
import { CURRENCIES, CurrencyCode } from './currencyUtils';

// Define the shape of the auth storage
export interface AuthStorage {
  accessToken: string | null;
  refreshToken: string | null;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    avatar?: string;
    preferences?: {
      theme: 'light' | 'dark' | 'system';
      currency: CurrencyCode;
      language: string;
      timezone: string;
    };
    roles: string[];
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    twoFactorEnabled: boolean;
    createdAt: string;
    updatedAt: string;
  } | null;
  expiresAt: number | null;
  lastActivity: number | null;
}

// Default auth storage values
const DEFAULT_AUTH_STORAGE: AuthStorage = {
  accessToken: null,
  refreshToken: null,
  user: null,
  expiresAt: null,
  lastActivity: null,
};

// Create a typed instance of LocalStorage for auth
const authStorage = new LocalStorage<{ auth: AuthStorage }>();

/**
 * Auth utility class for managing authentication state
 */
class AuthUtils {
  private static instance: AuthUtils;
  private storageKey = 'auth';

  private constructor() {
    // Initialize with default values if not exists
    if (!authStorage.get(this.storageKey)) {
      this.clearAuth();
    }
  }

  public static getInstance(): AuthUtils {
    if (!AuthUtils.instance) {
      AuthUtils.instance = new AuthUtils();
    }
    return AuthUtils.instance;
  }

  /**
   * Get the current auth state
   */
  public getAuth(): AuthStorage {
    return authStorage.get(this.storageKey) || { ...DEFAULT_AUTH_STORAGE };
  }

  /**
   * Set the auth state
   * @param auth The auth state to set
   */
  public setAuth(auth: Partial<AuthStorage>): void {
    const currentAuth = this.getAuth();
    authStorage.set(this.storageKey, {
      ...currentAuth,
      ...auth,
      user: {
        ...currentAuth.user,
        ...(auth.user || {}),
        preferences: {
          theme: 'system',
          currency: 'INR',
          language: 'en',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          ...currentAuth.user?.preferences,
          ...auth.user?.preferences,
        },
      },
    });
  }

  /**
   * Clear the auth state
   */
  public clearAuth(): void {
    authStorage.set(this.storageKey, { ...DEFAULT_AUTH_STORAGE });
  }

  /**
   * Check if the user is authenticated
   */
  public isAuthenticated(): boolean {
    const { accessToken, expiresAt } = this.getAuth();
    return !!accessToken && !!expiresAt && expiresAt > Date.now();
  }

  /**
   * Check if the current session has expired
   */
  public isSessionExpired(): boolean {
    const { expiresAt } = this.getAuth();
    return !!expiresAt && expiresAt <= Date.now();
  }

  /**
   * Get the access token
   */
  public getAccessToken(): string | null {
    return this.getAuth().accessToken;
  }

  /**
   * Get the refresh token
   */
  public getRefreshToken(): string | null {
    return this.getAuth().refreshToken;
  }

  /**
   * Get the current user
   */
  public getUser(): AuthStorage['user'] {
    return this.getAuth().user;
  }

  /**
   * Get the user's ID
   */
  public getUserId(): string | null {
    return this.getUser()?.id || null;
  }

  /**
   * Get the user's email
   */
  public getUserEmail(): string | null {
    return this.getUser()?.email || null;
  }

  /**
   * Get the user's full name
   */
  public getUserFullName(): string {
    const user = this.getUser();
    return user ? `${user.firstName} ${user.lastName}`.trim() : '';
  }

  /**
   * Get the user's initials
   */
  public getUserInitials(): string {
    const user = this.getUser();
    if (!user) return '';
    
    const firstInitial = user.firstName?.[0]?.toUpperCase() || '';
    const lastInitial = user.lastName?.[0]?.toUpperCase() || '';
    
    return `${firstInitial}${lastInitial}` || 'U';
  }

  /**
   * Get the user's avatar URL or initials
   */
  public getUserAvatar(): { type: 'image' | 'initials'; value: string } {
    const user = this.getUser();
    
    if (user?.avatar) {
      return { type: 'image', value: user.avatar };
    }
    
    return { type: 'initials', value: this.getUserInitials() };
  }

  /**
   * Get the user's preferred currency
   */
  public getUserCurrency(): CurrencyCode {
    return this.getUser()?.preferences?.currency || 'INR';
  }

  /**
   * Get the user's preferred currency symbol
   */
  public getUserCurrencySymbol(): string {
    const currency = this.getUserCurrency();
    return CURRENCIES[currency]?.symbol || '₹';
  }

  /**
   * Get the user's preferred theme
   */
  public getUserTheme(): 'light' | 'dark' | 'system' {
    return this.getUser()?.preferences?.theme || 'system';
  }

  /**
   * Check if the user has a specific role
   * @param role The role to check
   */
  public hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.roles?.includes(role) || false;
  }

  /**
   * Check if the user has any of the specified roles
   * @param roles The roles to check
   */
  public hasAnyRole(roles: string[]): boolean {
    const user = this.getUser();
    return roles.some(role => user?.roles?.includes(role)) || false;
  }

  /**
   * Check if the user has all of the specified roles
   * @param roles The roles to check
   */
  public hasAllRoles(roles: string[]): boolean {
    const user = this.getUser();
    return roles.every(role => user?.roles?.includes(role)) || false;
  }

  /**
   * Update the last activity timestamp
   */
  public updateLastActivity(): void {
    this.setAuth({ lastActivity: Date.now() });
  }

  /**
   * Get the time remaining until session expiry in milliseconds
   */
  public getTimeUntilExpiry(): number | null {
    const { expiresAt } = this.getAuth();
    if (!expiresAt) return null;
    
    const timeRemaining = expiresAt - Date.now();
    return Math.max(0, timeRemaining);
  }

  /**
   * Check if the user's email is verified
   */
  public isEmailVerified(): boolean {
    return this.getUser()?.isEmailVerified || false;
  }

  /**
   * Check if the user's phone is verified
   */
  public isPhoneVerified(): boolean {
    return this.getUser()?.isPhoneVerified || false;
  }

  /**
   * Check if two-factor authentication is enabled for the user
   */
  public isTwoFactorEnabled(): boolean {
    return this.getUser()?.twoFactorEnabled || false;
  }

  /**
   * Get the user's preferred language
   */
  public getUserLanguage(): string {
    return this.getUser()?.preferences?.language || 'en';
  }

  /**
   * Get the user's timezone
   */
  public getUserTimezone(): string {
    return this.getUser()?.preferences?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  /**
   * Check if the current user is the same as the provided user ID
   * @param userId The user ID to check
   */
  public isCurrentUser(userId: string): boolean {
    return this.getUserId() === userId;
  }

  /**
   * Check if the current user is an admin
   */
  public isAdmin(): boolean {
    return this.hasRole('admin');
  }

  /**
   * Check if the current user is a super admin
   */
  public isSuperAdmin(): boolean {
    return this.hasRole('superadmin');
  }
}

// Export a singleton instance
export const authUtils = AuthUtils.getInstance();

// Helper function to check authentication status
export const isAuthenticated = (): boolean => {
  return authUtils.isAuthenticated();
};

// Helper function to get the access token
export const getAccessToken = (): string | null => {
  return authUtils.getAccessToken();
};

// Helper function to get the current user
export const getCurrentUser = () => {
  return authUtils.getUser();
};

// Helper function to check if the current user has a specific role
export const hasRole = (role: string): boolean => {
  return authUtils.hasRole(role);
};

// Helper function to check if the current user has any of the specified roles
export const hasAnyRole = (roles: string[]): boolean => {
  return authUtils.hasAnyRole(roles);
};

// Helper function to check if the current user has all of the specified roles
export const hasAllRoles = (roles: string[]): boolean => {
  return authUtils.hasAllRoles(roles);
};

// Helper function to clear authentication
export const clearAuth = (): void => {
  authUtils.clearAuth();
};

// Helper function to get the user's preferred currency
export const getUserCurrency = (): CurrencyCode => {
  return authUtils.getUserCurrency();
};

// Helper function to get the user's preferred currency symbol
export const getUserCurrencySymbol = (): string => {
  return authUtils.getUserCurrencySymbol();
};

// Helper function to get the user's preferred theme
export const getUserTheme = (): 'light' | 'dark' | 'system' => {
  return authUtils.getUserTheme();
};
