import React from 'react';
import clsx from 'clsx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none select-none';

    const variants = {
      primary: 'bg-[#00bcf0] text-white hover:bg-[#009fd1] active:bg-[#0079a5] focus:ring-[#00bcf0] shadow-sm',
      secondary:
        'bg-[#F7F8FC] text-[#333333] hover:bg-[#ebf0f7] dark:bg-[#232b38] dark:text-[#e2e9f2] dark:hover:bg-[#2b394c] border border-[var(--line-border,#e0e0e0)]',
      ghost:
        'text-[#333333] hover:bg-[#1F23290F] dark:text-[#e2e9f2] dark:hover:bg-[#2b394c] focus:ring-[#00bcf0]',
      danger: 'bg-[#fb006d] text-white hover:bg-[#ff4f8a] focus:ring-[#fb006d] shadow-sm',
      outline:
        'border border-[var(--line-border,#bdbdbd)] text-[#333333] hover:bg-[#F7F8FC] dark:border-[#59647a] dark:text-[#e2e9f2] dark:hover:bg-[#2b394c]',
    };

    const sizes = {
      sm: 'text-xs px-2.5 py-1.5 gap-1.5',
      md: 'text-sm px-4 py-2 gap-2',
      lg: 'text-base px-5 py-2.5 gap-2.5',
      icon: 'p-2 text-sm',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={clsx(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            fill="none"
            viewBox="0 0 24 24"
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
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
