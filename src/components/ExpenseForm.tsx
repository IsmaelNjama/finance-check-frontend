import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ExpenseInputSchema, ExpenseInput } from '../types/schemas';
import { Expense } from '../types';
import { useFinance } from '../contexts/FinanceContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './ui/Modal';
import { COUNTRIES, EXPENSE_TYPES, EXPENSE_CATEGORIES, CURRENCY_SYMBOLS } from '../constants';

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<Expense>;
  mode?: 'create' | 'edit';
  expenseId?: string;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  isOpen,
  onClose,
  initialData,
  mode = 'create',
  expenseId
}) => {
  const { addExpense, updateExpense } = useFinance();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<ExpenseInput>({
    resolver: zodResolver(ExpenseInputSchema),
    defaultValues: {
      amount: initialData?.amount || 0,
      description: initialData?.description || '',
      country: initialData?.country || 'Israel',
      date: initialData?.date || new Date(),
      type: initialData?.type || 'bill',
      category: (initialData?.category as ExpenseInput['category']) || 'Housing'
    }
  });

  const selectedCountry = watch('country');

  const onSubmit = handleSubmit(async (data: ExpenseInput) => {
    setIsSubmitting(true);
    
    try {
      if (mode === 'create') {
        addExpense(data);
      } else if (mode === 'edit' && expenseId) {
        updateExpense(expenseId, data);
      }
      
      reset();
      onClose();
    } catch (error) {
      console.error('Error submitting expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  // Convert expense types to select options
  const expenseTypeOptions = EXPENSE_TYPES.map(type => ({
    value: type,
    label: type.charAt(0).toUpperCase() + type.slice(1)
  }));

  // Convert categories to select options
  const categoryOptions = EXPENSE_CATEGORIES.map(category => ({
    value: category,
    label: category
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
      title={mode === 'create' ? 'Add New Expense' : 'Edit Expense'}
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
            placeholder="Enter expense description"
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

        {/* Expense Type */}
        <div>
          <Select
            label="Type"
            options={expenseTypeOptions}
            error={errors.type?.message}
            {...register('type')}
          />
        </div>

        {/* Category */}
        <div>
          <Select
            label="Category"
            options={categoryOptions}
            error={errors.category?.message}
            {...register('category')}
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
              : (mode === 'create' ? 'Add Expense' : 'Update Expense')
            }
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export { ExpenseForm };