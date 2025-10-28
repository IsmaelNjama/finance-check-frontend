import { 
  Expense, 
  Savings, 
  Loan, 
  FamilyRequest, 
  Country,
  BaseFinancialRecord 
} from '../types'

// Financial calculation utilities
export const calculateTotalExpenses = (expenses: Expense[], country?: Country): number => {
  return expenses
    .filter(expense => !country || expense.country === country)
    .reduce((total, expense) => total + expense.amount, 0)
}

export const calculateTotalSavings = (savings: Savings[], country?: Country): number => {
  return savings
    .filter(saving => !country || saving.country === country)
    .reduce((total, saving) => total + saving.amount, 0)
}

export const calculateTotalLoans = (loans: Loan[], country?: Country): number => {
  return loans
    .filter(loan => !country || loan.country === country)
    .reduce((total, loan) => total + loan.currentBalance, 0)
}

export const calculateTotalRequests = (requests: FamilyRequest[], country?: Country, status?: 'pending' | 'fulfilled'): number => {
  return requests
    .filter(request => (!country || request.country === country) && (!status || request.status === status))
    .reduce((total, request) => total + request.amount, 0)
}

export const calculateNetWorth = (
  savings: Savings[], 
  loans: Loan[], 
  country?: Country
): number => {
  const totalSavings = calculateTotalSavings(savings, country)
  const totalLoans = calculateTotalLoans(loans, country)
  return totalSavings - totalLoans
}

// Summary calculations by country
export const getFinancialSummaryByCountry = (
  expenses: Expense[],
  savings: Savings[],
  loans: Loan[],
  requests: FamilyRequest[]
) => {
  const countries: Country[] = ['Israel', 'Malawi']
  
  return countries.map(country => ({
    country,
    totalExpenses: calculateTotalExpenses(expenses, country),
    totalSavings: calculateTotalSavings(savings, country),
    totalLoans: calculateTotalLoans(loans, country),
    pendingRequests: calculateTotalRequests(requests, country, 'pending'),
    fulfilledRequests: calculateTotalRequests(requests, country, 'fulfilled'),
    netWorth: calculateNetWorth(savings, loans, country)
  }))
}

// Filtering utilities
export const filterByCountry = <T extends BaseFinancialRecord>(
  records: T[], 
  country: Country | 'All'
): T[] => {
  if (country === 'All') return records
  return records.filter(record => record.country === country)
}

export const filterByDateRange = <T extends BaseFinancialRecord>(
  records: T[], 
  startDate: Date, 
  endDate: Date
): T[] => {
  return records.filter(record => {
    const recordDate = new Date(record.date)
    return recordDate >= startDate && recordDate <= endDate
  })
}

export const filterExpensesByType = (
  expenses: Expense[], 
  type: 'bill' | 'utility' | 'purchase'
): Expense[] => {
  return expenses.filter(expense => expense.type === type)
}

export const filterExpensesByCategory = (
  expenses: Expense[], 
  category: string
): Expense[] => {
  return expenses.filter(expense => expense.category === category)
}

export const filterSavingsByType = (
  savings: Savings[], 
  type: 'savings' | 'emergency'
): Savings[] => {
  return savings.filter(saving => saving.type === type)
}

export const filterLoansByCreditor = (
  loans: Loan[], 
  creditor: string
): Loan[] => {
  return loans.filter(loan => 
    loan.creditor.toLowerCase().includes(creditor.toLowerCase())
  )
}

export const filterRequestsByStatus = (
  requests: FamilyRequest[], 
  status: 'pending' | 'fulfilled'
): FamilyRequest[] => {
  return requests.filter(request => request.status === status)
}

// Sorting utilities
export const sortByDate = <T extends BaseFinancialRecord>(
  records: T[], 
  order: 'asc' | 'desc' = 'desc'
): T[] => {
  return [...records].sort((a, b) => {
    const dateA = new Date(a.date).getTime()
    const dateB = new Date(b.date).getTime()
    return order === 'asc' ? dateA - dateB : dateB - dateA
  })
}

export const sortByAmount = <T extends BaseFinancialRecord>(
  records: T[], 
  order: 'asc' | 'desc' = 'desc'
): T[] => {
  return [...records].sort((a, b) => {
    return order === 'asc' ? a.amount - b.amount : b.amount - a.amount
  })
}

export const sortByCountry = <T extends BaseFinancialRecord>(
  records: T[], 
  order: 'asc' | 'desc' = 'asc'
): T[] => {
  return [...records].sort((a, b) => {
    const comparison = a.country.localeCompare(b.country)
    return order === 'asc' ? comparison : -comparison
  })
}

// Search utilities
export const searchRecords = <T extends BaseFinancialRecord>(
  records: T[], 
  searchTerm: string
): T[] => {
  const term = searchTerm.toLowerCase().trim()
  if (!term) return records
  
  return records.filter(record => 
    record.description.toLowerCase().includes(term) ||
    record.country.toLowerCase().includes(term)
  )
}

export const searchExpenses = (expenses: Expense[], searchTerm: string): Expense[] => {
  const term = searchTerm.toLowerCase().trim()
  if (!term) return expenses
  
  return expenses.filter(expense => 
    expense.description.toLowerCase().includes(term) ||
    expense.category.toLowerCase().includes(term) ||
    expense.type.toLowerCase().includes(term) ||
    expense.country.toLowerCase().includes(term)
  )
}

export const searchLoans = (loans: Loan[], searchTerm: string): Loan[] => {
  const term = searchTerm.toLowerCase().trim()
  if (!term) return loans
  
  return loans.filter(loan => 
    loan.description.toLowerCase().includes(term) ||
    loan.creditor.toLowerCase().includes(term) ||
    loan.country.toLowerCase().includes(term)
  )
}

export const searchFamilyRequests = (requests: FamilyRequest[], searchTerm: string): FamilyRequest[] => {
  const term = searchTerm.toLowerCase().trim()
  if (!term) return requests
  
  return requests.filter(request => 
    request.description.toLowerCase().includes(term) ||
    request.requesterName.toLowerCase().includes(term) ||
    request.purpose.toLowerCase().includes(term) ||
    request.country.toLowerCase().includes(term)
  )
}

// Data validation and sanitization utilities
export const sanitizeString = (input: string): string => {
  return input.trim().replace(/\s+/g, ' ')
}

export const validateAmount = (amount: number): boolean => {
  return typeof amount === 'number' && amount > 0 && isFinite(amount)
}

export const validateDate = (date: Date): boolean => {
  return date instanceof Date && !isNaN(date.getTime())
}

export const validateInterestRate = (rate: number): boolean => {
  return typeof rate === 'number' && rate >= 0 && rate <= 100 && isFinite(rate)
}

// Recent activity utilities
export const getRecentActivity = (
  expenses: Expense[],
  savings: Savings[],
  loans: Loan[],
  requests: FamilyRequest[],
  limit: number = 10
): Array<BaseFinancialRecord & { type: 'expense' | 'savings' | 'loan' | 'request' }> => {
  const allRecords = [
    ...expenses.map(e => ({ ...e, type: 'expense' as const })),
    ...savings.map(s => ({ ...s, type: 'savings' as const })),
    ...loans.map(l => ({ ...l, type: 'loan' as const })),
    ...requests.map(r => ({ ...r, type: 'request' as const }))
  ]
  
  return sortByDate(allRecords, 'desc').slice(0, limit)
}

// Category analysis utilities
export const getExpensesByCategory = (expenses: Expense[]): Record<string, number> => {
  return expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount
    return acc
  }, {} as Record<string, number>)
}

export const getTopExpenseCategories = (
  expenses: Expense[], 
  limit: number = 5
): Array<{ category: string; amount: number; percentage: number }> => {
  const categoryTotals = getExpensesByCategory(expenses)
  const totalExpenses = calculateTotalExpenses(expenses)
  
  return Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit)
}

// Monthly analysis utilities
export const getMonthlyExpenses = (expenses: Expense[]): Record<string, number> => {
  return expenses.reduce((acc, expense) => {
    const monthKey = new Date(expense.date).toISOString().slice(0, 7) // YYYY-MM format
    acc[monthKey] = (acc[monthKey] || 0) + expense.amount
    return acc
  }, {} as Record<string, number>)
}

export const getMonthlySavings = (savings: Savings[]): Record<string, number> => {
  return savings.reduce((acc, saving) => {
    const monthKey = new Date(saving.date).toISOString().slice(0, 7) // YYYY-MM format
    acc[monthKey] = (acc[monthKey] || 0) + saving.amount
    return acc
  }, {} as Record<string, number>)
}

// Currency formatting utilities
export const formatCurrency = (amount: number, country: Country): string => {
  const currencySymbols = {
    Israel: '₪',
    Malawi: 'MK'
  }
  
  const symbol = currencySymbols[country]
  return `${symbol}${amount.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`
}

// Date utilities
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const getDateRangePresets = () => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  return {
    today: {
      start: today,
      end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1)
    },
    thisWeek: {
      start: new Date(today.getTime() - (today.getDay() * 24 * 60 * 60 * 1000)),
      end: now
    },
    thisMonth: {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: now
    },
    last30Days: {
      start: new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000)),
      end: now
    },
    last90Days: {
      start: new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000)),
      end: now
    },
    thisYear: {
      start: new Date(now.getFullYear(), 0, 1),
      end: now
    }
  }
}