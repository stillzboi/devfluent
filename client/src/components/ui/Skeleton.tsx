interface SkeletonProps {
  className?: string
}

/** Placeholder with the size of the content that will replace it. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />
}
