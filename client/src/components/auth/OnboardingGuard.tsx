import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Button } from '../ui'
import { useAuth } from '../../hooks/useAuth'
import { useOnboardingStatus } from '../../hooks/useOnboarding'

export function OnboardingGuard() {
  const location = useLocation()
  const { user } = useAuth()
  const onboardingStatus = useOnboardingStatus()
  const isOnboardingRoute = location.pathname === '/onboarding'

  if (onboardingStatus.isLoading) {
    return (
      <p className="p-gutter-lg" role="status">
        {user?.is_anonymous
          ? 'Preparing your guest workspace. If the server was idle, this can take about a minute…'
          : 'Checking your learning setup…'}
      </p>
    )
  }

  if (onboardingStatus.isError) {
    return (
      <div className="flex flex-col items-start gap-gutter-sm p-gutter-lg">
        <p role="alert">{onboardingStatus.error.message}</p>
        <Button onClick={() => void onboardingStatus.refetch()} variant="secondary">
          Retry
        </Button>
      </div>
    )
  }

  if (!onboardingStatus.data) {
    return (
      <div className="flex flex-col items-start gap-gutter-sm p-gutter-lg">
        <p role="alert">Unable to load your learning setup.</p>
        <Button onClick={() => void onboardingStatus.refetch()} variant="secondary">
          Retry
        </Button>
      </div>
    )
  }

  if (onboardingStatus.data.completed && isOnboardingRoute) {
    return <Navigate replace to="/path" />
  }
  if (!onboardingStatus.data.completed && !isOnboardingRoute) {
    return <Navigate replace to="/onboarding" />
  }

  return <Outlet />
}
