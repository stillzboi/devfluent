import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingScreen } from '../layout/LoadingScreen'
import { Button } from '../ui'
import { useAuth } from '../../hooks/useAuth'
import { useOnboardingStatus } from '../../hooks/useOnboarding'

export function OnboardingGuard() {
  const location = useLocation()
  const { user } = useAuth()
  const onboardingStatus = useOnboardingStatus()
  const isOnboardingRoute = location.pathname === '/onboarding'

  if (onboardingStatus.isLoading) {
    return user?.is_anonymous ? (
      <LoadingScreen
        detail="Sample cards and a study plan are on the way."
        title="Preparing your guest workspace"
      />
    ) : (
      <LoadingScreen detail="Getting your study plan." title="Opening your workspace" />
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
