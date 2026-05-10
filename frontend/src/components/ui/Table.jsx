import { cn } from '../../utils/cn'

export function Table({ className, children }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-surface-200 dark:border-surface-800">
      <table className={cn('w-full min-w-[640px] text-left text-sm', className)}>
        {children}
      </table>
    </div>
  )
}

export function THead({ children }) {
  return (
    <thead className="bg-surface-100/80 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-surface-900 dark:text-slate-400">
      {children}
    </thead>
  )
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-surface-200 dark:divide-surface-800">{children}</tbody>
}

export function Tr({ children, className }) {
  return (
    <tr
      className={cn(
        'bg-white/60 transition hover:bg-surface-50 dark:bg-surface-950/40 dark:hover:bg-surface-900/80',
        className
      )}
    >
      {children}
    </tr>
  )
}

export function Th({ children, className }) {
  return (
    <th className={cn('px-4 py-3', className)}>{children}</th>
  )
}

export function Td({ children, className }) {
  return (
    <td className={cn('px-4 py-3 text-slate-700 dark:text-slate-300', className)}>
      {children}
    </td>
  )
}
