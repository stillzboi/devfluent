import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export function GuestBanner() {
  const { user } = useAuth()
  if (!user?.is_anonymous) return null

  return (
    <aside
      aria-label="Guest session"
      className="border-b border-light-outline-variant bg-success-container text-on-success-container"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-gutter-md gap-y-1 px-gutter-md py-gutter-sm font-body text-body-sm sm:px-page-margin">
        <p>You are exploring as a guest with sample data. Signing out ends this workspace for good.</p>
        <Link
          className="inline-flex items-center rounded-sm font-label text-label-md underline underline-offset-4 pointer-coarse:min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          to="/login"
        >
          Create a free account
        </Link>
      </div>
    </aside>
  )
}
