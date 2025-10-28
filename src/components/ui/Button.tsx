import React from 'react';
import { cn } from '../../utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'warning';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant = 'primary', 
    size = 'md', 
    loading = false,
    fullWidth = false,
    disabled,
    children, 
    ...props 
  }, ref) => {
    const baseStyles = cn(
      'inline-flex items-center justify-center rounded-lg font-medium',
      'transition-all duration-200 ease-in-out',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
      'disabled:pointer-events-none disabled:opacity-50',
      'transform active:scale-95',
      'select-none',
      fullWidth && 'w-full'
    );
    
    const variants = {
      primary: cn(
        'bg-primary-600 text-white shadow-sm',
        'hover:bg-primary-700 hover:shadow-md hover:scale-105',
        'focus-visible:ring-primary-500',
        'active:bg-primary-800'
      ),
      secondary: cn(
        'bg-gray-600 text-white shadow-sm',
        'hover:bg-gray-700 hover:shadow-md hover:scale-105',
        'focus-visible:ring-gray-500',
        'active:bg-gray-800'
      ),
      outline: cn(
        'border border-gray-300 bg-white text-gray-700 shadow-sm',
        'hover:bg-gray-50 hover:border-gray-400 hover:shadow-md hover:scale-105',
        'focus-visible:ring-gray-500',
        'active:bg-gray-100'
      ),
      ghost: cn(
        'text-gray-700 bg-transparent',
        'hover:bg-gray-100 hover:scale-105',
        'focus-visible:ring-gray-500',
        'active:bg-gray-200'
      ),
      danger: cn(
        'bg-danger-600 text-white shadow-sm',
        'hover:bg-danger-700 hover:shadow-md hover:scale-105',
        'focus-visible:ring-danger-500',
        'active:bg-danger-800'
      ),
      success: cn(
        'bg-success-600 text-white shadow-sm',
        'hover:bg-success-700 hover:shadow-md hover:scale-105',
        'focus-visible:ring-success-500',
        'active:bg-success-800'
      ),
      warning: cn(
        'bg-warning-600 text-white shadow-sm',
        'hover:bg-warning-700 hover:shadow-md hover:scale-105',
        'focus-visible:ring-warning-500',
        'active:bg-warning-800'
      )
    };

    const sizes = {
      xs: 'h-7 px-2 text-xs gap-1',
      sm: 'h-8 px-3 text-sm gap-1.5',
      md: 'h-10 px-4 text-sm gap-2',
      lg: 'h-12 px-6 text-base gap-2',
      xl: 'h-14 px-8 text-lg gap-3'
    };

    const LoadingSpinner = () => (
      <svg 
        className="animate-spin h-4 w-4" 
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle 
          className="opacity-25" 
          cx="12" 
          cy="12" 
          r="10" 
          stroke="currentColor" 
          strokeWidth="4"
        />
        <path 
          className="opacity-75" 
          fill="currentColor" 
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        ref={ref}
        aria-disabled={disabled || loading}
        {...props}
      >
        {loading && <LoadingSpinner />}
        <span className={cn(loading && 'opacity-70')}>
          {children}
        </span>
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };