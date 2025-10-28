import React, { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import { Card, CardHeader, CardContent } from './ui/Card'
import { Button } from './ui/Button'
import { useFinance } from '../contexts/FinanceContext'
import { 
  calculateTotalExpenses, 
  calculateTotalSavings, 
  calculateTotalLoans,
  getExpensesByCategory,
  getMonthlyExpenses,
  getMonthlySavings,
  formatCurrency
} from '../utils/financeUtils'
import { Country } from '../types'

interface ChartContainerProps {
  className?: string
}

type ChartType = 'country-comparison' | 'expense-categories' | 'monthly-trends' | 'financial-overview'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316']

const ChartContainer: React.FC<ChartContainerProps> = ({ className }) => {
  const { state } = useFinance()
  const [activeChart, setActiveChart] = useState<ChartType>('country-comparison')

  // Prepare data for country comparison chart
  const getCountryComparisonData = () => {
    const countries: Country[] = ['Israel', 'Malawi']
    return countries.map(country => ({
      country,
      expenses: calculateTotalExpenses(state.expenses, country),
      savings: calculateTotalSavings(state.savings, country),
      loans: calculateTotalLoans(state.loans, country)
    }))
  }

  // Prepare data for expense categories chart
  const getExpenseCategoriesData = () => {
    const categoryTotals = getExpensesByCategory(state.expenses)
    return Object.entries(categoryTotals).map(([category, amount]) => ({
      category,
      amount,
      percentage: ((amount / calculateTotalExpenses(state.expenses)) * 100).toFixed(1)
    }))
  }

  // Prepare data for monthly trends chart
  const getMonthlyTrendsData = () => {
    const monthlyExpenses = getMonthlyExpenses(state.expenses)
    const monthlySavings = getMonthlySavings(state.savings)
    
    // Get all unique months from both datasets
    const allMonths = new Set([
      ...Object.keys(monthlyExpenses),
      ...Object.keys(monthlySavings)
    ])
    
    return Array.from(allMonths)
      .sort()
      .slice(-6) // Last 6 months
      .map(month => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', { 
          month: 'short', 
          year: 'numeric' 
        }),
        expenses: monthlyExpenses[month] || 0,
        savings: monthlySavings[month] || 0
      }))
  }

  // Prepare data for financial overview pie chart
  const getFinancialOverviewData = () => {
    const totalExpenses = calculateTotalExpenses(state.expenses)
    const totalSavings = calculateTotalSavings(state.savings)
    const totalLoans = calculateTotalLoans(state.loans)
    
    return [
      { name: 'Expenses', value: totalExpenses, color: '#EF4444' },
      { name: 'Savings', value: totalSavings, color: '#10B981' },
      { name: 'Loans', value: totalLoans, color: '#F59E0B' }
    ].filter(item => item.value > 0)
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-800">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey}: ${formatCurrency(entry.value, 'Israel')}`}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const renderChart = () => {
    switch (activeChart) {
      case 'country-comparison':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getCountryComparisonData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="country" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="expenses" fill="#EF4444" name="Expenses" />
              <Bar dataKey="savings" fill="#10B981" name="Savings" />
              <Bar dataKey="loans" fill="#F59E0B" name="Loans" />
            </BarChart>
          </ResponsiveContainer>
        )

      case 'expense-categories':
        const categoryData = getExpenseCategoriesData()
        return categoryData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ category, percentage }) => `${category} (${percentage}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="amount"
              >
                {categoryData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value, 'Israel'), 'Amount']}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500">
            No expense data available
          </div>
        )

      case 'monthly-trends':
        const trendsData = getMonthlyTrendsData()
        return trendsData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="expenses" 
                stroke="#EF4444" 
                strokeWidth={2}
                name="Expenses"
              />
              <Line 
                type="monotone" 
                dataKey="savings" 
                stroke="#10B981" 
                strokeWidth={2}
                name="Savings"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500">
            No monthly data available
          </div>
        )

      case 'financial-overview':
        const overviewData = getFinancialOverviewData()
        return overviewData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={overviewData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${formatCurrency(Number(value), 'Israel')}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {overviewData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value, 'Israel'), 'Amount']}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500">
            No financial data available
          </div>
        )

      default:
        return null
    }
  }

  const getChartTitle = () => {
    switch (activeChart) {
      case 'country-comparison':
        return 'Financial Comparison by Country'
      case 'expense-categories':
        return 'Expenses by Category'
      case 'monthly-trends':
        return 'Monthly Financial Trends'
      case 'financial-overview':
        return 'Financial Overview'
      default:
        return 'Financial Charts'
    }
  }

  const getChartDescription = () => {
    switch (activeChart) {
      case 'country-comparison':
        return 'Compare expenses, savings, and loans across Israel and Malawi'
      case 'expense-categories':
        return 'Breakdown of expenses by category'
      case 'monthly-trends':
        return 'Track your financial trends over the last 6 months'
      case 'financial-overview':
        return 'Overall distribution of your financial data'
      default:
        return ''
    }
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">{getChartTitle()}</h3>
              <p className="text-sm text-gray-600">{getChartDescription()}</p>
            </div>
            
            {/* Chart type selector */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={activeChart === 'country-comparison' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('country-comparison')}
              >
                Countries
              </Button>
              <Button
                variant={activeChart === 'expense-categories' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('expense-categories')}
              >
                Categories
              </Button>
              <Button
                variant={activeChart === 'monthly-trends' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('monthly-trends')}
              >
                Trends
              </Button>
              <Button
                variant={activeChart === 'financial-overview' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('financial-overview')}
              >
                Overview
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="w-full">
            {renderChart()}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ChartContainer