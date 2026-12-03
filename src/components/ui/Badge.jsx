import { cn } from '@/lib/utils';
import { BOOKING_STATUS } from '@/lib/utils';

export function Badge({
  className,
  variant = 'default',
  children,
  ...props
}) {
  const variants = {
    default: 'bg-dark-800 text-gray-300 border-dark-700',
    gold: 'bg-gold-500/15 text-gold-300 border-gold-500/30 font-medium',
    pending: BOOKING_STATUS.pending.bg,
    accepted: BOOKING_STATUS.accepted.bg,
    completed: BOOKING_STATUS.completed.bg,
    canceled: BOOKING_STATUS.canceled.bg,
    aktif: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    nonaktif: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors',
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
