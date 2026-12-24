import { Navigate, Outlet, useLocation } from 'react-router'
import { useAppSelector } from '@/store'

// These only decide what to show. The API checks every request itself.
export function RequireAuth() {
  const account = useAppSelector((state) => state.auth.account)
  const location = useLocation()

  return account ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

export function GuestOnly() {
  const account = useAppSelector((state) => state.auth.account)
  const from: string = useLocation().state?.from ?? '/'

  return account ? <Navigate to={from} replace /> : <Outlet />
}
