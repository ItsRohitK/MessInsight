import { cn } from '../../utils/cn'

const variants = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-500 shadow-sm dark:shadow-glow',
  secondary:
    'bg-surface-200 text-slate-900 hover:bg-surface-100 dark:bg-surface-800 dark:text-slate-100 dark:hover:bg-surface-700',
  ghost:
    'bg-transparent text-slate-700 hover:bg-surface-100 dark:text-slate-200 dark:hover:bg-surface-900',
  danger:
    'bg-red-600 text-white hover:bg-red-500',
  outline:
    'border border-surface-200 bg-transparent hover:bg-surface-50 dark:border-surface-700 dark:hover:bg-surface-900',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
}
