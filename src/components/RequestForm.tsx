import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FamilyRequestInputSchema, FamilyRequestInput } from '../types/schemas';
import { FamilyRequest } from '../types';
import { useFinance } from '../contexts/FinanceContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './ui/Modal';
import { COUNTRIES, REQUEST_STATUSES, CURRENCY_SYMBOLS, FIELD_LIMITS } from '../constants';

interface RequestFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<FamilyRequest>;
  mode?: 'create' | 'edit';
  requestId?: string;
}

const RequestForm: React.FC<RequestFormProps> = ({
  isOpen,
  onClose,
  initialData,
  mode = 'create',
  requestId
}) => {
  const { addFamilyRequest, updateFamilyRequest } = useFinance();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<FamilyRequestInput>({
    resolver: zodResolver(FamilyRequestInputSchema),
    defaultValues: {
      amount: initialData?.amount || 0,
      description: initialData?.description || '',
      country: initialData?.country || 'Israel',
      date: initialData?.date || new Date(),
      requesterName: initialData?.requesterName || '',
      purpose: initialData?.purpose || '',
      status: initialData?.status || 'pending'
    }
  });

  const selectedCountry = watch('country');

  const onSubmit = handleSubmit(async (data: FamilyRequestInput) => {
    setIsSubmitting(true);
    
    try {
      if (mode === 'create') {
        addFamilyRequest(data);
      } else if (mode === 'edit' && requestId) {
        updateFamilyRequest(requestId, data);
      }
      
      reset();
      onClose();
    } catch (error) {
      console.error('Error submitting family request:', error);
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  // Convert request statuses to select options
  const statusOptions = REQUEST_STATUSES.map(status => ({
    value: status,
    label: status.charAt(0).toUpperCase() + status.slice(1)
  }));

  // Convert countries to select options
  const countryOptions = COUNTRIES.map(country => ({
    value: country,
    label: country
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === 'create' ? 'Add New Family/Friend Request' : 'Edit Request'}
      size="md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Amount Field */}
        <div>
          <Input
            label={`Amount (${CURRENCY_SYMBOLS[selectedCountry]})`}
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            error={errors.amount?.message}
            {...register('amount', { valueAsNumber: true })}
          />
        </div>

        {/* Requester Name Field */}
        <div>
          <Input
            label="Requester Name"
            type="text"
            placeholder="Enter name of person making the request"
            maxLength={FIELD_LIMITS.NAME_MAX_LENGTH}
            error={errors.requesterName?.message}
            {...register('requesterName')}
          />
        </div>

        {/* Purpose Field */}
        <div>
          <Input
            label="Purpose"
            type="text"
            placeholder="Enter the purpose of the request"
            maxLength={FIELD_LIMITS.PURPOSE_MAX_LENGTH}
            error={errors.purpose?.message}
            {...register('purpose')}
          />
        </div>

        {/* Description Field */}
        <div>
          <Input
            label="Description"
            type="text"
            placeholder="Additional details about the request"
            maxLength={FIELD_LIMITS.DESCRIPTION_MAX_LENGTH}
            error={errors.description?.message}
            {...register('description')}
          />
        </div>

        {/* Country Selection */}
        <div>
          <Select
            label="Country"
            options={countryOptions}
            error={errors.country?.message}
            {...register('country')}
          />
        </div>

        {/* Status Selection */}
        <div>
          <Select
            label="Status"
            options={statusOptions}
            error={errors.status?.message}
            {...register('status')}
          />
        </div>

        {/* Date Field */}
        <div>
          <Input
            label="Date"
            type="date"
            error={errors.date?.message}
            {...register('date', {
              setValueAs: (value) => value ? new Date(value) : new Date()
            })}
            defaultValue={
              initialData?.date 
                ? new Date(initialData.date).toISOString().split('T')[0]
                : new Date().toISOString().split('T')[0]
            }
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting 
              ? (mode === 'create' ? 'Adding...' : 'Updating...') 
              : (mode === 'create' ? 'Add Request' : 'Update Request')
            }
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export { RequestForm };