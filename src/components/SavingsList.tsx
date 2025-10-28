import React, { useState, useMemo } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { Savings, Country } from '../types';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { Input } from './ui/Input';
import { SavingsForm } from './SavingsForm';
import { COUNTRIES, SAVINGS_TYPES, ACCOUNT_TYPES } from '../constants';
import { formatCurrency, formatDate } from '../utils/financeUtils';

interface SavingsListProps {
  selectedCountry?: Country | 'All';
}

type SortField = 'date' | 'amount' | 'description' | 'type' | 'accountType';
type SortOrder = 'asc' | 'desc';

const SavingsList: React.FC<SavingsListProps> = ({ selectedCountry = 'All' }) => {
  const { state, deleteSavings } = useFinance();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSavings, setEditingSavings] = useState<Savings | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterAccountType, setFilterAccountType] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Filter and sort savings
  const filteredAndSortedSavings = useMemo(() => {
    let filtered = state.savings;

    // Filter by country
    if (selectedCountry !== 'All') {
      filtered = filtered.filter(savings => savings.country === selectedCountry);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(savings =>
        savings.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(savings => savings.type === filterType);
    }

    // Filter by account type
    if (filterAccountType !== 'all') {
      filtered = filtered.filter(savings => savings.accountType === filterAccountType);
    }

    // Sort savings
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
  }, [state.savings, selectedCountry, searchTerm, filterType, filterAccountType, sortField, sortOrder]);

  // Calculate totals by country
  const totalsByCountry = useMemo(() => {
    const totals: Record<Country, number> = { Israel: 0, Malawi: 0 };
    
    filteredAndSortedSavings.forEach(savings => {
      totals[savings.country] += savings.amount;
    });

    return totals;
  }, [filteredAndSortedSavings]);

  // Calculate totals by type
  const totalsByType = useMemo(() => {
    const totals: Record<string, Record<Country, number>> = {
      savings: { Israel: 0, Malawi: 0 },
      emergency: { Israel: 0, Malawi: 0 }
    };
    
    filteredAndSortedSavings.forEach(savings => {
      totals[savings.type][savings.country] += savings.amount;
    });

    return totals;
  }, [filteredAndSortedSavings]);

  const handleEdit = (savings: Savings) => {
    setEditingSavings(savings);
    setIsFormOpen(true);
  };

  const handleDelete = (savingsId: string) => {
    if (window.confirm('Are you sure you want to delete this savings record?')) {
      deleteSavings(savingsId);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingSavings(null);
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
    ...SAVINGS_TYPES.map(type => ({
      value: type,
      label: type === 'savings' ? 'Savings' : 'Emergency Fund'
    }))
  ];

  const accountTypeOptions = [
    { value: 'all', label: 'All Account Types' },
    ...ACCOUNT_TYPES.map(accountType => ({
      value: accountType,
      label: accountType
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
      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with totals */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Savings & Emergency Funds {selectedCountry !== 'All' && `- ${selectedCountry}`}
        </h2>
        
        {/* Country totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {COUNTRIES.map(country => (
            <div key={country} className="bg-green-50 rounded-lg p-4">
              <div className="text-sm text-green-700 font-medium">{country} Total</div>
              <div className="text-2xl font-bold text-green-900">
                {formatCurrency(totalsByCountry[country], country)}
              </div>
              
              {/* Breakdown by type */}
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-green-600">Savings:</span>
                  <span className="font-medium text-green-800">
                    {formatCurrency(totalsByType.savings[country], country)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-green-600">Emergency:</span>
                  <span className="font-medium text-green-800">
                    {formatCurrency(totalsByType.emergency[country], country)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={() => setIsFormOpen(true)} className="bg-green-600 hover:bg-green-700">
          Add New Savings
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
              placeholder="Search savings..."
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
              label="Account Type"
              options={accountTypeOptions}
              value={filterAccountType}
              onChange={(e) => setFilterAccountType(e.target.value)}
            />

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setFilterType('all');
                  setFilterAccountType('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Savings List */}
      <div className="space-y-4">
        {/* Sort Headers */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700">
            <button
              className="col-span-3 flex items-center space-x-1 hover:text-green-600"
              onClick={() => handleSort('description')}
            >
              <span>Description</span>
              {getSortIcon('description')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-green-600"
              onClick={() => handleSort('amount')}
            >
              <span>Amount</span>
              {getSortIcon('amount')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-green-600"
              onClick={() => handleSort('type')}
            >
              <span>Type</span>
              {getSortIcon('type')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-green-600"
              onClick={() => handleSort('accountType')}
            >
              <span>Account Type</span>
              {getSortIcon('accountType')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-green-600"
              onClick={() => handleSort('date')}
            >
              <span>Date</span>
              {getSortIcon('date')}
            </button>
            
            <div className="col-span-1 text-center">Actions</div>
          </div>
        </div>

        {/* Savings Items */}
        {filteredAndSortedSavings.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No savings records found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          filteredAndSortedSavings.map((savings) => (
            <Card key={savings.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3">
                    <div className="font-medium text-gray-900">{savings.description}</div>
                    <div className="text-sm text-gray-500">{savings.country}</div>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="font-semibold text-green-700">
                      {formatCurrency(savings.amount, savings.country)}
                    </div>
                  </div>
                  
                  <div className="col-span-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      savings.type === 'savings' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {savings.type === 'savings' ? 'Savings' : 'Emergency'}
                    </span>
                  </div>
                  
                  <div className="col-span-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {savings.accountType}
                    </span>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="text-sm text-gray-900">{formatDate(savings.date)}</div>
                  </div>
                  
                  <div className="col-span-1 flex justify-center space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(savings)}
                      className="p-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(savings.id)}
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

      {/* Savings Form Modal */}
      <SavingsForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        initialData={editingSavings || undefined}
        mode={editingSavings ? 'edit' : 'create'}
        savingsId={editingSavings?.id}
      />
    </div>
  );
};

export { SavingsList };