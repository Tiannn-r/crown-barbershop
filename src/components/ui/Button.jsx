import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export const Button = forwardRef(function Button(
  {
    className,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    children,
    type = 'button',
    ...props
  },
  ref
) {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus-ring disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none';

  const variants = {
    primary:
      'bg-gold-500 text-dark-950 hover:bg-gold-400 font-semibold shadow-glow-sm hover:shadow-glow',
    secondary:
      'bg-dark-800 text-gray-200 border border-dark-700 hover:bg-dark-750 hover:border-dark-600',
    outline:
      'border border-gold-500/50 text-gold-400 hover:bg-gold-500/10 hover:border-gold-500',
    ghost:
      'text-gray-400 hover:text-white hover:bg-dark-800/80',
    danger:
      'bg-rose-600/90 text-white hover:bg-rose-500 border border-rose-500/40 shadow-sm',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 h-8 gap-1.5',
    md: 'text-sm px-4 py-2.5 h-10 gap-2',
    lg: 'text-base px-6 py-3 h-12 gap-2.5',
    icon: 'h-10 w-10 p-0',
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
});
