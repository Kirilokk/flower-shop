import { Navigate, Outlet, useLocation } from 'react-router'
import useAuth from './hooks/useAuth'

// Layout-маршрут: без токена відправляє на логін і запам'ятовує, куди йшов користувач
function RequireAuth() {
  const { token } = useAuth()
  const location = useLocation()

  if (!token)
    return <Navigate to="/admin/login" replace state={{ from: location }} />

  return <Outlet />
}

export default RequireAuth
