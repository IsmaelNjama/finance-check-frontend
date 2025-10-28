import React, { useState, lazy, Suspense } from 'react';
import { ExpenseList } from '../components/ExpenseList';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

// Lazy load the form component
const ExpenseForm = lazy(() => import('../components/ExpenseForm').then(module => ({ default: module.ExpenseForm })));

const Expenses: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-600">Track your bills, utilities, and purchases</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          Add Expense
        </Button>
      </div>

      {/* Expense List */}
      <ExpenseList />

      {/* Add Expense Form Modal */}
      {isFormOpen && (
        <Suspense fallback={<LoadingSpinner />}>
          <ExpenseForm
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            mode="create"
          />
        </Suspense>
      )}
    </div>
  );
};

export default Expenses;