import { cn } from '@/lib/utils';

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-dark-700/80 bg-dark-900/90 text-gray-100 shadow-card backdrop-blur-sm transition-all',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ className, children, ...props }) {
  return (
    <div
      className={cn('flex flex-col space-y-1.5 p-6 border-b border-dark-750/70', className)}
      {...props}
    >
      {children}
    </div>
  );
};

Card.Title = function CardTitle({ className, children, ...props }) {
  return (
    <h3
      className={cn('text-lg font-semibold tracking-tight text-white', className)}
      {...props}
    >
      {children}
    </h3>
  );
};

Card.Description = function CardDescription({ className, children, ...props }) {
  return (
    <p
      className={cn('text-sm text-gray-400 leading-relaxed', className)}
      {...props}
    >
      {children}
    </p>
  );
};

Card.Content = function CardContent({ className, children, ...props }) {
  return (
    <div className={cn('p-6', className)} {...props}>
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({ className, children, ...props }) {
  return (
    <div
      className={cn('flex items-center p-6 pt-0 border-t border-dark-750/70 mt-4', className)}
      {...props}
    >
      {children}
    </div>
  );
};
