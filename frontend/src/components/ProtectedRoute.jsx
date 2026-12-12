
import { Navigate, Outlet } from 'react-router-dom'

const ProtectedRoute = ({ adminOnly = false }) => {
  const token = localStorage.getItem('access_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  let userRole

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    userRole = payload.role
  } catch {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    return <Navigate to="/login" replace />
  }

  if (adminOnly && userRole !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
