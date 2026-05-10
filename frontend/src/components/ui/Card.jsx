import { cn } from '../../utils/cn'

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-surface-200 bg-white/80 p-6 shadow-soft backdrop-blur dark:border-surface-800 dark:bg-surface-900/80',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children }) {
  return (
    <div className={cn('mb-4 flex flex-col gap-1', className)}>{children}</div>
  )
}

export function CardTitle({ className, children }) {
  return (
    <h3
      className={cn(
        'font-display text-lg font-semibold text-slate-900 dark:text-white',
        className
      )}
    >
      {children}
    </h3>
  )
}

export function CardDescription({ className, children }) {
  return (
    <p className={cn('text-sm text-slate-600 dark:text-slate-400', className)}>
      {children}
    </p>
  )
}
