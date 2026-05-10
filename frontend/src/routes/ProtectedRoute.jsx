import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useAuthStore } from '../stores/authStore'
import { Skeleton } from '../components/ui/Skeleton'

export function ProtectedRoute() {
  const { user, initialized } = useAuthStore()
  const location = useLocation()

  if (!initialized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />
  }

  return <Outlet />
}
