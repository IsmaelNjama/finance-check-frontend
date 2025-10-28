import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SavingsInputSchema, SavingsInput } from '../types/schemas';
import { Savings } from '../types';
import { useFinance } from '../contexts/FinanceContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './ui/Modal';
import { COUNTRIES, SAVINGS_TYPES, ACCOUNT_TYPES, CURRENCY_SYMBOLS } from '../constants';

interface SavingsFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<Savings>;
  mode?: 'create' | 'edit';
  savingsId?: string;
}

const SavingsForm: React.FC<SavingsFormProps> = ({
  isOpen,
  onClose,
  initialData,
  mode = 'create',
  savingsId
}) => {
  const { addSavings, updateSavings } = useFinance();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<SavingsInput>({
    resolver: zodResolver(SavingsInputSchema),
    defaultValues: {
      amount: initialData?.amount || 0,
      description: initialData?.description || '',
      country: initialData?.country || 'Israel',
      date: initialData?.date || new Date(),
      type: initialData?.type || 'savings',
      accountType: (initialData?.accountType as SavingsInput['accountType']) || 'Savings Account'
    }
  });

  const selectedCountry = watch('country');

  const onSubmit = handleSubmit(async (data: SavingsInput) => {
    setIsSubmitting(true);
    
    try {
      if (mode === 'create') {
        addSavings(data);
      } else if (mode === 'edit' && savingsId) {
        updateSavings(savingsId, data);
      }
      
      reset();
      onClose();
    } catch (error) {
      console.error('Error submitting savings:', error);
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  // Convert savings types to select options
  const savingsTypeOptions = SAVINGS_TYPES.map(type => ({
    value: type,
    label: type === 'savings' ? 'Savings' : 'Emergency Fund'
  }));

  // Convert account types to select options
  const accountTypeOptions = ACCOUNT_TYPES.map(accountType => ({
    value: accountType,
    label: accountType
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
      title={mode === 'create' ? 'Add New Savings' : 'Edit Savings'}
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

        {/* Description Field */}
        <div>
          <Input
            label="Description"
            type="text"
            placeholder="Enter savings description"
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

        {/* Savings Type */}
        <div>
          <Select
            label="Type"
            options={savingsTypeOptions}
            error={errors.type?.message}
            {...register('type')}
          />
        </div>

        {/* Account Type */}
        <div>
          <Select
            label="Account Type"
            options={accountTypeOptions}
            error={errors.accountType?.message}
            {...register('accountType')}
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
              : (mode === 'create' ? 'Add Savings' : 'Update Savings')
            }
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export { SavingsForm };