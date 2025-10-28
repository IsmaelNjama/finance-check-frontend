import React, { useState, useMemo } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { Loan, Country } from '../types';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Modal } from './ui/Modal';
import { LoanForm } from './LoanForm';
import { COUNTRIES } from '../constants';
import { formatCurrency, formatDate } from '../utils/financeUtils';

interface LoanListProps {
  selectedCountry?: Country | 'All';
}

type SortField = 'date' | 'amount' | 'description' | 'creditor' | 'dueDate' | 'currentBalance' | 'interestRate';
type SortOrder = 'asc' | 'desc';

const LoanList: React.FC<LoanListProps> = ({ selectedCountry = 'All' }) => {
  const { state, deleteLoan, updateLoan } = useFinance();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);

  // Filter and sort loans
  const filteredAndSortedLoans = useMemo(() => {
    let filtered = state.loans;

    // Filter by country
    if (selectedCountry !== 'All') {
      filtered = filtered.filter(loan => loan.country === selectedCountry);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(loan =>
        loan.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loan.creditor.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort loans
    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'date' || sortField === 'dueDate') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (sortField === 'amount' || sortField === 'currentBalance' || sortField === 'interestRate') {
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
  }, [state.loans, selectedCountry, searchTerm, sortField, sortOrder]);

  // Calculate totals by country
  const totalsByCountry = useMemo(() => {
    const totals: Record<Country, { originalAmount: number; currentBalance: number; totalPaid: number }> = {
      Israel: { originalAmount: 0, currentBalance: 0, totalPaid: 0 },
      Malawi: { originalAmount: 0, currentBalance: 0, totalPaid: 0 }
    };
    
    filteredAndSortedLoans.forEach(loan => {
      totals[loan.country].originalAmount += loan.originalAmount;
      totals[loan.country].currentBalance += loan.currentBalance;
      totals[loan.country].totalPaid += (loan.originalAmount - loan.currentBalance);
    });

    return totals;
  }, [filteredAndSortedLoans]);

  const handleEdit = (loan: Loan) => {
    setEditingLoan(loan);
    setIsFormOpen(true);
  };

  const handleDelete = (loanId: string) => {
    if (window.confirm('Are you sure you want to delete this loan record?')) {
      deleteLoan(loanId);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingLoan(null);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handlePayment = (loan: Loan) => {
    setSelectedLoan(loan);
    setPaymentAmount(0);
    setPaymentModalOpen(true);
  };

  const handlePaymentSubmit = () => {
    if (selectedLoan && paymentAmount > 0) {
      const newBalance = Math.max(0, selectedLoan.currentBalance - paymentAmount);
      updateLoan(selectedLoan.id, { currentBalance: newBalance });
      setPaymentModalOpen(false);
      setSelectedLoan(null);
      setPaymentAmount(0);
    }
  };

  const handlePaymentCancel = () => {
    setPaymentModalOpen(false);
    setSelectedLoan(null);
    setPaymentAmount(0);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return (
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    
    return sortOrder === 'asc' ? (
      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  const getLoanStatus = (loan: Loan) => {
    const today = new Date();
    const dueDate = new Date(loan.dueDate);
    const isOverdue = dueDate < today && loan.currentBalance > 0;
    const isPaidOff = loan.currentBalance === 0;
    
    if (isPaidOff) {
      return { status: 'Paid Off', color: 'bg-green-100 text-green-800' };
    } else if (isOverdue) {
      return { status: 'Overdue', color: 'bg-red-100 text-red-800' };
    } else {
      return { status: 'Active', color: 'bg-yellow-100 text-yellow-800' };
    }
  };

  const getPaymentProgress = (loan: Loan) => {
    const paidAmount = loan.originalAmount - loan.currentBalance;
    const percentage = (paidAmount / loan.originalAmount) * 100;
    return Math.min(100, Math.max(0, percentage));
  };

  return (
    <div className="space-y-6">
      {/* Header with totals */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Loans & Debts {selectedCountry !== 'All' && `- ${selectedCountry}`}
        </h2>
        
        {/* Country totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {COUNTRIES.map(country => (
            <div key={country} className="bg-red-50 rounded-lg p-4">
              <div className="text-sm text-red-700 font-medium">{country} Totals</div>
              
              <div className="mt-2 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-red-600">Current Balance:</span>
                  <span className="font-bold text-red-900">
                    {formatCurrency(totalsByCountry[country].currentBalance, country)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-red-600">Original Amount:</span>
                  <span className="font-medium text-red-800">
                    {formatCurrency(totalsByCountry[country].originalAmount, country)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-red-600">Total Paid:</span>
                  <span className="font-medium text-green-700">
                    {formatCurrency(totalsByCountry[country].totalPaid, country)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={() => setIsFormOpen(true)} className="bg-red-600 hover:bg-red-700">
          Add New Loan
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-medium text-gray-900">Filters & Search</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Search"
              type="text"
              placeholder="Search loans by description or creditor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => setSearchTerm('')}
              >
                Clear Search
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loans List */}
      <div className="space-y-4">
        {/* Sort Headers */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700">
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-red-600"
              onClick={() => handleSort('description')}
            >
              <span>Description</span>
              {getSortIcon('description')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-red-600"
              onClick={() => handleSort('creditor')}
            >
              <span>Creditor</span>
              {getSortIcon('creditor')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-red-600"
              onClick={() => handleSort('currentBalance')}
            >
              <span>Balance</span>
              {getSortIcon('currentBalance')}
            </button>
            
            <button
              className="col-span-1 flex items-center space-x-1 hover:text-red-600"
              onClick={() => handleSort('interestRate')}
            >
              <span>Rate</span>
              {getSortIcon('interestRate')}
            </button>
            
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-red-600"
              onClick={() => handleSort('dueDate')}
            >
              <span>Due Date</span>
              {getSortIcon('dueDate')}
            </button>
            
            <div className="col-span-1 text-center">Status</div>
            <div className="col-span-2 text-center">Actions</div>
          </div>
        </div>

        {/* Loan Items */}
        {filteredAndSortedLoans.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No loans found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          filteredAndSortedLoans.map((loan) => {
            const loanStatus = getLoanStatus(loan);
            const paymentProgress = getPaymentProgress(loan);
            
            return (
              <Card key={loan.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-2">
                      <div className="font-medium text-gray-900">{loan.description}</div>
                      <div className="text-sm text-gray-500">{loan.country}</div>
                    </div>
                    
                    <div className="col-span-2">
                      <div className="font-medium text-gray-900">{loan.creditor}</div>
                    </div>
                    
                    <div className="col-span-2">
                      <div className="font-semibold text-red-700">
                        {formatCurrency(loan.currentBalance, loan.country)}
                      </div>
                      <div className="text-xs text-gray-500">
                        of {formatCurrency(loan.originalAmount, loan.country)}
                      </div>
                      {/* Payment Progress Bar */}
                      <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${paymentProgress}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="col-span-1">
                      <div className="text-sm font-medium text-gray-900">
                        {loan.interestRate.toFixed(2)}%
                      </div>
                    </div>
                    
                    <div className="col-span-2">
                      <div className="text-sm text-gray-900">{formatDate(loan.dueDate)}</div>
                      <div className="text-xs text-gray-500">
                        {formatDate(loan.date)} (started)
                      </div>
                    </div>
                    
                    <div className="col-span-1">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${loanStatus.color}`}>
                        {loanStatus.status}
                      </span>
                    </div>
                    
                    <div className="col-span-2 flex justify-center space-x-1">
                      {loan.currentBalance > 0 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePayment(loan)}
                          className="text-green-600 border-green-300 hover:bg-green-50"
                        >
                          Pay
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(loan)}
                        className="p-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(loan.id)}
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
            );
          })
        )}
      </div>

      {/* Loan Form Modal */}
      <LoanForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        initialData={editingLoan || undefined}
        mode={editingLoan ? 'edit' : 'create'}
        loanId={editingLoan?.id}
      />

      {/* Payment Modal */}
      <Modal
        isOpen={paymentModalOpen}
        onClose={handlePaymentCancel}
        title="Make Payment"
        size="sm"
      >
        {selectedLoan && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900">{selectedLoan.description}</h4>
              <p className="text-sm text-gray-600">Creditor: {selectedLoan.creditor}</p>
              <p className="text-sm text-gray-600">
                Current Balance: {formatCurrency(selectedLoan.currentBalance, selectedLoan.country)}
              </p>
            </div>
            
            <Input
              label={`Payment Amount (${selectedLoan.country === 'Israel' ? '₪' : 'MK'})`}
              type="number"
              step="0.01"
              min="0"
              max={selectedLoan.currentBalance}
              placeholder="0.00"
              value={paymentAmount || ''}
              onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
              helperText={`Maximum: ${formatCurrency(selectedLoan.currentBalance, selectedLoan.country)}`}
            />
            
            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handlePaymentCancel}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handlePaymentSubmit}
                disabled={paymentAmount <= 0 || paymentAmount > selectedLoan.currentBalance}
                className="bg-green-600 hover:bg-green-700"
              >
                Make Payment
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export { LoanList };