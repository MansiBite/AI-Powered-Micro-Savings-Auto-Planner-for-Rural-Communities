import { format, parse } from 'date-fns';

// Supported currencies with their symbols and formatting options
export const CURRENCIES = {
  USD: {
    symbol: '$',
    name: 'US Dollar',
    precision: 2,
    format: (amount: number, includeSymbol: boolean = true): string => {
      const value = amount.toLocaleString('en-US', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return includeSymbol ? `$${value}` : value;
    },
  },
  INR: {
    symbol: '₹',
    name: 'Indian Rupee',
    precision: 2,
    format: (amount: number, includeSymbol: boolean = true): string => {
      const value = amount.toLocaleString('en-IN', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return includeSymbol ? `₹${value}` : value;
    },
  },
  EUR: {
    symbol: '€',
    name: 'Euro',
    precision: 2,
    format: (amount: number, includeSymbol: boolean = true): string => {
      const value = amount.toLocaleString('en-EU', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return includeSymbol ? `€${value}` : value;
    },
  },
  GBP: {
    symbol: '£',
    name: 'British Pound',
    precision: 2,
    format: (amount: number, includeSymbol: boolean = true): string => {
      const value = amount.toLocaleString('en-GB', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return includeSymbol ? `£${value}` : value;
    },
  },
  JPY: {
    symbol: '¥',
    name: 'Japanese Yen',
    precision: 0,
    format: (amount: number, includeSymbol: boolean = true): string => {
      const value = amount.toLocaleString('ja-JP', {
        style: 'decimal',
        maximumFractionDigits: 0,
      });
      return includeSymbol ? `¥${value}` : value;
    },
  },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

/**
 * Format a monetary amount with the specified currency
 * @param amount The amount to format
 * @param currency The currency code (default: 'INR')
 * @param includeSymbol Whether to include the currency symbol (default: true)
 * @returns Formatted currency string
 */
export const formatCurrency = (
  amount: number,
  currency: CurrencyCode = 'INR',
  includeSymbol: boolean = true
): string => {
  const currencyInfo = CURRENCIES[currency] || CURRENCIES.INR;
  return currencyInfo.format(amount, includeSymbol);
};

/**
 * Format a number as a percentage
 * @param value The value to format (0-1 for fractions, 1-100 for percentages)
 * @param isFraction Whether the input is a fraction (0-1) or a percentage (0-100)
 * @param decimals Number of decimal places to show (default: 2)
 * @returns Formatted percentage string
 */
export const formatPercentage = (
  value: number,
  isFraction: boolean = true,
  decimals: number = 2
): string => {
  const percentage = isFraction ? value * 100 : value;
  return `${percentage.toFixed(decimals)}%`;
};

/**
 * Calculate compound interest
 * @param principal Initial investment amount
 * @param rate Annual interest rate (as a decimal, e.g., 0.05 for 5%)
 * @param time Time in years
 * @param compoundFrequency Number of times interest is compounded per year (default: 1 for annually)
 * @returns Object with total amount and interest earned
 */
export const calculateCompoundInterest = (
  principal: number,
  rate: number,
  time: number,
  compoundFrequency: number = 1
): { total: number; interest: number } => {
  const amount = principal * Math.pow(1 + rate / compoundFrequency, compoundFrequency * time);
  return {
    total: amount,
    interest: amount - principal,
  };
};

/**
 * Calculate simple interest
 * @param principal Initial investment amount
 * @param rate Annual interest rate (as a decimal)
 * @param time Time in years
 * @returns Object with total amount and interest earned
 */
export const calculateSimpleInterest = (
  principal: number,
  rate: number,
  time: number
): { total: number; interest: number } => {
  const interest = principal * rate * time;
  return {
    total: principal + interest,
    interest,
  };
};

/**
 * Calculate the future value of a series of regular investments
 * @param payment Regular investment amount
 * @param rate Annual interest rate (as a decimal)
 * @param periods Number of periods
 * @param paymentAtBeginning Whether payments are made at the beginning of each period
 * @returns Future value of the investment
 */
export const calculateFutureValue = (
  payment: number,
  rate: number,
  periods: number,
  paymentAtBeginning: boolean = false
): number => {
  if (rate === 0) {
    return payment * periods;
  }
  
  const factor = Math.pow(1 + rate, periods);
  const futureValue = payment * ((factor - 1) / rate);
  
  if (paymentAtBeginning) {
    return futureValue * (1 + rate);
  }
  
  return futureValue;
};

/**
 * Calculate the present value of a future amount
 * @param futureValue Future value
 * @param rate Discount rate (as a decimal)
 * @param periods Number of periods
 * @returns Present value
 */
export const calculatePresentValue = (
  futureValue: number,
  rate: number,
  periods: number
): number => {
  return futureValue / Math.pow(1 + rate, periods);
};

/**
 * Calculate the number of periods required to reach a financial goal
 * @param futureValue Future value goal
 * @param payment Regular payment amount
 * @param rate Interest rate per period (as a decimal)
 * @returns Number of periods required
 */
export const calculatePeriodsToReachGoal = (
  futureValue: number,
  payment: number,
  rate: number
): number => {
  if (rate === 0) {
    return futureValue / payment;
  }
  
  return Math.log((futureValue * rate) / payment + 1) / Math.log(1 + rate);
};

/**
 * Calculate the required payment to reach a future value goal
 * @param futureValue Future value goal
 * @param rate Interest rate per period (as a decimal)
 * @param periods Number of periods
 * @returns Required payment amount
 */
export const calculateRequiredPayment = (
  futureValue: number,
  rate: number,
  periods: number
): number => {
  if (rate === 0) {
    return futureValue / periods;
  }
  
  return (futureValue * rate) / (Math.pow(1 + rate, periods) - 1);
};

/**
 * Format a large number with K, M, B, T suffixes
 * @param num The number to format
 * @param decimals Number of decimal places to show
 * @returns Formatted number string
 */
export const formatLargeNumber = (num: number, decimals: number = 1): string => {
  if (Math.abs(num) >= 1e12) {
    return `${(num / 1e12).toFixed(decimals)}T`;
  }
  if (Math.abs(num) >= 1e9) {
    return `${(num / 1e9).toFixed(decimals)}B`;
  }
  if (Math.abs(num) >= 1e6) {
    return `${(num / 1e6).toFixed(decimals)}M`;
  }
  if (Math.abs(num) >= 1e3) {
    return `${(num / 1e3).toFixed(decimals)}K`;
  }
  return num.toString();
};

/**
 * Calculate the annualized return given start and end values and time period
 * @param startValue Initial investment amount
 * @param endValue Final value
 * @param years Time period in years
 * @returns Annualized return as a decimal (e.g., 0.05 for 5%)
 */
export const calculateAnnualizedReturn = (
  startValue: number,
  endValue: number,
  years: number
): number => {
  if (startValue <= 0 || years <= 0) return 0;
  return Math.pow(endValue / startValue, 1 / years) - 1;
};

/**
 * Calculate the compound annual growth rate (CAGR)
 * @param values Array of values over time (must have at least 2 values)
 * @param years Time period in years
 * @returns CAGR as a decimal (e.g., 0.1 for 10%)
 */
export const calculateCAGR = (values: number[], years: number): number => {
  if (values.length < 2 || years <= 0) return 0;
  const startValue = values[0];
  const endValue = values[values.length - 1];
  return calculateAnnualizedReturn(startValue, endValue, years);
};

/**
 * Calculate the internal rate of return (IRR) using the Newton-Raphson method
 * @param cashFlows Array of cash flows (initial investment should be negative)
 * @param guess Initial guess for the rate (default: 0.1 for 10%)
 * @param maxIterations Maximum number of iterations (default: 100)
 * @param tolerance Tolerance for convergence (default: 1e-6)
 * @returns Internal rate of return as a decimal, or null if no solution found
 */
export const calculateIRR = (
  cashFlows: number[],
  guess: number = 0.1,
  maxIterations: number = 100,
  tolerance: number = 1e-6
): number | null => {
  if (cashFlows.length < 2) return null;
  
  let x = guess;
  let xNew = x;
  let iteration = 0;
  let cont = true;
  
  while (cont) {
    // Calculate function value and its derivative
    let fx = 0;
    let dfx = 0;
    
    for (let t = 0; t < cashFlows.length; t++) {
      const cf = cashFlows[t];
      const denom = Math.pow(1 + x, t);
      fx += cf / denom;
      dfx -= (t * cf) / (denom * (1 + x));
    }
    
    // Newton-Raphson update
    xNew = x - fx / dfx;
    
    // Check for convergence
    if (Math.abs(xNew - x) < tolerance || iteration >= maxIterations) {
      cont = false;
    }
    
    x = xNew;
    iteration++;
  }
  
  // Check if the solution is valid
  if (isFinite(x) && x > -1) {
    return x;
  }
  
  return null;
};
