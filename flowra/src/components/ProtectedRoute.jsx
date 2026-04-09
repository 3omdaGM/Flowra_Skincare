import { Navigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'

function ProtectedRoute({ children, adminOnly = false }) {
  const { accessToken, user, isAdmin } = useAuthStore()
  const location = useLocation()

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (adminOnly && !isAdmin()) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute