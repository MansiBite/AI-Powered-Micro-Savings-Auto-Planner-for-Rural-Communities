import * as yup from 'yup';
import { CURRENCIES, CurrencyCode } from './currencyUtils';

// Common validation messages
export const VALIDATION_MESSAGES = {
  REQUIRED: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters',
  PASSWORD_NO_NUMBER: 'Password must contain at least one number',
  PASSWORD_NO_UPPERCASE: 'Password must contain at least one uppercase letter',
  PASSWORD_NO_LOWERCASE: 'Password must contain at least one lowercase letter',
  PASSWORD_NO_SPECIAL: 'Password must contain at least one special character',
  PASSWORD_MISMATCH: 'Passwords do not match',
  INVALID_PHONE: 'Please enter a valid phone number',
  INVALID_DATE: 'Please enter a valid date',
  INVALID_AMOUNT: 'Please enter a valid amount',
  INVALID_PERCENTAGE: 'Please enter a valid percentage (0-100)',
  MIN_AMOUNT: (min: number) => `Amount must be at least ${min}`,
  MAX_AMOUNT: (max: number) => `Amount must be less than ${max}`,
  MIN_LENGTH: (length: number) => `Must be at least ${length} characters`,
  MAX_LENGTH: (length: number) => `Must be at most ${length} characters`,
  INVALID_URL: 'Please enter a valid URL',
  INVALID_IP: 'Please enter a valid IP address',
  INVALID_DOMAIN: 'Please enter a valid domain',
  INVALID_SSN: 'Please enter a valid SSN',
  INVALID_ZIP: 'Please enter a valid ZIP code',
  INVALID_CURRENCY: 'Please enter a valid currency amount',
  INVALID_CREDIT_CARD: 'Please enter a valid credit card number',
  INVALID_EXPIRY: 'Please enter a valid expiration date',
  INVALID_CVV: 'Please enter a valid CVV',
  INVALID_ROUTING: 'Please enter a valid routing number',
  INVALID_ACCOUNT: 'Please enter a valid account number',
} as const;

// Common validation rules
export const validationRules = {
  requiredString: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  optionalString: yup.string(),
  email: yup
    .string()
    .email(VALIDATION_MESSAGES.INVALID_EMAIL)
    .required(VALIDATION_MESSAGES.REQUIRED),
  password: yup
    .string()
    .min(8, VALIDATION_MESSAGES.PASSWORD_TOO_SHORT)
    .matches(/[0-9]/, VALIDATION_MESSAGES.PASSWORD_NO_NUMBER)
    .matches(/[a-z]/, VALIDATION_MESSAGES.PASSWORD_NO_LOWERCASE)
    .matches(/[A-Z]/, VALIDATION_MESSAGES.PASSWORD_NO_UPPERCASE)
    .matches(/[^a-zA-Z0-9]/, VALIDATION_MESSAGES.PASSWORD_NO_SPECIAL)
    .required(VALIDATION_MESSAGES.REQUIRED),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), null], VALIDATION_MESSAGES.PASSWORD_MISMATCH)
    .required(VALIDATION_MESSAGES.REQUIRED),
  phone: yup
    .string()
    .matches(
      /^\+?[1-9]\d{1,14}$/,
      VALIDATION_MESSAGES.INVALID_PHONE
    ),
  date: yup
    .date()
    .typeError(VALIDATION_MESSAGES.INVALID_DATE)
    .required(VALIDATION_MESSAGES.REQUIRED),
  amount: (currency: CurrencyCode = 'INR') => {
    const precision = CURRENCIES[currency]?.precision ?? 2;
    const max = 10 ** (15 - precision);
    const min = -max;
    
    return yup
      .number()
      .typeError(VALIDATION_MESSAGES.INVALID_AMOUNT)
      .min(min, VALIDATION_MESSAGES.MIN_AMOUNT(formatCurrency(min, currency)))
      .max(max, VALIDATION_MESSAGES.MAX_AMOUNT(formatCurrency(max, currency)))
      .test(
        'decimal',
        `Must have no more than ${precision} decimal places`,
        (value) => {
          if (value === undefined || value === null) return true;
          const decimalPlaces = (value.toString().split('.')[1] || '').length;
          return decimalPlaces <= precision;
        }
      )
      .required(VALIDATION_MESSAGES.REQUIRED);
  },
  percentage: yup
    .number()
    .typeError(VALIDATION_MESSAGES.INVALID_PERCENTAGE)
    .min(0, 'Percentage must be at least 0')
    .max(100, 'Percentage cannot exceed 100')
    .required(VALIDATION_MESSAGES.REQUIRED),
  url: yup
    .string()
    .url(VALIDATION_MESSAGES.INVALID_URL)
    .required(VALIDATION_MESSAGES.REQUIRED),
  ip: yup
    .string()
    .matches(
      /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
      VALIDATION_MESSAGES.INVALID_IP
    ),
  domain: yup
    .string()
    .matches(
      /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i,
      VALIDATION_MESSAGES.INVALID_DOMAIN
    ),
  ssn: yup
    .string()
    .matches(
      /^\d{3}-\d{2}-\d{4}$/,
      VALIDATION_MESSAGES.INVALID_SSN
    ),
  zip: yup
    .string()
    .matches(
      /^\d{5}(-\d{4})?$/,
      VALIDATION_MESSAGES.INVALID_ZIP
    ),
  currency: (currency: CurrencyCode = 'INR') => {
    const precision = CURRENCIES[currency]?.precision ?? 2;
    const max = 10 ** (15 - precision);
    const min = -max;
    
    return yup
      .number()
      .typeError(VALIDATION_MESSAGES.INVALID_CURRENCY)
      .min(min, VALIDATION_MESSAGES.MIN_AMOUNT(formatCurrency(min, currency)))
      .max(max, VALIDATION_MESSAGES.MAX_AMOUNT(formatCurrency(max, currency)))
      .test(
        'decimal',
        `Must have no more than ${precision} decimal places`,
        (value) => {
          if (value === undefined || value === null) return true;
          const decimalPlaces = (value.toString().split('.')[1] || '').length;
          return decimalPlaces <= precision;
        }
      )
      .required(VALIDATION_MESSAGES.REQUIRED);
  },
  creditCard: yup
    .string()
    .matches(
      /^\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}$/,
      VALIDATION_MESSAGES.INVALID_CREDIT_CARD
    ),
  expiry: yup
    .string()
    .matches(
      /^(0[1-9]|1[0-2])\/\d{2}$/,
      VALIDATION_MESSAGES.INVALID_EXPIRY
    ),
  cvv: yup
    .string()
    .matches(
      /^\d{3,4}$/,
      VALIDATION_MESSAGES.INVALID_CVV
    ),
  routing: yup
    .string()
    .matches(
      /^\d{9}$/,
      VALIDATION_MESSAGES.INVALID_ROUTING
    ),
  account: yup
    .string()
    .min(4, 'Account number must be at least 4 digits')
    .max(17, 'Account number cannot exceed 17 digits')
    .matches(
      /^\d+$/,
      'Account number can only contain numbers'
    ),
};

// Common form schemas
export const formSchemas = {
  login: yup.object().shape({
    email: validationRules.email,
    password: validationRules.requiredString,
    rememberMe: yup.boolean(),
  }),
  
  register: yup.object().shape({
    firstName: validationRules.requiredString,
    lastName: validationRules.requiredString,
    email: validationRules.email,
    phone: validationRules.phone.required(VALIDATION_MESSAGES.REQUIRED),
    password: validationRules.password,
    confirmPassword: validationRules.confirmPassword,
    acceptTerms: yup.boolean().oneOf([true], 'You must accept the terms and conditions'),
  }),
  
  forgotPassword: yup.object().shape({
    email: validationRules.email,
  }),
  
  resetPassword: yup.object().shape({
    password: validationRules.password,
    confirmPassword: validationRules.confirmPassword,
  }),
  
  profile: yup.object().shape({
    firstName: validationRules.requiredString,
    lastName: validationRules.requiredString,
    email: validationRules.email,
    phone: validationRules.phone,
    dateOfBirth: validationRules.date,
    gender: yup.string().oneOf(['male', 'female', 'other', 'prefer_not_to_say']),
    address: yup.object().shape({
      street: yup.string(),
      city: yup.string(),
      state: yup.string(),
      country: yup.string(),
      postalCode: yup.string(),
    }),
  }),
  
  changePassword: yup.object().shape({
    currentPassword: validationRules.requiredString,
    newPassword: validationRules.password,
    confirmNewPassword: yup
      .string()
      .oneOf([yup.ref('newPassword'), null], 'Passwords must match')
      .required(VALIDATION_MESSAGES.REQUIRED),
  }),
  
  investment: (currency: CurrencyCode = 'INR') => yup.object().shape({
    type: validationRules.requiredString.oneOf([
      'stocks',
      'mutual_funds',
      'fixed_deposits',
      'bonds',
      'etfs',
      'gold',
      'real_estate',
      'other',
    ]),
    name: validationRules.requiredString,
    amount: validationRules.amount(currency),
    units: yup.number().min(0.00000001, 'Must be greater than 0').required(),
    purchaseDate: validationRules.date,
    currentValue: yup.number().min(0, 'Must be 0 or more').optional(),
    notes: yup.string(),
  }),
  
  goal: yup.object().shape({
    name: validationRules.requiredString,
    targetAmount: validationRules.amount('INR'),
    targetDate: validationRules.date,
    monthlyContribution: validationRules.amount('INR'),
    riskLevel: yup.string().oneOf(['low', 'medium', 'high']).required(),
    description: yup.string(),
  }),
  
  transaction: (currency: CurrencyCode = 'INR') => yup.object().shape({
    type: yup.string().oneOf(['buy', 'sell', 'dividend', 'interest', 'fee', 'other']).required(),
    amount: validationRules.amount(currency),
    date: validationRules.date,
    investmentId: yup.string().when('type', {
      is: (type: string) => ['buy', 'sell'].includes(type),
      then: yup.string().required('Investment is required for buy/sell transactions'),
      otherwise: yup.string(),
    }),
    units: yup.number().when('type', {
      is: (type: string) => ['buy', 'sell'].includes(type),
      then: yup.number().min(0.00000001, 'Must be greater than 0').required(),
      otherwise: yup.number(),
    }),
    pricePerUnit: yup.number().when('type', {
      is: (type: string) => ['buy', 'sell'].includes(type),
      then: yup.number().min(0.00000001, 'Must be greater than 0').required(),
      otherwise: yup.number(),
    }),
    category: yup.string(),
    description: yup.string(),
  }),
};

// Helper function to format currency with validation
export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const formatter = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  // Handle cases where the currency might not be supported
  try {
    return formatter.format(amount);
  } catch (error) {
    // Fallback to basic formatting if the currency is not supported
    return `${CURRENCIES[currency]?.symbol || ''}${amount.toFixed(2)}`;
  }
}
