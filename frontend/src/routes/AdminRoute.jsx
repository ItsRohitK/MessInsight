import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useAuthStore } from '../stores/authStore'

export function AdminRoute() {
  const user = useAuthStore((s) => s.user)

  if (user?.role !== 'admin') {
    return <Navigate to={ROUTES.app} replace />
  }

  return <Outlet />
}
