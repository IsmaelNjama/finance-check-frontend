import React from 'react'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from './ui/Card'
import { useFinance } from '../contexts/FinanceContext'
import { 
  calculateTotalExpenses, 
  calculateTotalSavings, 
  calculateTotalLoans, 
  calculateTotalRequests,
  calculateNetWorth,
  formatCurrency 
} from '../utils/financeUtils'
import { Country } from '../types'
import { cn } from '../utils/cn'

interface SummaryCardProps {
  title: string
  amount: number
  country: Country
  type: 'positive' | 'negative' | 'neutral'
  subtitle?: string
  icon?: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
}

const SummaryCard: React.FC<SummaryCardProps> = ({ 
  title, 
  amount, 
  country, 
  type, 
  subtitle,
  icon,
  trend
}) => {
  const getColorClasses = () => {
    switch (type) {
      case 'positive':
        return 'status-positive'
      case 'negative':
        return 'status-negative'
      default:
        return 'status-neutral'
    }
  }

  const getDefaultIcon = () => {
    switch (type) {
      case 'positive':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
          </svg>
        )
      case 'negative':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
          </svg>
        )
      default:
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 104 0 2 2 0 00-4 0zm6 0a2 2 0 104 0 2 2 0 00-4 0z" clipRule="evenodd" />
          </svg>
        )
    }
  }

  const TrendIndicator = ({ trend }: { trend: { value: number; isPositive: boolean } }) => (
    <div className={cn(
      'flex items-center text-xs font-medium',
      trend.isPositive ? 'text-success-600' : 'text-danger-600'
    )}>
      <svg 
        className={cn(
          'w-3 h-3 mr-1',
          trend.isPositive ? 'rotate-0' : 'rotate-180'
        )} 
        fill="currentColor" 
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
      </svg>
      {Math.abs(trend.value)}%
    </div>
  )

  return (
    <Card 
      className={cn(
        'border-l-4 transition-all duration-300 ease-in-out',
        'hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]',
        'group cursor-default',
        getColorClasses()
      )}
      interactive={false}
    >
      <CardHeader padding="md">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardDescription className="text-xs font-medium uppercase tracking-wide">
              {title}
            </CardDescription>
            {trend && (
              <div className="mt-1">
                <TrendIndicator trend={trend} />
              </div>
            )}
          </div>
          <div className="flex-shrink-0 ml-3">
            <div className={cn(
              'p-2 rounded-lg transition-transform duration-200',
              'group-hover:scale-110',
              type === 'positive' && 'bg-success-100',
              type === 'negative' && 'bg-danger-100',
              type === 'neutral' && 'bg-primary-100'
            )}>
              {icon || getDefaultIcon()}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent padding="md">
        <div className="space-y-1">
          <CardTitle className={cn(
            'text-2xl sm:text-3xl font-bold transition-colors duration-200',
            'group-hover:scale-105 transform origin-left'
          )}>
            {formatCurrency(amount, country)}
          </CardTitle>
          {subtitle && (
            <CardDescription className="text-xs">
              {subtitle}
            </CardDescription>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

interface CountrySummaryProps {
  country: Country
}

const CountrySummary: React.FC<CountrySummaryProps> = ({ country }) => {
  const { state } = useFinance()
  
  const totalExpenses = calculateTotalExpenses(state.expenses, country)
  const totalSavings = calculateTotalSavings(state.savings, country)
  const totalLoans = calculateTotalLoans(state.loans, country)
  const pendingRequests = calculateTotalRequests(state.familyRequests, country, 'pending')
  const netWorth = calculateNetWorth(state.savings, state.loans, country)

  // Icons for different card types
  const ExpenseIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zM14 6a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h6zM4 14a2 2 0 002 2h8a2 2 0 002-2v-2H4v2z" />
    </svg>
  )

  const SavingsIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zM14 6a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h6zM4 14a2 2 0 002 2h8a2 2 0 002-2v-2H4v2z" clipRule="evenodd" />
    </svg>
  )

  const LoanIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H6zm1 2a1 1 0 000 2h6a1 1 0 100-2H7zm6 7a1 1 0 011 1v3a1 1 0 11-2 0v-3a1 1 0 011-1zm-3 3a1 1 0 100 2h.01a1 1 0 100-2H10zm-4 1a1 1 0 011-1h.01a1 1 0 110 2H7a1 1 0 01-1-1zm1-4a1 1 0 100 2h.01a1 1 0 100-2H7zm2 0a1 1 0 100 2h.01a1 1 0 100-2H9zm2 0a1 1 0 100 2h.01a1 1 0 100-2H11z" clipRule="evenodd" />
    </svg>
  )

  const RequestIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
    </svg>
  )

  const NetWorthIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
  )

  const CountryFlag = ({ country }: { country: Country }) => {
    const flagEmoji = country === 'Israel' ? '🇮🇱' : '🇲🇼'
    return (
      <span className="text-lg" role="img" aria-label={`${country} flag`}>
        {flagEmoji}
      </span>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3">
        <CountryFlag country={country} />
        <h2 className="text-xl font-bold text-gray-900">{country}</h2>
        <div className="flex-1 h-px bg-gradient-to-r from-gray-300 to-transparent"></div>
      </div>
      
      <div className="grid-responsive">
        <SummaryCard
          title="Total Expenses"
          amount={totalExpenses}
          country={country}
          type="negative"
          subtitle="Bills, utilities & purchases"
          icon={<ExpenseIcon />}
        />
        
        <SummaryCard
          title="Total Savings"
          amount={totalSavings}
          country={country}
          type="positive"
          subtitle="Savings & emergency funds"
          icon={<SavingsIcon />}
        />
        
        <SummaryCard
          title="Outstanding Loans"
          amount={totalLoans}
          country={country}
          type="negative"
          subtitle="Current loan balances"
          icon={<LoanIcon />}
        />
        
        <SummaryCard
          title="Pending Requests"
          amount={pendingRequests}
          country={country}
          type="neutral"
          subtitle="Family & friend requests"
          icon={<RequestIcon />}
        />
        
        <SummaryCard
          title="Net Worth"
          amount={netWorth}
          country={country}
          type={netWorth >= 0 ? 'positive' : 'negative'}
          subtitle="Savings minus loans"
          icon={<NetWorthIcon />}
        />
      </div>
    </div>
  )
}

interface SummaryCardsProps {
  className?: string
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ className }) => {
  const { state } = useFinance()
  
  // Calculate overall totals across all countries
  const overallExpenses = calculateTotalExpenses(state.expenses)
  const overallSavings = calculateTotalSavings(state.savings)
  const overallLoans = calculateTotalLoans(state.loans)
  const overallPendingRequests = calculateTotalRequests(state.familyRequests, undefined, 'pending')
  const overallNetWorth = calculateNetWorth(state.savings, state.loans)

  // Icons for overall summary
  const GlobalIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16v-2a2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 00-1.668-1.973z" clipRule="evenodd" />
    </svg>
  )

  return (
    <div className={cn('space-mobile', className)}>
      {/* Overall Summary */}
      <section className="animate-fade-in">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg">
            <GlobalIcon />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Overall Summary</h2>
          <div className="flex-1 h-px bg-gradient-to-r from-gray-300 to-transparent"></div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
          <SummaryCard
            title="Total Expenses"
            amount={overallExpenses}
            country="Israel" // Using Israel for currency formatting, but this represents all countries
            type="negative"
            subtitle="All countries"
          />
          
          <SummaryCard
            title="Total Savings"
            amount={overallSavings}
            country="Israel"
            type="positive"
            subtitle="All countries"
          />
          
          <SummaryCard
            title="Outstanding Loans"
            amount={overallLoans}
            country="Israel"
            type="negative"
            subtitle="All countries"
          />
          
          <SummaryCard
            title="Pending Requests"
            amount={overallPendingRequests}
            country="Israel"
            type="neutral"
            subtitle="All countries"
          />
          
          <SummaryCard
            title="Net Worth"
            amount={overallNetWorth}
            country="Israel"
            type={overallNetWorth >= 0 ? 'positive' : 'negative'}
            subtitle="All countries"
          />
        </div>
      </section>

      {/* Country-specific summaries */}
      <div className="space-mobile">
        <CountrySummary country="Israel" />
        <CountrySummary country="Malawi" />
      </div>
    </div>
  )
}

export default SummaryCards