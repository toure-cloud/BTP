import { Navigate, useLocation } from 'react-router-dom'
import { useClientAuth } from '../../context/ClientAuthContext'
import Loader from '../ui/Loader'

export default function ClientProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useClientAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/connexion" state={{ from: location }} replace />
  }

  return children
}
