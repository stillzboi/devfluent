import { Skeleton } from './Skeleton'
import { Spinner } from './Spinner'

interface WorkingCardProps {
  title: string
  detail: string
  className?: string
  /** Turn off when the parent is already a card. */
  isFramed?: boolean
}

/** Shown while the AI works, which takes long enough to need an explanation. */
export function WorkingCard({ title, detail, className = '', isFramed = true }: WorkingCardProps) {
  return (
    <div
      className={`flex flex-col gap-gutter-lg ${isFramed ? 'rounded-default border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg' : ''} ${className}`}
      role="status"
    >
      <div className="flex items-start gap-gutter-sm text-light-primary">
        <span className="flex h-[22px] items-center">
          <Spinner />
        </span>
        <div className="flex flex-col gap-gutter-xs">
          <p className="font-title text-title-md text-light-on-surface">{title}</p>
          <p className="font-body text-body-sm text-pretty text-light-on-surface-variant">{detail}</p>
        </div>
      </div>
      <div className="flex flex-col gap-gutter-sm">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  )
}
