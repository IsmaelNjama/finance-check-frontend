import React, { useState } from 'react'
import { Card, CardHeader, CardContent } from './ui/Card'
import { Button } from './ui/Button'
import { Select } from './ui/Select'
import { useFinance } from '../contexts/FinanceContext'
import { 
  getRecentActivity,
  filterByCountry,
  filterByDateRange,
  formatCurrency,
  formatDate,
  getDateRangePresets
} from '../utils/financeUtils'
import { Country, BaseFinancialRecord } from '../types'

interface RecentActivityProps {
  className?: string
  limit?: number
}

type ActivityRecord = BaseFinancialRecord & { 
  type: 'expense' | 'savings' | 'loan' | 'request' 
}

type DateRangePreset = 'today' | 'thisWeek' | 'thisMonth' | 'last30Days' | 'last90Days' | 'thisYear'

const RecentActivity: React.FC<RecentActivityProps> = ({ className, limit = 10 }) => {
  const { state } = useFinance()
  const [selectedCountry, setSelectedCountry] = useState<Country | 'All'>('All')
  const [selectedDateRange, setSelectedDateRange] = useState<DateRangePreset>('last30Days')
  
  const dateRangePresets = getDateRangePresets()

  // Get filtered recent activity
  const getFilteredActivity = (): ActivityRecord[] => {
    let activities = getRecentActivity(
      state.expenses,
      state.savings,
      state.loans,
      state.familyRequests,
      limit * 2 // Get more records initially for better filtering
    )

    // Apply country filter
    if (selectedCountry !== 'All') {
      activities = filterByCountry(activities, selectedCountry)
    }

    // Apply date range filter
    const dateRange = dateRangePresets[selectedDateRange]
    activities = filterByDateRange(activities, dateRange.start, dateRange.end)

    return activities.slice(0, limit)
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'expense':
        return (
          <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
            </svg>
          </div>
        )
      case 'savings':
        return (
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
            </svg>
          </div>
        )
      case 'loan':
        return (
          <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </div>
        )
      case 'request':
        return (
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
            </svg>
          </div>
        )
      default:
        return (
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 104 0 2 2 0 00-4 0zm6 0a2 2 0 104 0 2 2 0 00-4 0z" clipRule="evenodd" />
            </svg>
          </div>
        )
    }
  }

  const getActivityTypeLabel = (type: string) => {
    switch (type) {
      case 'expense':
        return 'Expense'
      case 'savings':
        return 'Savings'
      case 'loan':
        return 'Loan'
      case 'request':
        return 'Request'
      default:
        return 'Activity'
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'expense':
        return 'text-red-600'
      case 'savings':
        return 'text-green-600'
      case 'loan':
        return 'text-yellow-600'
      case 'request':
        return 'text-blue-600'
      default:
        return 'text-gray-600'
    }
  }

  const activities = getFilteredActivity()

  const handleQuickAction = (action: string) => {
    // These would typically navigate to the respective forms
    // For now, we'll just log the action
    console.log(`Quick action: ${action}`)
    // In a real implementation, you might use React Router to navigate:
    // navigate(`/${action}`)
  }

  return (
    <div className={className}>
      <Card className="overflow-visible">
        <CardHeader className="overflow-visible">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
              <p className="text-sm text-gray-600">Your latest financial transactions</p>
            </div>
            
            {/* Quick action buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction('expenses')}
              >
                + Expense
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction('savings')}
              >
                + Savings
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction('loans')}
              >
                + Loan
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction('requests')}
              >
                + Request
              </Button>
            </div>
          </div>
          
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4 relative z-10">
            {/* Country filter */}
            <div className="flex-1 min-w-0 relative">
              <Select
                label="Country"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value as Country | 'All')}
                options={[
                  { value: 'All', label: 'All Countries' },
                  { value: 'Israel', label: 'Israel' },
                  { value: 'Malawi', label: 'Malawi' }
                ]}
                className="text-sm relative z-20"
              />
            </div>
            
            {/* Date range filter */}
            <div className="flex-1 min-w-0 relative">
              <Select
                label="Period"
                value={selectedDateRange}
                onChange={(e) => setSelectedDateRange(e.target.value as DateRangePreset)}
                options={[
                  { value: 'today', label: 'Today' },
                  { value: 'thisWeek', label: 'This Week' },
                  { value: 'thisMonth', label: 'This Month' },
                  { value: 'last30Days', label: 'Last 30 Days' },
                  { value: 'last90Days', label: 'Last 90 Days' },
                  { value: 'thisYear', label: 'This Year' }
                ]}
                className="text-sm relative z-20"
              />
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {activities.length > 0 ? (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {getActivityIcon(activity.type)}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full bg-white ${getActivityColor(activity.type)}`}>
                          {getActivityTypeLabel(activity.type)}
                        </span>
                        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
                          {activity.country}
                        </span>
                      </div>
                      <span className={`font-semibold ${getActivityColor(activity.type)}`}>
                        {formatCurrency(activity.amount, activity.country)}
                      </span>
                    </div>
                    
                    <p className="text-sm font-medium text-gray-800 mt-1 truncate">
                      {activity.description}
                    </p>
                    
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(activity.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h4 className="text-sm font-medium text-gray-800 mb-2">No recent activity</h4>
              <p className="text-xs text-gray-500 mb-4">
                {selectedCountry !== 'All' || selectedDateRange !== 'last30Days'
                  ? 'No activities found for the selected filters. Try adjusting your filters.'
                  : 'Start by adding your first financial record.'}
              </p>
              <div className="flex justify-center space-x-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleQuickAction('expenses')}
                >
                  Add Expense
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickAction('savings')}
                >
                  Add Savings
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default RecentActivity