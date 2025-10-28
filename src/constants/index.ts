// Application constants

export const COUNTRIES = ['Israel', 'Malawi'] as const

export const EXPENSE_TYPES = ['bill', 'utility', 'purchase'] as const

export const SAVINGS_TYPES = ['savings', 'emergency'] as const

export const REQUEST_STATUSES = ['pending', 'fulfilled'] as const

export const EXPENSE_CATEGORIES = [
  'Housing',
  'Transportation',
  'Food',
  'Utilities',
  'Healthcare',
  'Entertainment',
  'Shopping',
  'Other'
] as const

export const ACCOUNT_TYPES = [
  'Checking Account',
  'Savings Account',
  'Investment Account',
  'Cash',
  'Other'
] as const

// Storage keys for localStorage
export const STORAGE_KEYS = {
  USER: 'finance_tracker_user',
  EXPENSES: 'finance_tracker_expenses',
  SAVINGS: 'finance_tracker_savings',
  LOANS: 'finance_tracker_loans',
  FAMILY_REQUESTS: 'finance_tracker_family_requests',
  APP_STATE: 'finance_tracker_app_state'
} as const

// Default values
export const DEFAULT_DATE_RANGE = {
  DAYS_BACK: 30
} as const

// Currency symbols by country
export const CURRENCY_SYMBOLS = {
  Israel: '₪',
  Malawi: 'MK'
} as const

// Form field limits
export const FIELD_LIMITS = {
  DESCRIPTION_MAX_LENGTH: 200,
  NAME_MAX_LENGTH: 100,
  PURPOSE_MAX_LENGTH: 150
} as const