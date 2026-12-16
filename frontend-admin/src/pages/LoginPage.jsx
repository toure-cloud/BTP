import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loader from '../components/ui/Loader'

export default function LoginPage() {
  const { login, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [remaining, setRemaining] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isLocked, setIsLocked] = useState(false)

  // Si redirigé pour inactivité
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('reason') === 'expired') {
      setError("Session expirée après 30 minutes d'inactivité. Reconnectez-vous.")
      setErrorCode('session_expired')
    }
  }, [location.search])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <Loader />
      </div>
    )
  }
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setErrorCode('')
    setRemaining(null)
    setSubmitting(true)
    try {
      await login(form.username, form.password)
      const redirectTo = location.state?.from?.pathname || '/dashboard'
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const data = err.response?.data || {}

      // Gestion des codes d'erreur retournés par le backend
      if (data.code === 'account_locked') {
        setIsLocked(true)
        setErrorCode('account_locked')
        setError(
          "Page bloquée, veuillez contacter l'IT principal."
        )
        return
      }

      if (data.code === 'invalid_credentials') {
        setErrorCode('invalid_credentials')
        if (data.remaining_attempts !== undefined) {
          setRemaining(data.remaining_attempts)
          setError(
            `Identifiants invalides. Tentatives restantes : ${data.remaining_attempts}.`
          )
        } else {
          setError(data.detail || "Identifiants invalides.")
        }
        return
      }

      // Message générique
      const msg =
        typeof data.detail === 'string' ? data.detail : null
      setError(msg || "Erreur de connexion.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-blueprint opacity-30" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <img
              src="/logo.png"
              alt="IVOIRE CONSTRUCT BTP"
              className="h-20 w-auto object-contain rounded-md"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
                e.currentTarget.nextElementSibling?.classList.remove('hidden')
              }}
            />
            <div className="hidden w-20 h-20 rounded-xl bg-amber-500 items-center justify-center text-navy-900 text-3xl shadow-lg shadow-amber-500/30">
              <i className="fa-solid fa-helmet-safety" />
            </div>
          </div>
          <p className="text-slate-400 text-xs uppercase tracking-[0.25em] mt-1">
            Back-office · Administration
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-slate-200">
          <h2 className="font-display font-bold text-2xl text-navy-900 uppercase mb-1">
            Connexion
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            Accédez au tableau de bord administrateur.
          </p>

          {/* ─── ERREUR ─── */}
          {error && (
            <div
              className={`mb-4 p-4 rounded-lg border text-sm flex items-start gap-3 ${
                isLocked
                  ? 'bg-red-100 border-red-400 text-red-800'
                  : errorCode === 'session_expired'
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              <i
                className={`fa-solid mt-0.5 text-lg ${
                  isLocked
                    ? 'fa-lock'
                    : errorCode === 'session_expired'
                    ? 'fa-clock'
                    : 'fa-circle-exclamation'
                }`}
              />
              <div>
                <div className="font-bold">
                  {isLocked
                    ? 'Compte verrouillé'
                    : errorCode === 'session_expired'
                    ? 'Session expirée'
                    : 'Erreur de connexion'}
                </div>
                <div>{error}</div>
                {isLocked && (
                  <div className="mt-2 text-xs">
                    <i className="fa-solid fa-info-circle mr-1" />
                    Votre compte est bloqué après 5 tentatives échouées.
                    Contactez l'IT principal pour le débloquer.
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                Nom d'utilisateur
              </label>
              <div className="relative">
                <i className="fa-solid fa-user absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="admin"
                  disabled={isLocked}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm disabled:bg-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <i className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  disabled={isLocked}
                  className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm disabled:bg-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-500"
                >
                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || isLocked}
              className="w-full bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-lg flex items-center justify-center gap-2 transition"
            >
              {submitting ? (
                <>
                  <Loader size="sm" color="white" />
                  <span>Connexion…</span>
                </>
              ) : isLocked ? (
                <>
                  <i className="fa-solid fa-lock text-red-500" />
                  <span>Compte verrouillé</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-arrow-right-to-bracket text-amber-500" />
                  <span>Se connecter</span>
                </>
              )}
            </button>
          </form>

          {remaining !== null && remaining > 0 && !isLocked && (
            <div className="mt-4 text-center text-xs text-slate-500">
              <i className="fa-solid fa-shield-halved mr-1 text-amber-500" />
              {remaining} tentative{remaining > 1 ? 's' : ''} restante{remaining > 1 ? 's' : ''} avant verrouillage
            </div>
          )}

          <p className="text-center text-xs text-slate-400 mt-6">
            © 2026 IVOIRE CONSTRUCT BTP — Accès restreint
          </p>
        </div>
      </div>
    </div>
  )
}
