import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

export function EmptyState({
  icon: Icon = Sparkles,
  title = 'Belum Ada Data',
  description = 'Data untuk kategori atau filter ini belum tersedia.',
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-12 rounded-xl border border-dashed border-dark-700 bg-dark-900/40',
        className
      )}
    >
      <div className="p-3.5 rounded-full bg-dark-800 border border-dark-700 text-gold-400 mb-4 shadow-sm">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-base font-semibold text-white mb-1.5">{title}</h4>
      <p className="text-sm text-gray-400 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-dark-800/80', className)}
      {...props}
    />
  );
}
