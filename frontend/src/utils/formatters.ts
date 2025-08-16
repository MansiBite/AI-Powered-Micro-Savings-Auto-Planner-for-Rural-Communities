import { format } from 'date-fns';
import { CURRENCIES, CurrencyCode } from './currencyUtils';
import { DATE_FORMATS } from './dateUtils';

/**
 * Format a monetary value with the appropriate currency symbol and formatting
 * @param amount The amount to format
 * @param currency The currency code (defaults to user's preferred currency)
 * @param options Formatting options
 * @returns Formatted currency string
 */
export const formatMoney = (
  amount: number | string | null | undefined,
  currency: CurrencyCode = 'INR',
  options: {
    showSymbol?: boolean;
    showDecimals?: boolean;
    compact?: boolean;
    absolute?: boolean;
  } = {}
): string => {
  // Handle null/undefined/empty string
  if (amount === null || amount === undefined || amount === '') {
    return '—'; // Return a dash for empty values
  }

  // Convert string to number if needed
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  // Handle invalid numbers
  if (isNaN(numAmount)) {
    return '—';
  }

  const {
    showSymbol = true,
    showDecimals = true,
    compact = false,
    absolute = false
  } = options;

  const value = absolute ? Math.abs(numAmount) : numAmount;
  const currencyInfo = CURRENCIES[currency] || CURRENCIES.INR;
  const symbol = showSymbol ? currencyInfo.symbol : '';
  
  // Handle compact notation (e.g., 1.5K, 2.3M)
  if (compact) {
    const absValue = Math.abs(value);
    
    // Billions
    if (absValue >= 1e9) {
      const formatted = (value / 1e9).toFixed(1);
      return `${symbol}${formatted}B`;
    }
    
    // Millions
    if (absValue >= 1e6) {
      const formatted = (value / 1e6).toFixed(1);
      return `${symbol}${formatted}M`;
    }
    
    // Thousands
    if (absValue >= 1e3) {
      const formatted = (value / 1e3).toFixed(1);
      return `${symbol}${formformed}K`;
    }
  }
  
  // Standard formatting
  const formatter = new Intl.NumberFormat(undefined, {
    style: 'decimal',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
    useGrouping: true,
  });
  
  const formattedValue = formatter.format(value);
  
  // Add currency symbol if needed
  if (!showSymbol) {
    return formattedValue;
  }
  
  // Handle right-to-left currency symbols
  if (currencyInfo.symbolPosition === 'right') {
    return `${formattedValue}${symbol}`;
  }
  
  return `${symbol}${formattedValue}`;
};

/**
 * Format a percentage value
 * @param value The percentage value (0-100 or 0-1)
 * @param isDecimal Whether the input is a decimal (0-1) or percentage (0-100)
 * @param decimals Number of decimal places to show (default: 1)
 * @param showSign Whether to show the + sign for positive values
 * @returns Formatted percentage string
 */
export const formatPercentage = (
  value: number | string | null | undefined,
  isDecimal: boolean = false,
  decimals: number = 1,
  showSign: boolean = false
): string => {
  // Handle null/undefined/empty string
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  
  // Convert string to number if needed
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  // Handle invalid numbers
  if (isNaN(numValue)) {
    return '—';
  }
  
  // Convert to percentage if needed
  const percentage = isDecimal ? numValue * 100 : numValue;
  
  // Determine the sign
  const sign = showSign && percentage > 0 ? '+' : '';
  
  // Format the number
  const formatter = new Intl.NumberFormat(undefined, {
    style: 'decimal',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  
  return `${sign}${formatter.format(percentage)}%`;
};

/**
 * Format a date string or Date object
 * @param date The date to format
 * @param formatStr The format string (defaults to MEDIUM_DATE)
 * @returns Formatted date string
 */
export const formatDate = (
  date: string | Date | number | null | undefined,
  formatStr: string = DATE_FORMATS.MEDIUM_DATE
): string => {
  if (!date) return '—';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if the date is valid
    if (isNaN(dateObj.getTime())) {
      return '—';
    }
    
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Error formatting date:', error);
    return '—';
  }
};

/**
 * Format a date and time
 * @param date The date to format
 * @param showSeconds Whether to show seconds
 * @returns Formatted date and time string
 */
export const formatDateTime = (
  date: string | Date | number | null | undefined,
  showSeconds: boolean = false
): string => {
  const timeFormat = showSeconds ? 'h:mm:ss a' : 'h:mm a';
  const dateStr = formatDate(date, DATE_FORMATS.MEDIUM_DATE);
  const timeStr = formatDate(date, timeFormat);
  
  return `${dateStr} at ${timeStr}`;
};

/**
 * Format a number with commas as thousand separators
 * @param num The number to format
 * @param decimals Number of decimal places to show (default: 0)
 * @returns Formatted number string
 */
export const formatNumber = (
  num: number | string | null | undefined,
  decimals: number = 0
): string => {
  // Handle null/undefined/empty string
  if (num === null || num === undefined || num === '') {
    return '—';
  }
  
  // Convert string to number if needed
  const number = typeof num === 'string' ? parseFloat(num) : num;
  
  // Handle invalid numbers
  if (isNaN(number)) {
    return '—';
  }
  
  return number.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * Format a large number with K, M, B, T suffixes
 * @param num The number to format
 * @param decimals Number of decimal places to show (default: 1)
 * @returns Formatted number string with suffix
 */
export const formatCompactNumber = (
  num: number | string | null | undefined,
  decimals: number = 1
): string => {
  // Handle null/undefined/empty string
  if (num === null || num === undefined || num === '') {
    return '—';
  }
  
  // Convert string to number if needed
  const number = typeof num === 'string' ? parseFloat(num) : num;
  
  // Handle invalid numbers
  if (isNaN(number)) {
    return '—';
  }
  
  const absNumber = Math.abs(number);
  const sign = number < 0 ? '-' : '';
  
  // Trillions
  if (absNumber >= 1e12) {
    return `${sign}${(absNumber / 1e12).toFixed(decimals)}T`;
  }
  
  // Billions
  if (absNumber >= 1e9) {
    return `${sign}${(absNumber / 1e9).toFixed(decimals)}B`;
  }
  
  // Millions
  if (absNumber >= 1e6) {
    return `${sign}${(absNumber / 1e6).toFixed(decimals)}M`;
  }
  
  // Thousands
  if (absNumber >= 1e3) {
    return `${sign}${(absNumber / 1e3).toFixed(decimals)}K`;
  }
  
  // Less than 1000, return as is
  return number.toString();
};

/**
 * Format a duration in milliseconds to a human-readable string
 * @param ms Duration in milliseconds
 * @param showSeconds Whether to show seconds
 * @returns Formatted duration string (e.g., "2h 30m", "1d 5h", "3m 45s")
 */
export const formatDuration = (
  ms: number | null | undefined,
  showSeconds: boolean = true
): string => {
  if (ms === null || ms === undefined) {
    return '—';
  }
  
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  const remainingHours = hours % 24;
  const remainingMinutes = minutes % 60;
  const remainingSeconds = seconds % 60;
  
  const parts: string[] = [];
  
  if (days > 0) {
    parts.push(`${days}d`);
  }
  
  if (remainingHours > 0 || days > 0) {
    parts.push(`${remainingHours}h`);
  }
  
  if (remainingMinutes > 0 || remainingHours > 0 || days > 0) {
    parts.push(`${remainingMinutes}m`);
  }
  
  if (showSeconds && (remainingSeconds > 0 || parts.length === 0)) {
    parts.push(`${remainingSeconds}s`);
  }
  
  return parts.join(' ');
};

/**
 * Format a file size in bytes to a human-readable string
 * @param bytes File size in bytes
 * @param decimals Number of decimal places to show (default: 2)
 * @returns Formatted file size string (e.g., "1.5 MB", "2.3 GB")
 */
export const formatFileSize = (
  bytes: number | null | undefined,
  decimals: number = 2
): string => {
  if (bytes === null || bytes === undefined) {
    return '—';
  }
  
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

/**
 * Format a phone number
 * @param phoneNumber The phone number to format
 * @returns Formatted phone number string
 */
export const formatPhoneNumber = (phoneNumber: string | null | undefined): string => {
  if (!phoneNumber) return '—';
  
  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // Format based on length
  const match = cleaned.match(/^(\d{1,3})(\d{0,3})(\d{0,4})$/);
  
  if (match) {
    const parts = [];
    if (match[1]) parts.push(`+${match[1]}`); // Country code
    if (match[2]) parts.push(` (${match[2]})`); // Area code
    if (match[3]) parts.push(` ${match[3]}`); // Local number
    
    return parts.join('');
  }
  
  // Return original if format doesn't match
  return phoneNumber;
};

/**
 * Format a credit card number with spaces
 * @param cardNumber The credit card number to format
 * @returns Formatted credit card number string
 */
export const formatCreditCardNumber = (cardNumber: string | null | undefined): string => {
  if (!cardNumber) return '—';
  
  // Remove all non-digit characters
  const cleaned = cardNumber.replace(/\D/g, '');
  
  // Format as XXXX XXXX XXXX XXXX or similar based on card type
  const match = cleaned.match(/^(\d{1,4})(\d{0,4})(\d{0,4})(\d{0,4})/);
  
  if (match) {
    const parts = [];
    for (let i = 1; i <= 4; i++) {
      if (match[i]) parts.push(match[i]);
    }
    return parts.join(' ');
  }
  
  // Return original if format doesn't match
  return cardNumber;
};

/**
 * Format a credit card expiry date
 * @param expiry The expiry date in MM/YY or MM/YYYY format
 * @returns Formatted expiry date string (MM/YY)
 */
export const formatExpiryDate = (expiry: string | null | undefined): string => {
  if (!expiry) return '—';
  
  // Remove all non-digit characters
  const cleaned = expiry.replace(/\D/g, '');
  
  // Format as MM/YY or MM/YYYY
  const match = cleaned.match(/^(\d{1,2})(\d{2}(?:\d{2})?)$/);
  
  if (match) {
    return `${match[1].padStart(2, '0')}/${match[2]}`;
  }
  
  // Return original if format doesn't match
  return expiry;
};

// Alias for backward compatibility
export const formatCurrency = formatMoney;
