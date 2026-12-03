import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export function FormField({ className, children, ...props }) {
  return (
    <div className={cn('flex flex-col space-y-1.5', className)} {...props}>
      {children}
    </div>
  );
}

FormField.Label = function FormFieldLabel({
  className,
  required = false,
  children,
  ...props
}) {
  return (
    <label
      className={cn('text-xs font-semibold uppercase tracking-wider text-gray-300', className)}
      {...props}
    >
      {children}
      {required && <span className="text-rose-400 ml-1">*</span>}
    </label>
  );
};

FormField.Helper = function FormFieldHelper({ className, children, ...props }) {
  return (
    <p className={cn('text-xs text-gray-400', className)} {...props}>
      {children}
    </p>
  );
};

FormField.Error = function FormFieldError({ className, children, ...props }) {
  if (!children) return null;
  return (
    <p className={cn('text-xs text-rose-400 font-medium', className)} role="alert" {...props}>
      {children}
    </p>
  );
};

export const Input = forwardRef(function Input(
  { className, type = 'text', error, ...props },
  ref
) {
  return (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-lg border border-dark-700 bg-dark-900/90 px-3.5 py-2 text-sm text-gray-100 placeholder:text-gray-500 focus-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
        error ? 'border-rose-500/80 focus-visible:ring-rose-500' : 'hover:border-dark-600 focus:border-gold-500',
        className
      )}
      {...props}
    />
  );
});

export const Textarea = forwardRef(function Textarea(
  { className, error, rows = 3, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        'flex w-full rounded-lg border border-dark-700 bg-dark-900/90 px-3.5 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 focus-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
        error ? 'border-rose-500/80 focus-visible:ring-rose-500' : 'hover:border-dark-600 focus:border-gold-500',
        className
      )}
      {...props}
    />
  );
});
