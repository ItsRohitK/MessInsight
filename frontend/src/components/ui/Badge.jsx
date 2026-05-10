import { cn } from '../../utils/cn'

export function Badge({ className, children, variant = 'default' }) {
  const styles = {
    default:
      'bg-brand-100 text-brand-800 dark:bg-brand-900/40 dark:text-brand-100',
    success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-100',
    warning: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
    muted: 'bg-surface-200 text-slate-700 dark:bg-surface-800 dark:text-slate-300',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
