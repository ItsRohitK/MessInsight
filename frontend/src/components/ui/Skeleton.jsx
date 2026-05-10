import { cn } from '../../utils/cn'

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-surface-200 dark:bg-surface-800',
        className
      )}
    />
  )
}
