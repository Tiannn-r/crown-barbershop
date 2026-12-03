import { cn } from '@/lib/utils';

export function Table({ className, children, ...props }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-dark-750 bg-dark-900/60">
      <table
        className={cn('w-full caption-bottom text-sm text-left', className)}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

Table.Head = function TableHead({ className, children, ...props }) {
  return (
    <thead className={cn('bg-dark-850 border-b border-dark-750 text-xs font-semibold text-gray-400 uppercase tracking-wider', className)} {...props}>
      {children}
    </thead>
  );
};

Table.Body = function TableBody({ className, children, ...props }) {
  return (
    <tbody className={cn('divide-y divide-dark-750/70 text-gray-300', className)} {...props}>
      {children}
    </tbody>
  );
};

Table.Row = function TableRow({ className, children, ...props }) {
  return (
    <tr
      className={cn('transition-colors hover:bg-dark-800/50', className)}
      {...props}
    >
      {children}
    </tr>
  );
};

Table.HeaderCell = function TableHeaderCell({ className, children, ...props }) {
  return (
    <th className={cn('px-5 py-3.5 whitespace-nowrap font-medium', className)} {...props}>
      {children}
    </th>
  );
};

Table.Cell = function TableCell({ className, children, ...props }) {
  return (
    <td className={cn('px-5 py-4 whitespace-nowrap text-sm align-middle', className)} {...props}>
      {children}
    </td>
  );
};
