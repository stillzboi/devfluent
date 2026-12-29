import { useEffect, useState } from 'react'

interface LoadingScreenProps {
  title: string
  detail?: string
}

// Most loads finish sooner. After this, the free server is probably waking up.
const slowAfterMs = 5000

/** Full-page loading state. index.html draws the same mark before the app starts. */
export function LoadingScreen({ title, detail }: LoadingScreenProps) {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsSlow(true), slowAfterMs)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="loading-screen" role="status">
      <span aria-hidden="true" className="loading-mark">df</span>
      <span aria-hidden="true" className="loading-track" />
      <div className="loading-copy flex max-w-xs flex-col gap-gutter-xs text-center">
        <p className="font-headline text-headline-md text-balance text-light-on-surface">{title}</p>
        <p className="min-h-[42px] font-body text-body-md text-balance text-light-on-surface-variant">
          {isSlow
            ? 'The server may be waking up. That can take about a minute.'
            : detail}
        </p>
      </div>
    </div>
  )
}
