import React, { useState, useMemo } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { Expense, Country } from '../types';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { Input } from './ui/Input';
import { ExpenseForm } from './ExpenseForm';
import { COUNTRIES, EXPENSE_TYPES, EXPENSE_CATEGORIES } from '../constants';
import { formatCurrency, formatDate } from '../utils/financeUtils';

interface ExpenseListProps {
  selectedCountry?: Country | 'All';
}

type SortField = 'date' | 'amount' | 'description' | 'type' | 'category';
type SortOrder = 'asc' | 'desc';

const ExpenseList: React.FC<ExpenseListProps> = ({ selectedCountry = 'All' }) => {
  const { state, deleteExpense } = useFinance();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Filter and sort expenses
  const filteredAndSortedExpenses = useMemo(() => {
    let filtered = state.expenses;

    // Filter by country
    if (selectedCountry !== 'All') {
      filtered = filtered.filter(expense => expense.country === selectedCountry);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(expense =>
        expense.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(expense => expense.type === filterType);
    }

    // Filter by category
    if (filterCategory !== 'all') {
      filtered = filtered.filter(expense => expense.category === filterCategory);
    }

    // Sort expenses
    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'date') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (sortField === 'amount') {
        aValue = Number(aValue);
        bValue = Number(bValue);
      } else {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [state.expenses, selectedCountry, searchTerm, filterType, filterCategory, sortField, sortOrder]);

  // Calculate totals by country
  const totalsByCountry = useMemo(() => {
    const totals: Record<Country, number> = { Israel: 0, Malawi: 0 };
    
    filteredAndSortedExpenses.forEach(expense => {
      totals[expense.country] += expense.amount;
    });

    return totals;
  }, [filteredAndSortedExpenses]);

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleDelete = (expenseId: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      deleteExpense(expenseId);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingExpense(null);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Create filter options
  const typeOptions = [
    { value: 'all', label: 'All Types' },
    ...EXPENSE_TYPES.map(type => ({
      value: type,
      label: type.charAt(0).toUpperCase() + type.slice(1)
    }))
  ];

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    ...EXPENSE_CATEGORIES.map(category => ({
      value: category,
      label: category
    }))
  ];

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return (
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    
    return sortOrder === 'asc' ? (
      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with totals */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Expenses {selectedCountry !== 'All' && `- ${selectedCountry}`}
        </h2>
        
        {/* Country totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {COUNTRIES.map(country => (
            <div key={country} className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">{country} Total</div>
              <div className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalsByCountry[country], country)}
              </div>
            </div>
          ))}
        </div>

        <Button onClick={() => setIsFormOpen(true)}>
          Add New Expense
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-medium text-gray-900">Filters & Search</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              label="Search"
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            
            <Select
              label="Type"
              options={typeOptions}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            />
            
            <Select
              label="Category"
              options={categoryOptions}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            />

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setFilterType('all');
                  setFilterCategory('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expenses List */}
      <div className="space-y-4">
        {/* Sort Headers */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700">
            <button
              className="col-span-3 flex items-center space-x-1 hover:text-blue-600"
              onClick={() => handleSort('description')}
            >
              <span>Description</span>
              {getSortIcon('description')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-blue-600"
              onClick={() => handleSort('amount')}
            >
              <span>Amount</span>
              {getSortIcon('amount')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-blue-600"
              onClick={() => handleSort('type')}
            >
              <span>Type</span>
              {getSortIcon('type')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-blue-600"
              onClick={() => handleSort('category')}
            >
              <span>Category</span>
              {getSortIcon('category')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-blue-600"
              onClick={() => handleSort('date')}
            >
              <span>Date</span>
              {getSortIcon('date')}
            </button>
            
            <div className="col-span-1 text-center">Actions</div>
          </div>
        </div>

        {/* Expense Items */}
        {filteredAndSortedExpenses.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No expenses found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          filteredAndSortedExpenses.map((expense) => (
            <Card key={expense.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3">
                    <div className="font-medium text-gray-900">{expense.description}</div>
                    <div className="text-sm text-gray-500">{expense.country}</div>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="font-semibold text-gray-900">
                      {formatCurrency(expense.amount, expense.country)}
                    </div>
                  </div>
                  
                  <div className="col-span-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {expense.type.charAt(0).toUpperCase() + expense.type.slice(1)}
                    </span>
                  </div>
                  
                  <div className="col-span-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {expense.category}
                    </span>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="text-sm text-gray-900">{formatDate(expense.date)}</div>
                  </div>
                  
                  <div className="col-span-1 flex justify-center space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(expense)}
                      className="p-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(expense.id)}
                      className="p-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Expense Form Modal */}
      <ExpenseForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        initialData={editingExpense || undefined}
        mode={editingExpense ? 'edit' : 'create'}
        expenseId={editingExpense?.id}
      />
    </div>
  );
};

export { ExpenseList };