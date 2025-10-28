import React, { useState, lazy, Suspense } from 'react';
import { LoanList } from '../components/LoanList';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

// Lazy load the form component
const LoanForm = lazy(() => import('../components/LoanForm').then(module => ({ default: module.LoanForm })));

const Loans: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Loans & Debts</h1>
          <p className="text-gray-600">Track your loans, debts, and payment schedules</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          Add Loan
        </Button>
      </div>

      {/* Loan List */}
      <LoanList />

      {/* Add Loan Form Modal */}
      {isFormOpen && (
        <Suspense fallback={<LoadingSpinner />}>
          <LoanForm
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            mode="create"
          />
        </Suspense>
      )}
    </div>
  );
};

export default Loans;