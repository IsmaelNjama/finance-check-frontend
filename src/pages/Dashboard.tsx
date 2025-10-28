import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useFinance } from '../contexts/FinanceContext'
import SummaryCards from '../components/SummaryCards'
import ChartContainer from '../components/ChartContainer'
import RecentActivity from '../components/RecentActivity'
import { Button } from '../components/ui/Button'

const Dashboard: React.FC = () => {
  const { state: authState } = useAuth()
  const { state } = useFinance()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Simulate loading state for better UX
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  // Error boundary simulation
  useEffect(() => {
    try {
      // Validate that required data is available
      if (!state) {
        throw new Error('Finance data is not available')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      setIsLoading(false)
    }
  }, [state])

  const handleRefresh = () => {
    setIsLoading(true)
    setError(null)
    
    // Simulate refresh
    setTimeout(() => {
      setIsLoading(false)
    }, 1000)
  }

  const LoadingSpinner = () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  )

  const ErrorState = () => (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-800 mb-2">Something went wrong</h3>
        <p className="text-sm text-gray-600 mb-4">{error}</p>
        <Button onClick={handleRefresh} variant="primary">
          Try Again
        </Button>
      </div>
    </div>
  )

  const EmptyState = () => {
    const hasAnyData = 
      state.expenses.length > 0 || 
      state.savings.length > 0 || 
      state.loans.length > 0 || 
      state.familyRequests.length > 0

    if (hasAnyData) return null

    return (
      <div className="text-center py-12 bg-gradient-to-br from-primary-50 to-success-50 rounded-2xl border border-primary-100">
        <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Welcome to Your Finance Tracker!</h3>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Start managing your finances across Israel and Malawi by adding your first financial record.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="primary" size="lg" onClick={() => console.log('Navigate to expenses')}>
            Add Your First Expense
          </Button>
          <Button variant="outline" size="lg" onClick={() => console.log('Navigate to savings')}>
            Record Savings
          </Button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ErrorState />
        </div>
      </div>
    )
  }

  return (
    <div className="space-mobile animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex-responsive sm:items-center sm:justify-between">
          <div className="flex-1 min-w-0">
            <h1 className="text-responsive-2xl font-bold text-gray-900">
              Welcome back, {authState.user?.name || 'User'}! 👋
            </h1>
            <p className="text-responsive-sm text-gray-600 mt-2">
              Here's an overview of your financial situation across Israel and Malawi
            </p>
          </div>
          
          <div className="mt-4 sm:mt-0 flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
              className="hidden sm:inline-flex"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </Button>
            
            <div className="text-xs sm:text-sm text-gray-500 hidden md:block">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-mobile">
          {/* Empty state check */}
          <EmptyState />
          
          {/* Summary Cards */}
          <section>
            <SummaryCards />
          </section>

          {/* Charts and Recent Activity Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-mobile">
            {/* Charts - Takes up 2 columns on xl screens */}
            <div className="xl:col-span-2">
              <ChartContainer />
            </div>
            
            {/* Recent Activity - Takes up 1 column on xl screens */}
            <div className="xl:col-span-1">
              <RecentActivity limit={8} />
            </div>
          </div>

          {/* Additional insights section */}
          <section className="bg-white rounded-2xl border border-gray-200 p-mobile shadow-sm hover:shadow-md transition-shadow duration-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2 text-primary-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
              </svg>
              Financial Insights
            </h3>
            <div className="grid-responsive">
              <div className="text-center p-mobile bg-primary-50 rounded-xl border border-primary-100 hover:bg-primary-100 transition-colors duration-200">
                <div className="text-2xl sm:text-3xl font-bold text-primary-600 mb-2">
                  {state.expenses.length + state.savings.length + state.loans.length + state.familyRequests.length}
                </div>
                <div className="text-responsive-xs text-gray-600 font-medium">Total Records</div>
              </div>
              
              <div className="text-center p-mobile bg-success-50 rounded-xl border border-success-100 hover:bg-success-100 transition-colors duration-200">
                <div className="text-2xl sm:text-3xl font-bold text-success-600 mb-2">
                  {state.expenses.filter(e => e.country === 'Israel').length + 
                   state.savings.filter(s => s.country === 'Israel').length}
                </div>
                <div className="text-responsive-xs text-gray-600 font-medium">🇮🇱 Israel Records</div>
              </div>
              
              <div className="text-center p-mobile bg-warning-50 rounded-xl border border-warning-100 hover:bg-warning-100 transition-colors duration-200">
                <div className="text-2xl sm:text-3xl font-bold text-warning-600 mb-2">
                  {state.expenses.filter(e => e.country === 'Malawi').length + 
                   state.savings.filter(s => s.country === 'Malawi').length}
                </div>
                <div className="text-responsive-xs text-gray-600 font-medium">🇲🇼 Malawi Records</div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default Dashboard