import React, { useState, lazy, Suspense } from 'react';
import { RequestList } from '../components/RequestList';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

// Lazy load the form component
const RequestForm = lazy(() => import('../components/RequestForm').then(module => ({ default: module.RequestForm })));

const FamilyRequests: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Family & Friend Requests</h1>
          <p className="text-gray-600">Track money requests from family and friends</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          Add Request
        </Button>
      </div>

      {/* Request List */}
      <RequestList />

      {/* Add Request Form Modal */}
      {isFormOpen && (
        <Suspense fallback={<LoadingSpinner />}>
          <RequestForm
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            mode="create"
          />
        </Suspense>
      )}
    </div>
  );
};

export default FamilyRequests;