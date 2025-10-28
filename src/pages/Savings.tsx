import React, { useState, lazy, Suspense } from 'react';
import { SavingsList } from '../components/SavingsList';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

// Lazy load the form component
const SavingsForm = lazy(() => import('../components/SavingsForm').then(module => ({ default: module.SavingsForm })));

const Savings: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Savings & Emergency Funds</h1>
          <p className="text-gray-600">Manage your savings accounts and emergency funds</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          Add Savings
        </Button>
      </div>

      {/* Savings List */}
      <SavingsList />

      {/* Add Savings Form Modal */}
      {isFormOpen && (
        <Suspense fallback={<LoadingSpinner />}>
          <SavingsForm
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            mode="create"
          />
        </Suspense>
      )}
    </div>
  );
};

export default Savings;