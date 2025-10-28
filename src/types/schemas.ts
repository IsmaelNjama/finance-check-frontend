import { z } from 'zod'
import { EXPENSE_TYPES, SAVINGS_TYPES, REQUEST_STATUSES, EXPENSE_CATEGORIES, ACCOUNT_TYPES } from '../constants'

// Base schemas
export const CountrySchema = z.enum(['Israel', 'Malawi'])

export const UserSchema = z.object({
  id: z.string().min(1, 'User ID is required'),
  email: z.string().email('Invalid email format'),
  name: z.string().min(1, 'Name is required'),
  createdAt: z.date()
})

export const BaseFinancialRecordSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  country: CountrySchema,
  date: z.date(),
  createdAt: z.date(),
  updatedAt: z.date()
})

// Financial record schemas
export const ExpenseSchema = BaseFinancialRecordSchema.extend({
  type: z.enum(EXPENSE_TYPES),
  category: z.enum(EXPENSE_CATEGORIES)
})

export const SavingsSchema = BaseFinancialRecordSchema.extend({
  type: z.enum(SAVINGS_TYPES),
  accountType: z.enum(ACCOUNT_TYPES)
})

export const LoanSchema = BaseFinancialRecordSchema.extend({
  creditor: z.string().min(1, 'Creditor name is required'),
  interestRate: z.number().min(0, 'Interest rate cannot be negative').max(100, 'Interest rate cannot exceed 100%'),
  dueDate: z.date(),
  currentBalance: z.number().min(0, 'Current balance cannot be negative'),
  originalAmount: z.number().positive('Original amount must be positive')
})

export const FamilyRequestSchema = BaseFinancialRecordSchema.extend({
  requesterName: z.string().min(1, 'Requester name is required'),
  purpose: z.string().min(1, 'Purpose is required'),
  status: z.enum(REQUEST_STATUSES)
})

// Application state schema
export const AppStateSchema = z.object({
  user: UserSchema.nullable(),
  expenses: z.array(ExpenseSchema),
  savings: z.array(SavingsSchema),
  loans: z.array(LoanSchema),
  familyRequests: z.array(FamilyRequestSchema),
  selectedCountry: z.union([CountrySchema, z.literal('All')]),
  dateRange: z.object({
    start: z.date(),
    end: z.date()
  })
})

// Form input schemas (for creating new records)
export const ExpenseInputSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  country: CountrySchema,
  date: z.date(),
  type: z.enum(EXPENSE_TYPES),
  category: z.enum(EXPENSE_CATEGORIES)
})

export const SavingsInputSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  country: CountrySchema,
  date: z.date(),
  type: z.enum(SAVINGS_TYPES),
  accountType: z.enum(ACCOUNT_TYPES)
})

export const LoanInputSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  country: CountrySchema,
  date: z.date(),
  creditor: z.string().min(1, 'Creditor name is required'),
  interestRate: z.number().min(0, 'Interest rate cannot be negative').max(100, 'Interest rate cannot exceed 100%'),
  dueDate: z.date()
})

export const FamilyRequestInputSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  country: CountrySchema,
  date: z.date(),
  requesterName: z.string().min(1, 'Requester name is required'),
  purpose: z.string().min(1, 'Purpose is required'),
  status: z.enum(REQUEST_STATUSES).default('pending')
})

// Login form schema
export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

// Type inference from schemas
export type UserInput = z.infer<typeof UserSchema>
export type ExpenseInput = z.infer<typeof ExpenseInputSchema>
export type SavingsInput = z.infer<typeof SavingsInputSchema>
export type LoanInput = z.infer<typeof LoanInputSchema>
export type FamilyRequestInput = z.infer<typeof FamilyRequestInputSchema>
export type LoginInput = z.infer<typeof LoginSchema>