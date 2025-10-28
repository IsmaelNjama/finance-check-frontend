import React, { useState, useMemo } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { FamilyRequest, Country } from '../types';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { Input } from './ui/Input';
import { RequestForm } from './RequestForm';
import { COUNTRIES, REQUEST_STATUSES } from '../constants';
import { formatCurrency, formatDate } from '../utils/financeUtils';

interface RequestListProps {
  selectedCountry?: Country | 'All';
}

type SortField = 'date' | 'amount' | 'requesterName' | 'purpose' | 'status';
type SortOrder = 'asc' | 'desc';

const RequestList: React.FC<RequestListProps> = ({ selectedCountry = 'All' }) => {
  const { state, deleteFamilyRequest, updateFamilyRequest } = useFinance();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<FamilyRequest | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Filter and sort requests
  const filteredAndSortedRequests = useMemo(() => {
    let filtered = state.familyRequests;

    // Filter by country
    if (selectedCountry !== 'All') {
      filtered = filtered.filter(request => request.country === selectedCountry);
    }

    // Filter by search term (search in requester name, purpose, and description)
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(request =>
        request.requesterName.toLowerCase().includes(searchLower) ||
        request.purpose.toLowerCase().includes(searchLower) ||
        request.description.toLowerCase().includes(searchLower)
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(request => request.status === filterStatus);
    }

    // Sort requests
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
  }, [state.familyRequests, selectedCountry, searchTerm, filterStatus, sortField, sortOrder]);

  // Calculate totals by country and status
  const totalsByCountry = useMemo(() => {
    const totals: Record<Country, { total: number; pending: number; fulfilled: number }> = {
      Israel: { total: 0, pending: 0, fulfilled: 0 },
      Malawi: { total: 0, pending: 0, fulfilled: 0 }
    };
    
    filteredAndSortedRequests.forEach(request => {
      totals[request.country].total += request.amount;
      if (request.status === 'pending') {
        totals[request.country].pending += request.amount;
      } else {
        totals[request.country].fulfilled += request.amount;
      }
    });

    return totals;
  }, [filteredAndSortedRequests]);

  const handleEdit = (request: FamilyRequest) => {
    setEditingRequest(request);
    setIsFormOpen(true);
  };

  const handleDelete = (requestId: string) => {
    if (window.confirm('Are you sure you want to delete this request?')) {
      deleteFamilyRequest(requestId);
    }
  };

  const handleStatusToggle = (requestId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'pending' ? 'fulfilled' : 'pending';
    updateFamilyRequest(requestId, { status: newStatus });
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingRequest(null);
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
  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    ...REQUEST_STATUSES.map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1)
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

  const getStatusBadgeColor = (status: string) => {
    return status === 'pending' 
      ? 'bg-yellow-100 text-yellow-800' 
      : 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-6">
      {/* Header with totals */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Family & Friend Requests {selectedCountry !== 'All' && `- ${selectedCountry}`}
        </h2>
        
        {/* Country totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {COUNTRIES.map(country => (
            <div key={country} className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-2">{country} Totals</div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total:</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(totalsByCountry[country].total, country)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-yellow-600">Pending:</span>
                  <span className="font-medium text-yellow-700">
                    {formatCurrency(totalsByCountry[country].pending, country)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-green-600">Fulfilled:</span>
                  <span className="font-medium text-green-700">
                    {formatCurrency(totalsByCountry[country].fulfilled, country)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={() => setIsFormOpen(true)}>
          Add New Request
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-medium text-gray-900">Filters & Search</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Search"
              type="text"
              placeholder="Search by name, purpose, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            
            <Select
              label="Status"
              options={statusOptions}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            />

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      <div className="space-y-4">
        {/* Sort Headers */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700">
            <button
              className="col-span-2 flex items-center space-x-1 hover:text-blue-600"
              onClick={() => handleSort('requesterName')}
            >
              <span>Requester</span>
              {getSortIcon('requesterName')}
            </button>
            
            <button
              className="col-span-3 flex items-center space-x-1 hover:text-blue-600"
              onClick={() => handleSort('purpose')}
            >
              <span>Purpose</span>
              {getSortIcon('purpose')}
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
              onClick={() => handleSort('status')}
            >
              <span>Status</span>
              {getSortIcon('status')}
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

        {/* Request Items */}
        {filteredAndSortedRequests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No requests found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          filteredAndSortedRequests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-2">
                    <div className="font-medium text-gray-900">{request.requesterName}</div>
                    <div className="text-sm text-gray-500">{request.country}</div>
                  </div>
                  
                  <div className="col-span-3">
                    <div className="font-medium text-gray-900">{request.purpose}</div>
                    <div className="text-sm text-gray-500 truncate">{request.description}</div>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="font-semibold text-gray-900">
                      {formatCurrency(request.amount, request.country)}
                    </div>
                  </div>
                  
                  <div className="col-span-2">
                    <button
                      onClick={() => handleStatusToggle(request.id, request.status)}
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors hover:opacity-80 ${getStatusBadgeColor(request.status)}`}
                    >
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </button>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="text-sm text-gray-900">{formatDate(request.date)}</div>
                  </div>
                  
                  <div className="col-span-1 flex justify-center space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(request)}
                      className="p-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(request.id)}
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

      {/* Request Form Modal */}
      <RequestForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        initialData={editingRequest || undefined}
        mode={editingRequest ? 'edit' : 'create'}
        requestId={editingRequest?.id}
      />
    </div>
  );
};

export { RequestList };