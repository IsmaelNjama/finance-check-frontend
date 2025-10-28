// TypeScript type definitions

export type Country = 'Israel' | 'Malawi'

// Re-export schemas and validation types
export * from './schemas'

// Re-export type guards and utilities
export * from './guards'

export interface User {
  id: string
  email: string
  name: string
  createdAt: Date
}

export interface BaseFinancialRecord {
  id: string
  amount: number
  description: string
  country: Country
  date: Date
  createdAt: Date
  updatedAt: Date
}

export interface Expense extends BaseFinancialRecord {
  type: 'bill' | 'utility' | 'purchase'
  category: 'Housing' | 'Transportation' | 'Food' | 'Utilities' | 'Healthcare' | 'Entertainment' | 'Shopping' | 'Other'
}

export interface Savings extends BaseFinancialRecord {
  type: 'savings' | 'emergency'
  accountType: 'Checking Account' | 'Savings Account' | 'Investment Account' | 'Cash' | 'Other'
}

export interface Loan extends BaseFinancialRecord {
  creditor: string
  interestRate: number
  dueDate: Date
  currentBalance: number
  originalAmount: number
}

export interface FamilyRequest extends BaseFinancialRecord {
  requesterName: string
  purpose: string
  status: 'pending' | 'fulfilled'
}

export interface AppState {
  user: User | null
  expenses: Expense[]
  savings: Savings[]
  loans: Loan[]
  familyRequests: FamilyRequest[]
  selectedCountry: Country | 'All'
  dateRange: {
    start: Date
    end: Date
  }
}