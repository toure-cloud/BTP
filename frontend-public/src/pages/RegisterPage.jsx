import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useClientAuth } from '../context/ClientAuthContext'
import { useToast } from '../components/ui/Toast'
import Loader from '../components/ui/Loader'
import TopBar from '../components/layout/TopBar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import SocialFloat from '../components/layout/SocialFloat'
import { isValidName, isValidEmail, sanitizePhone, isValidPhone } from '../utils/validators'

export default function RegisterPage() {
  const { register, isAuthenticated } = useClientAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState({
    username: '', email: '', first_name: '', last_name: '',
    phone: '', company_name: '', password: '', password2: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    navigate('/mon-devis')
    return null
  }

  const update = (k, v) => {
    setForm({ ...form, [k]: v })
    if (errors[k]) setErrors({ ...errors, [k]: undefined })
  }

  const validate = () => {
    const e = {}
    if (!form.username || form.username.length < 3) e.username = 'Minimum 3 caractères.'
    if (!isValidEmail(form.email)) e.email = 'Email invalide.'
    if (!form.first_name || !isValidName(form.first_name)) e.first_name = 'Prénom requis.'
    if (!form.last_name || !isValidName(form.last_name)) e.last_name = 'Nom requis.'
    if (!isValidPhone(form.phone)) e.phone = 'Numéro invalide.'
    if (!form.password || form.password.length < 8) e.password = 'Mot de passe : 8 caractères minimum.'
    if (form.password !== form.password2) e.password2 = 'Les mots de passe ne correspondent pas.'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      toast.show('Corrigez les champs en rouge.', 'error')
      return
    }
    setSubmitting(true)
    try {
      await register(form)
      toast.show('Compte créé ! Bienvenue.', 'success')
      navigate('/mon-devis', { replace: true })
    } catch (err) {
      const backendErrors = err.response?.data || {}
      const mapped = {}
      Object.entries(backendErrors).forEach(([k, v]) => {
        mapped[k] = Array.isArray(v) ? v[0] : v
      })
      setErrors(mapped)
      toast.show('Inscription impossible. Vérifiez les champs.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <TopBar />
      <Header />
      <main className="py-16">
        <div className="max-w-lg mx-auto px-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-lg">
            <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase mb-2">
              Créer un compte
            </h1>
            <p className="text-slate-600 text-sm mb-6">
              Un compte est requis pour soumettre et suivre votre demande de devis.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Field label="Nom d'utilisateur *" value={form.username}
                onChange={(v) => update('username', v)} error={errors.username}
                placeholder="kouassi_jean" />

              <div className="grid grid-cols-2 gap-3">
                <Field label="Prénom *" value={form.first_name}
                  onChange={(v) => update('first_name', v)} error={errors.first_name}
                  placeholder="Jean" />
                <Field label="Nom *" value={form.last_name}
                  onChange={(v) => update('last_name', v)} error={errors.last_name}
                  placeholder="Kouassi" />
              </div>

              <Field label="Email *" type="email" value={form.email}
                onChange={(v) => update('email', v)} error={errors.email}
                placeholder="jean@exemple.ci" />

              <Field label="Téléphone *" type="tel" value={form.phone}
                onChange={(v) => update('phone', sanitizePhone(v))} error={errors.phone}
                placeholder="+225 07 00 00 00 00" />

              <Field label="Entreprise (optionnel)" value={form.company_name}
                onChange={(v) => update('company_name', v)}
                placeholder="SCI Horizon" />

              <div className="grid grid-cols-2 gap-3">
                <Field label="Mot de passe *" type="password" value={form.password}
                  onChange={(v) => update('password', v)} error={errors.password}
                  placeholder="••••••••" />
                <Field label="Confirmer *" type="password" value={form.password2}
                  onChange={(v) => update('password2', v)} error={errors.password2}
                  placeholder="••••••••" />
              </div>

              <button type="submit" disabled={submitting}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-navy-900 font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2">
                {submitting ? <Loader size="sm" color="navy" /> : <i className="fa-solid fa-user-plus" />}
                <span>{submitting ? 'Création…' : 'Créer mon compte'}</span>
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Déjà un compte ?{' '}
              <Link to="/connexion" className="text-amber-600 font-bold hover:underline">
                Se connecter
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

function Field({ label, value, onChange, placeholder, type = 'text', error }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${
          error ? 'border-red-500' : 'border-slate-300 focus:border-amber-500'
        }`} />
      {error && <p className="mt-1 text-xs text-red-600">⚠ {error}</p>}
    </div>
  )
}
