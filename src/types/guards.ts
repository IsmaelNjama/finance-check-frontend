import type { Country, User, Expense, Savings, Loan, FamilyRequest } from './index'

// Type guards for runtime type checking
export const isCountry = (value: unknown): value is Country => {
  return typeof value === 'string' && (value === 'Israel' || value === 'Malawi')
}

export const isUser = (value: unknown): value is User => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'email' in value &&
    'name' in value &&
    'createdAt' in value
  )
}

export const isExpense = (value: unknown): value is Expense => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'amount' in value &&
    'type' in value &&
    'category' in value &&
    'country' in value
  )
}

export const isSavings = (value: unknown): value is Savings => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'amount' in value &&
    'type' in value &&
    'accountType' in value &&
    'country' in value
  )
}

export const isLoan = (value: unknown): value is Loan => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'amount' in value &&
    'creditor' in value &&
    'interestRate' in value &&
    'currentBalance' in value &&
    'country' in value
  )
}

export const isFamilyRequest = (value: unknown): value is FamilyRequest => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'amount' in value &&
    'requesterName' in value &&
    'purpose' in value &&
    'status' in value &&
    'country' in value
  )
}

// Utility function to check if a date is valid
export const isValidDate = (date: unknown): date is Date => {
  return date instanceof Date && !isNaN(date.getTime())
}

// Utility function to safely parse numbers
export const parseNumber = (value: unknown): number | null => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value)
    return isNaN(parsed) ? null : parsed
  }
  return null
}