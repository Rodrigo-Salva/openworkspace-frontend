import React from 'react';
import clsx from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, label, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5"
          >
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          className={clsx(
            'w-full px-3.5 py-2 text-sm bg-white dark:bg-[#1a202c] border rounded-lg transition-colors placeholder:text-[var(--text-placeholder,#b5bbd3)] text-[var(--text-primary,#21232a)] dark:text-[#e2e9f2] focus:outline-none focus:ring-2 focus:ring-[#00bcf0] focus:border-[#00bcf0]',
            error
              ? 'border-[#fb006d] focus:ring-[#fb006d]'
              : 'border-[var(--line-border,#bdbdbd)] dark:border-[#59647a]',
            className,
          )}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
