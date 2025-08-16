import { format, parseISO, formatDistanceToNow, differenceInDays, addMonths, subMonths, isBefore, isAfter, isToday, isThisMonth, isThisYear } from 'date-fns';

// Date formats used throughout the app
export const DATE_FORMATS = {
  // March 15, 2023
  LONG_DATE: 'MMMM d, yyyy',
  // Mar 15, 2023
  MEDIUM_DATE: 'MMM d, yyyy',
  // 03/15/2023
  SHORT_DATE: 'MM/dd/yyyy',
  // 15/03/2023 (for locales that use day first)
  SHORT_DATE_DAY_FIRST: 'dd/MM/yyyy',
  // 2023-03-15 (ISO format, good for inputs)
  ISO_DATE: 'yyyy-MM-dd',
  // 2:30 PM
  SHORT_TIME: 'h:mm a',
  // 2:30:45 PM
  LONG_TIME: 'h:mm:ss a',
  // March 15, 2023, 2:30 PM
  DATE_TIME: 'MMMM d, yyyy, h:mm a',
  // Mar 15, 2:30 PM
  SHORT_DATE_TIME: 'MMM d, h:mm a',
  // Mar 2023
  MONTH_YEAR: 'MMM yyyy',
  // Q1 2023
  QUARTER_YEAR: "QQQ 'Q' yyyy",
  // 2023 (year only)
  YEAR: 'yyyy',
} as const;

/**
 * Format a date string or Date object into a readable string
 * @param date The date to format (string, Date, or timestamp)
 * @param formatStr The format string (use DATE_FORMATS constants)
 * @returns Formatted date string
 */
export const formatDate = (
  date: string | Date | number | null | undefined,
  formatStr: string = DATE_FORMATS.MEDIUM_DATE
): string => {
  if (!date) return '';
  
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : new Date(date);
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

/**
 * Get relative time from now (e.g., "2 hours ago", "in 3 days")
 * @param date The date to compare with now
 * @returns Relative time string
 */
export const getRelativeTime = (date: string | Date | number): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : new Date(date);
    return formatDistanceToNow(dateObj, { addSuffix: true });
  } catch (error) {
    console.error('Error getting relative time:', error);
    return '';
  }
};

/**
 * Calculate the number of days between two dates
 * @param startDate Start date
 * @param endDate End date (defaults to now)
 * @returns Number of days between dates
 */
export const daysBetween = (
  startDate: string | Date,
  endDate: string | Date = new Date()
): number => {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : new Date(startDate);
    const end = typeof endDate === 'string' ? parseISO(endDate) : new Date(endDate);
    return differenceInDays(end, start);
  } catch (error) {
    console.error('Error calculating days between dates:', error);
    return 0;
  }
};

/**
 * Add months to a date
 * @param date The start date
 * @param months Number of months to add (can be negative to subtract)
 * @returns New date with months added
 */
export const addMonthsToDate = (date: string | Date, months: number): Date => {
  const dateObj = typeof date === 'string' ? parseISO(date) : new Date(date);
  return addMonths(dateObj, months);
};

/**
 * Subtract months from a date
 * @param date The start date
 * @param months Number of months to subtract (can be negative to add)
 * @returns New date with months subtracted
 */
export const subtractMonthsFromDate = (date: string | Date, months: number): Date => {
  const dateObj = typeof date === 'string' ? parseISO(date) : new Date(date);
  return subMonths(dateObj, months);
};

/**
 * Check if a date is in the past
 * @param date The date to check
 * @returns True if the date is in the past
 */
export const isPastDate = (date: string | Date): boolean => {
  const dateObj = typeof date === 'string' ? parseISO(date) : new Date(date);
  return isBefore(dateObj, new Date());
};

/**
 * Check if a date is in the future
 * @param date The date to check
 * @returns True if the date is in the future
 */
export const isFutureDate = (date: string | Date): boolean => {
  const dateObj = typeof date === 'string' ? parseISO(date) : new Date(date);
  return isAfter(dateObj, new Date());
};

/**
 * Format a date range (e.g., "Mar 15 - Apr 20, 2023")
 * @param startDate Start date
 * @param endDate End date
 * @returns Formatted date range string
 */
export const formatDateRange = (
  startDate: string | Date,
  endDate: string | Date
): string => {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : new Date(startDate);
    const end = typeof endDate === 'string' ? parseISO(endDate) : new Date(endDate);
    
    if (isToday(end)) {
      return `${formatDate(start)} - Present`;
    }
    
    if (isThisYear(start) && isThisYear(end)) {
      if (isThisMonth(start) && isThisMonth(end)) {
        return `${formatDate(start, 'MMM d')} - ${formatDate(end, 'd, yyyy')}`;
      }
      return `${formatDate(start, 'MMM d')} - ${formatDate(end, 'MMM d, yyyy')}`;
    }
    
    return `${formatDate(start)} - ${formatDate(end)}`;
  } catch (error) {
    console.error('Error formatting date range:', error);
    return '';
  }
};

/**
 * Format a duration in milliseconds to a human-readable string
 * @param ms Duration in milliseconds
 * @returns Formatted duration string (e.g., "2h 30m", "1d 5h", "3m 45s")
 */
export const formatDuration = (ms: number): string => {
  if (ms < 0) return '0s';
  
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  const remainingHours = hours % 24;
  const remainingMinutes = minutes % 60;
  const remainingSeconds = seconds % 60;
  
  const parts = [];
  
  if (days > 0) parts.push(`${days}d`);
  if (remainingHours > 0) parts.push(`${remainingHours}h`);
  if (remainingMinutes > 0 && days === 0) parts.push(`${remainingMinutes}m`);
  if (remainingSeconds > 0 && hours === 0 && days === 0) parts.push(`${remainingSeconds}s`);
  
  return parts.length > 0 ? parts.join(' ') : '0s';
};

/**
 * Get the start and end dates of a month
 * @param date Any date within the target month
 * @returns Object with start and end dates of the month
 */
export const getMonthRange = (date: string | Date = new Date()): { start: Date; end: Date } => {
  const dateObj = typeof date === 'string' ? parseISO(date) : new Date(date);
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();
  
  return {
    start: new Date(year, month, 1),
    end: new Date(year, month + 1, 0, 23, 59, 59, 999),
  };
};

/**
 * Get the start and end dates of a year
 * @param year The target year (defaults to current year)
 * @returns Object with start and end dates of the year
 */
export const getYearRange = (year: number = new Date().getFullYear()) => {
  return {
    start: new Date(year, 0, 1),
    end: new Date(year, 11, 31, 23, 59, 59, 999),
  };
};

/**
 * Check if two dates are the same day
 * @param date1 First date
 * @param date2 Second date
 * @returns True if both dates are on the same day
 */
export const isSameDay = (date1: string | Date, date2: string | Date): boolean => {
  try {
    const d1 = typeof date1 === 'string' ? parseISO(date1) : new Date(date1);
    const d2 = typeof date2 === 'string' ? parseISO(date2) : new Date(date2);
    
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  } catch (error) {
    console.error('Error comparing dates:', error);
    return false;
  }
};
