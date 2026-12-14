import { useState } from 'react'
import { postMessage } from '../../api/contact'
import { useToast } from '../ui/Toast'
import Loader from '../ui/Loader'
import {
  sanitizePhone, isValidPhone, isValidEmail, isValidName,
} from '../../utils/validators'

const INITIAL = { name: '', email: '', phone: '', subject: '', message: '' }

export default function ContactSection() {
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const toast = useToast()

  const update = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = {}
    if (!isValidName(form.name)) newErrors.name = 'Nom invalide.'
    if (!isValidEmail(form.email)) newErrors.email = 'Email invalide.'
    if (form.phone && !isValidPhone(form.phone)) newErrors.phone = 'Numéro invalide.'
    if (!form.subject || form.subject.trim().length < 3)
      newErrors.subject = 'Précisez un sujet (3 caractères min).'
    if (!form.message || form.message.trim().length < 10)
      newErrors.message = 'Message trop court (10 caractères min).'

    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      toast.show('Corrigez les champs en rouge.', 'error')
      return
    }

    setLoading(true)
    try {
      await postMessage(form)
      setSent(true)
      setForm(INITIAL)
      toast.show('Message envoyé !', 'success')
    } catch (err) {
      const backendErrors = err.response?.data || {}
      const mapped = {}
      Object.entries(backendErrors).forEach(([k, v]) => {
        mapped[k] = Array.isArray(v) ? v[0] : v
      })
      setErrors(mapped)
      toast.show('Vérifiez le formulaire.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-amber-600 font-bold uppercase tracking-widest text-xs block mb-2">
            Contact
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-navy-900 uppercase tracking-tight">
            Une question ? Écrivez-nous
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-lg">
          {sent ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl mb-4">
                <i className="fa-solid fa-check" />
              </div>
              <h3 className="font-display font-bold text-2xl text-navy-900 uppercase mb-2">
                Message envoyé !
              </h3>
              <p className="text-slate-600 text-sm mb-4">Nous vous répondrons dans les plus brefs délais.</p>
              <button onClick={() => setSent(false)} className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 font-semibold text-xs">
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField label="Nom complet *" value={form.name} onChange={(v) => update('name', v)} placeholder="Kouassi Jean" error={errors.name} />
                <FormField label="Email *" value={form.email} onChange={(v) => update('email', v)} placeholder="vous@email.ci" type="email" error={errors.email} />
                <FormField label="Téléphone" value={form.phone} onChange={(v) => update('phone', sanitizePhone(v))} placeholder="+225 07 00 00 00 00" type="tel" error={errors.phone} />
                <FormField label="Sujet *" value={form.subject} onChange={(v) => update('subject', v)} placeholder="Demande d'information" error={errors.subject} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Message *</label>
                <textarea
                  rows="4"
                  value={form.message}
                  onChange={(e) => update('message', e.target.value)}
                  placeholder="Décrivez votre demande..."
                  className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none text-sm ${
                    errors.message ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-300 focus:border-amber-500 focus:ring-amber-500/20'
                  }`}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <i className="fa-solid fa-circle-exclamation" /> {errors.message}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-lg flex items-center justify-center gap-3 transition"
              >
                {loading ? <Loader size="sm" color="white" /> : <i className="fa-solid fa-paper-plane text-amber-500" />}
                {loading ? 'Envoi…' : 'Envoyer le message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function FormField({ label, value, onChange, placeholder, type = 'text', error }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none text-sm ${
          error ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-300 focus:border-amber-500 focus:ring-amber-500/20'
        }`}
      />
      {error && (
        <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
          <i className="fa-solid fa-circle-exclamation" /> {error}
        </p>
      )}
    </div>
  )
}
