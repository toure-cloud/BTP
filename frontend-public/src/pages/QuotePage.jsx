import { Navigate } from 'react-router-dom'
import { useClientAuth } from '../context/ClientAuthContext'

/**
 * /devis → redirige vers /mon-devis si connecté,
 * sinon → /connexion pour s'authentifier.
 */
export default function QuotePage() {
  const { isAuthenticated, loading } = useClientAuth()
  if (loading) return null
  if (isAuthenticated) return <Navigate to="/mon-devis" replace />
  return <Navigate to="/connexion" replace />
}
