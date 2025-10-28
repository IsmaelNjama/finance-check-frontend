import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { 
  AppState, 
  Expense, 
  Savings, 
  Loan, 
  FamilyRequest,
  ExpenseInput,
  SavingsInput,
  LoanInput,
  FamilyRequestInput,
  Country
} from '../types'
import { STORAGE_KEYS } from '../constants'

// Action types for the reducer
type FinanceAction =
  | { type: 'SET_INITIAL_STATE'; payload: AppState }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: { id: string; expense: Partial<Expense> } }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'ADD_SAVINGS'; payload: Savings }
  | { type: 'UPDATE_SAVINGS'; payload: { id: string; savings: Partial<Savings> } }
  | { type: 'DELETE_SAVINGS'; payload: string }
  | { type: 'ADD_LOAN'; payload: Loan }
  | { type: 'UPDATE_LOAN'; payload: { id: string; loan: Partial<Loan> } }
  | { type: 'DELETE_LOAN'; payload: string }
  | { type: 'ADD_FAMILY_REQUEST'; payload: FamilyRequest }
  | { type: 'UPDATE_FAMILY_REQUEST'; payload: { id: string; request: Partial<FamilyRequest> } }
  | { type: 'DELETE_FAMILY_REQUEST'; payload: string }
  | { type: 'SET_SELECTED_COUNTRY'; payload: Country | 'All' }
  | { type: 'SET_DATE_RANGE'; payload: { start: Date; end: Date } }

// Context interface
interface FinanceContextType {
  state: AppState
  // Expense operations
  addExpense: (expense: ExpenseInput) => void
  updateExpense: (id: string, expense: Partial<Expense>) => void
  deleteExpense: (id: string) => void
  // Savings operations
  addSavings: (savings: SavingsInput) => void
  updateSavings: (id: string, savings: Partial<Savings>) => void
  deleteSavings: (id: string) => void
  // Loan operations
  addLoan: (loan: LoanInput) => void
  updateLoan: (id: string, loan: Partial<Loan>) => void
  deleteLoan: (id: string) => void
  // Family request operations
  addFamilyRequest: (request: FamilyRequestInput) => void
  updateFamilyRequest: (id: string, request: Partial<FamilyRequest>) => void
  deleteFamilyRequest: (id: string) => void
  // Filter operations
  setSelectedCountry: (country: Country | 'All') => void
  setDateRange: (start: Date, end: Date) => void
}

// Initial state
const initialState: AppState = {
  user: null,
  expenses: [],
  savings: [],
  loans: [],
  familyRequests: [],
  selectedCountry: 'All',
  dateRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    end: new Date()
  }
}

// Reducer function
const financeReducer = (state: AppState, action: FinanceAction): AppState => {
  switch (action.type) {
    case 'SET_INITIAL_STATE':
      return action.payload

    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [...state.expenses, action.payload]
      }

    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.id === action.payload.id
            ? { ...expense, ...action.payload.expense, updatedAt: new Date() }
            : expense
        )
      }

    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.id !== action.payload)
      }

    case 'ADD_SAVINGS':
      return {
        ...state,
        savings: [...state.savings, action.payload]
      }

    case 'UPDATE_SAVINGS':
      return {
        ...state,
        savings: state.savings.map(savings =>
          savings.id === action.payload.id
            ? { ...savings, ...action.payload.savings, updatedAt: new Date() }
            : savings
        )
      }

    case 'DELETE_SAVINGS':
      return {
        ...state,
        savings: state.savings.filter(savings => savings.id !== action.payload)
      }

    case 'ADD_LOAN':
      return {
        ...state,
        loans: [...state.loans, action.payload]
      }

    case 'UPDATE_LOAN':
      return {
        ...state,
        loans: state.loans.map(loan =>
          loan.id === action.payload.id
            ? { ...loan, ...action.payload.loan, updatedAt: new Date() }
            : loan
        )
      }

    case 'DELETE_LOAN':
      return {
        ...state,
        loans: state.loans.filter(loan => loan.id !== action.payload)
      }

    case 'ADD_FAMILY_REQUEST':
      return {
        ...state,
        familyRequests: [...state.familyRequests, action.payload]
      }

    case 'UPDATE_FAMILY_REQUEST':
      return {
        ...state,
        familyRequests: state.familyRequests.map(request =>
          request.id === action.payload.id
            ? { ...request, ...action.payload.request, updatedAt: new Date() }
            : request
        )
      }

    case 'DELETE_FAMILY_REQUEST':
      return {
        ...state,
        familyRequests: state.familyRequests.filter(request => request.id !== action.payload)
      }

    case 'SET_SELECTED_COUNTRY':
      return {
        ...state,
        selectedCountry: action.payload
      }

    case 'SET_DATE_RANGE':
      return {
        ...state,
        dateRange: action.payload
      }

    default:
      return state
  }
}

// Create context
const FinanceContext = createContext<FinanceContextType | undefined>(undefined)

// Utility functions for localStorage
const saveToLocalStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data, (_, value) => {
      // Handle Date objects
      if (value instanceof Date) {
        return value.toISOString()
      }
      return value
    }))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}

const loadFromLocalStorage = (key: string) => {
  try {
    const item = localStorage.getItem(key)
    if (item) {
      return JSON.parse(item, (_, value) => {
        // Handle Date strings
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
          return new Date(value)
        }
        return value
      })
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error)
  }
  return null
}

// Generate unique ID
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Provider component
interface FinanceProviderProps {
  children: ReactNode
}

export const FinanceProvider: React.FC<FinanceProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(financeReducer, initialState)

  // Load initial state from localStorage on mount
  useEffect(() => {
    const savedState = loadFromLocalStorage(STORAGE_KEYS.APP_STATE)
    if (savedState) {
      dispatch({ type: 'SET_INITIAL_STATE', payload: savedState })
    }
  }, [])

  // Save state to localStorage whenever it changes
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.APP_STATE, state)
  }, [state])

  // Expense operations
  const addExpense = (expenseInput: ExpenseInput) => {
    const now = new Date()
    const expense: Expense = {
      ...expenseInput,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    dispatch({ type: 'ADD_EXPENSE', payload: expense })
  }

  const updateExpense = (id: string, expense: Partial<Expense>) => {
    dispatch({ type: 'UPDATE_EXPENSE', payload: { id, expense } })
  }

  const deleteExpense = (id: string) => {
    dispatch({ type: 'DELETE_EXPENSE', payload: id })
  }

  // Savings operations
  const addSavings = (savingsInput: SavingsInput) => {
    const now = new Date()
    const savings: Savings = {
      ...savingsInput,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    dispatch({ type: 'ADD_SAVINGS', payload: savings })
  }

  const updateSavings = (id: string, savings: Partial<Savings>) => {
    dispatch({ type: 'UPDATE_SAVINGS', payload: { id, savings } })
  }

  const deleteSavings = (id: string) => {
    dispatch({ type: 'DELETE_SAVINGS', payload: id })
  }

  // Loan operations
  const addLoan = (loanInput: LoanInput) => {
    const now = new Date()
    const loan: Loan = {
      ...loanInput,
      id: generateId(),
      currentBalance: loanInput.amount, // Initially, current balance equals original amount
      originalAmount: loanInput.amount,
      createdAt: now,
      updatedAt: now
    }
    dispatch({ type: 'ADD_LOAN', payload: loan })
  }

  const updateLoan = (id: string, loan: Partial<Loan>) => {
    dispatch({ type: 'UPDATE_LOAN', payload: { id, loan } })
  }

  const deleteLoan = (id: string) => {
    dispatch({ type: 'DELETE_LOAN', payload: id })
  }

  // Family request operations
  const addFamilyRequest = (requestInput: FamilyRequestInput) => {
    const now = new Date()
    const request: FamilyRequest = {
      ...requestInput,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    dispatch({ type: 'ADD_FAMILY_REQUEST', payload: request })
  }

  const updateFamilyRequest = (id: string, request: Partial<FamilyRequest>) => {
    dispatch({ type: 'UPDATE_FAMILY_REQUEST', payload: { id, request } })
  }

  const deleteFamilyRequest = (id: string) => {
    dispatch({ type: 'DELETE_FAMILY_REQUEST', payload: id })
  }

  // Filter operations
  const setSelectedCountry = (country: Country | 'All') => {
    dispatch({ type: 'SET_SELECTED_COUNTRY', payload: country })
  }

  const setDateRange = (start: Date, end: Date) => {
    dispatch({ type: 'SET_DATE_RANGE', payload: { start, end } })
  }

  const contextValue: FinanceContextType = {
    state,
    addExpense,
    updateExpense,
    deleteExpense,
    addSavings,
    updateSavings,
    deleteSavings,
    addLoan,
    updateLoan,
    deleteLoan,
    addFamilyRequest,
    updateFamilyRequest,
    deleteFamilyRequest,
    setSelectedCountry,
    setDateRange
  }

  return (
    <FinanceContext.Provider value={contextValue}>
      {children}
    </FinanceContext.Provider>
  )
}

// Custom hook to use the context
export const useFinance = () => {
  const context = useContext(FinanceContext)
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider')
  }
  return context
}