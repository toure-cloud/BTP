import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useClientAuth } from '../context/ClientAuthContext'
import { useToast } from '../components/ui/Toast'
import Loader from '../components/ui/Loader'
import TopBar from '../components/layout/TopBar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import SocialFloat from '../components/layout/SocialFloat'

export default function LoginClientPage() {
  const { login, isAuthenticated } = useClientAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    navigate('/mon-devis')
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(form.username, form.password)
      toast.show('Connexion réussie.', 'success')
      const redirectTo = location.state?.from?.pathname || '/mon-devis'
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError('Identifiants invalides.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <TopBar />
      <Header />
      <main className="py-16">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-lg">
            <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase mb-2">
              Connexion
            </h1>
            <p className="text-slate-600 text-sm mb-6">
              Accédez à votre espace client pour suivre vos demandes de devis.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                <i className="fa-solid fa-circle-exclamation mr-2" /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Nom d'utilisateur</label>
                <input type="text" required autoComplete="username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Mot de passe</label>
                <input type="password" required autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
              </div>
              <button type="submit" disabled={submitting}
                className="w-full bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2">
                {submitting ? <Loader size="sm" color="white" /> : <i className="fa-solid fa-arrow-right-to-bracket text-amber-500" />}
                <span>{submitting ? 'Connexion…' : 'Se connecter'}</span>
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Pas encore de compte ?{' '}
              <Link to="/inscription" className="text-amber-600 font-bold hover:underline">
                Créer un compte
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
      <SocialFloat />
    </div>
  )
}
