import { Navigate, Outlet, useLocation } from 'react-router'
import useAuth from './hooks/useAuth'

// Layout route: without a token, redirects to login and remembers where the user was heading
function RequireAuth() {
  const { token } = useAuth()
  const location = useLocation()

  if (!token)
    return <Navigate to="/admin/login" replace state={{ from: location }} />

  return <Outlet />
}

export default RequireAuth
