import { Navigate, Outlet } from 'react-router-dom'
import { LoadingScreen } from '../layout/LoadingScreen'
import { useAuth } from '../../hooks/useAuth'

export function ProtectedRoute() {
  const { user, loading, error } = useAuth()

  if (loading) {
    return <LoadingScreen title="Opening DevFluent" />
  }

  if (error) {
    return <p className="p-gutter-lg" role="alert">{error}</p>
  }

  return user ? <Outlet /> : <Navigate replace to="/login" />
}
