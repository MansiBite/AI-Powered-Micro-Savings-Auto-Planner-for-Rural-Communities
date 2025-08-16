/**
 * Type-safe storage utility for localStorage and sessionStorage
 */

// Types for storage keys
type StorageKey = string;

// Types for stored values
type StoredValue<T> = {
  value: T;
  expiresAt?: number; // Unix timestamp in milliseconds
};

/**
 * Base storage class with common functionality
 */
class BaseStorage<T> {
  constructor(private storage: Storage) {}

  /**
   * Get a value from storage
   * @param key The key to get
   * @param defaultValue Default value if key doesn't exist or is expired
   * @returns The stored value or defaultValue
   */
  get<K extends keyof T>(
    key: K,
    defaultValue?: T[K]
  ): T[K] | undefined {
    try {
      const item = this.storage.getItem(key as string);
      if (!item) return defaultValue;

      const parsed: StoredValue<T[K]> = JSON.parse(item);

      // Check if the item has expired
      if (parsed.expiresAt && parsed.expiresAt < Date.now()) {
        this.remove(key);
        return defaultValue;
      }

      return parsed.value;
    } catch (error) {
      console.error(`Error getting ${key} from storage:`, error);
      return defaultValue;
    }
  }

  /**
   * Set a value in storage
   * @param key The key to set
   * @param value The value to store
   * @param ttl Time to live in milliseconds (optional)
   */
  set<K extends keyof T>(
    key: K,
    value: T[K],
    ttl?: number
  ): void {
    try {
      const item: StoredValue<T[K]> = {
        value,
        ...(ttl && { expiresAt: Date.now() + ttl }),
      };
      this.storage.setItem(key as string, JSON.stringify(item));
    } catch (error) {
      console.error(`Error setting ${key} in storage:`, error);
    }
  }

  /**
   * Remove a value from storage
   * @param key The key to remove
   */
  remove<K extends keyof T>(key: K): void {
    try {
      this.storage.removeItem(key as string);
    } catch (error) {
      console.error(`Error removing ${key} from storage:`, error);
    }
  }

  /**
   * Clear all values from storage
   */
  clear(): void {
    try {
      this.storage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  /**
   * Get all keys in storage
   * @returns Array of keys
   */
  keys(): string[] {
    try {
      return Object.keys(this.storage);
    } catch (error) {
      console.error('Error getting storage keys:', error);
      return [];
    }
  }

  /**
   * Get the number of items in storage
   * @returns Number of items
   */
  length(): number {
    try {
      return this.storage.length;
    } catch (error) {
      console.error('Error getting storage length:', error);
      return 0;
    }
  }
}

/**
 * Type-safe localStorage wrapper
 */
export class LocalStorage<T> extends BaseStorage<T> {
  constructor() {
    if (typeof window === 'undefined') {
      throw new Error('LocalStorage is only available in browser environments');
    }
    super(window.localStorage);
  }
}

/**
 * Type-safe sessionStorage wrapper
 */
export class SessionStorage<T> extends BaseStorage<T> {
  constructor() {
    if (typeof window === 'undefined') {
      throw new Error('SessionStorage is only available in browser environments');
    }
    super(window.sessionStorage);
  }
}

// Example usage:
// Define the shape of your storage
/*
interface AppStorage {
  authToken: string;
  userPreferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
  };
  recentSearches: string[];
}

// Create a typed instance
const appStorage = new LocalStorage<AppStorage>();

// Use with type safety
appStorage.set('authToken', 'abc123', 1000 * 60 * 60); // 1 hour TTL
const token = appStorage.get('authToken'); // string | undefined

appStorage.set('userPreferences', { theme: 'dark', notifications: true });
const prefs = appStorage.get('userPreferences'); // { theme: 'light' | 'dark', notifications: boolean } | undefined

// Will show TypeScript error
// appStorage.set('nonExistentKey', 'value');
*/
