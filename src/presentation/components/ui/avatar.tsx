import React from 'react';
import clsx from 'clsx';

export function Spinner({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        'animate-spin rounded-full border-2 border-gray-300 border-t-brand-600 h-5 w-5',
        className,
      )}
    />
  );
}

export function Avatar({
  name,
  src,
  size = 'md',
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  const initials = (name || 'U')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={clsx('rounded-full object-cover border border-gray-200', sizes[size])}
      />
    );
  }

  return (
    <div
      className={clsx(
        'rounded-full bg-gradient-to-tr from-brand-600 to-indigo-400 text-white font-semibold flex items-center justify-center select-none shadow-sm',
        sizes[size],
      )}
    >
      {initials}
    </div>
  );
}
