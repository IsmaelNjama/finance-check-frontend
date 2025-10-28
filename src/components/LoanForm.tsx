import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoanInputSchema, LoanInput } from '../types/schemas';
import { Loan } from '../types';
import { useFinance } from '../contexts/FinanceContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './ui/Modal';
import { COUNTRIES, CURRENCY_SYMBOLS } from '../constants';

interface LoanFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<Loan>;
  mode?: 'create' | 'edit';
  loanId?: string;
}

const LoanForm: React.FC<LoanFormProps> = ({
  isOpen,
  onClose,
  initialData,
  mode = 'create',
  loanId
}) => {
  const { addLoan, updateLoan } = useFinance();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<LoanInput>({
    resolver: zodResolver(LoanInputSchema),
    defaultValues: {
      amount: initialData?.amount || 0,
      description: initialData?.description || '',
      country: initialData?.country || 'Israel',
      date: initialData?.date || new Date(),
      creditor: initialData?.creditor || '',
      interestRate: initialData?.interestRate || 0,
      dueDate: initialData?.dueDate || new Date()
    }
  });

  const selectedCountry = watch('country');

  const onSubmit = handleSubmit(async (data: LoanInput) => {
    setIsSubmitting(true);
    
    try {
      if (mode === 'create') {
        addLoan(data);
      } else if (mode === 'edit' && loanId) {
        updateLoan(loanId, data);
      }
      
      reset();
      onClose();
    } catch (error) {
      console.error('Error submitting loan:', error);
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  // Convert countries to select options
  const countryOptions = COUNTRIES.map(country => ({
    value: country,
    label: country
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === 'create' ? 'Add New Loan' : 'Edit Loan'}
      size="md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Amount Field */}
        <div>
          <Input
            label={`Loan Amount (${CURRENCY_SYMBOLS[selectedCountry]})`}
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
            placeholder="Enter loan description or purpose"
            error={errors.description?.message}
            {...register('description')}
          />
        </div>

        {/* Creditor Field */}
        <div>
          <Input
            label="Creditor"
            type="text"
            placeholder="Enter creditor name (bank, person, institution)"
            error={errors.creditor?.message}
            {...register('creditor')}
          />
        </div>

        {/* Interest Rate Field */}
        <div>
          <Input
            label="Interest Rate (%)"
            type="number"
            step="0.01"
            min="0"
            max="100"
            placeholder="0.00"
            error={errors.interestRate?.message}
            {...register('interestRate', { valueAsNumber: true })}
            helperText="Annual interest rate percentage"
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

        {/* Loan Date Field */}
        <div>
          <Input
            label="Loan Date"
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

        {/* Due Date Field */}
        <div>
          <Input
            label="Due Date"
            type="date"
            error={errors.dueDate?.message}
            {...register('dueDate', {
              setValueAs: (value) => value ? new Date(value) : new Date()
            })}
            defaultValue={
              initialData?.dueDate 
                ? new Date(initialData.dueDate).toISOString().split('T')[0]
                : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Default to 1 year from now
            }
            helperText="When the loan is due to be repaid"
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
              : (mode === 'create' ? 'Add Loan' : 'Update Loan')
            }
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export { LoanForm };