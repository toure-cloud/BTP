import { useEffect, useState } from 'react'
import { getJobs, postApplication } from '../../api/careers'
import { useToast } from '../ui/Toast'
import Loader from '../ui/Loader'
import {
  sanitizePhone, isValidPhone, isValidEmail, isValidName, validateCvFile,
} from '../../utils/validators'

export default function CareersSection() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState(null)

  useEffect(() => {
    getJobs()
      .then(({ data }) => setJobs(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="carrieres" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-amber-600 font-bold uppercase tracking-widest text-xs block mb-2">
              Rejoignez nos équipes terrain
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-navy-900 uppercase tracking-tight">
              Carrières &amp; Recrutement BTP
            </h2>
          </div>
          <p className="text-slate-600 max-w-md text-sm">
            Nous recrutons régulièrement des profils techniques rigoureux pour accompagner la croissance de nos chantiers en Côte d'Ivoire.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-10"><Loader /></div>
        ) : jobs.length === 0 ? (
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-12 text-center">
            <i className="fa-solid fa-briefcase text-4xl text-slate-300 mb-3" />
            <p className="text-slate-500">Aucune offre d'emploi actuellement.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {jobs.map((j) => (
              <div key={j.id} className="rounded-2xl border border-slate-200 p-6 hover:border-amber-500 transition flex flex-col justify-between bg-slate-50/50">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 font-bold text-xs">
                      {j.contract_display}
                    </span>
                    <span className="text-xs text-slate-500">
                      <i className="fa-solid fa-location-dot mr-1" />
                      {j.location}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xl text-navy-900 uppercase mb-2">{j.title}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed mb-5 whitespace-pre-wrap">{j.description}</p>
                </div>
                <button
                  onClick={() => setSelectedJob(j)}
                  className="w-full py-3 px-4 rounded-xl bg-white border border-slate-300 hover:bg-navy-900 hover:text-white hover:border-navy-900 text-navy-900 font-bold text-xs transition"
                >
                  Postuler à cette offre <i className="fa-solid fa-arrow-right ml-1.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedJob && <ApplyModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </section>
  )
}

// ───────────────────────────────────────────
// Modale de candidature
// ───────────────────────────────────────────
function ApplyModal({ job, onClose }) {
  const [form, setForm] = useState({
    full_name: '', phone: '', email: '', experience_years: '', message: '',
  })
  const [cv, setCv] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const update = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const handleCv = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const err = validateCvFile(file)
    if (err) {
      setErrors((prev) => ({ ...prev, cv: err }))
      setCv(null)
      return
    }
    setErrors((prev) => ({ ...prev, cv: undefined }))
    setCv(file)
  }

  const validateAll = () => {
    const newErrors = {}
    if (!isValidName(form.full_name))
      newErrors.full_name = 'Nom complet invalide (2 à 200 caractères).'
    if (!isValidPhone(form.phone))
      newErrors.phone = 'Numéro invalide (8 à 15 chiffres).'
    if (form.email && !isValidEmail(form.email))
      newErrors.email = 'Adresse email invalide.'
    const exp = Number(form.experience_years)
    if (Number.isNaN(exp) || exp < 0 || exp > 60)
      newErrors.experience_years = "Indiquez une expérience valide (0 à 60 ans)."
    const cvErr = validateCvFile(cv)
    if (cvErr) newErrors.cv = cvErr
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = validateAll()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      toast.show('Corrigez les champs en rouge.', 'error')
      return
    }

    setLoading(true)
    const fd = new FormData()
    fd.append('job', job.id)
    fd.append('job_title', job.title)
    fd.append('full_name', form.full_name)
    fd.append('phone', form.phone)
    fd.append('email', form.email)
    fd.append('experience_years', form.experience_years || 0)
    fd.append('message', form.message || '')
    fd.append('cv', cv)

    try {
      await postApplication(fd)
      toast.show('Candidature envoyée avec succès !', 'success')
      onClose()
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Recrutement BTP</span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <h3 className="font-display font-bold text-2xl text-navy-900 uppercase mb-4">{job.title}</h3>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <ModalField
            label="Nom & Prénoms *"
            value={form.full_name}
            onChange={(v) => update('full_name', v)}
            placeholder="Yao Marie"
            error={errors.full_name}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ModalField
              label="Téléphone *"
              value={form.phone}
              onChange={(v) => update('phone', sanitizePhone(v))}
              placeholder="+225 07 00 00 00 00"
              type="tel"
              error={errors.phone}
            />
            <ModalField
              label="Expérience (années) *"
              value={form.experience_years}
              onChange={(v) => update('experience_years', v)}
              placeholder="5"
              type="number"
              error={errors.experience_years}
            />
          </div>

          <ModalField
            label="Email"
            value={form.email}
            onChange={(v) => update('email', v)}
            placeholder="marie@email.ci"
            type="email"
            error={errors.email}
          />

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">CV (PDF) *</label>
            <input
              type="file"
              accept=".pdf"
              onChange={handleCv}
              className={`w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-semibold ${
                errors.cv
                  ? 'file:bg-red-100 file:text-red-700'
                  : 'file:bg-amber-500/15 file:text-amber-700'
              }`}
            />
            {errors.cv && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <i className="fa-solid fa-circle-exclamation" /> {errors.cv}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Message (optionnel)</label>
            <textarea
              rows="2"
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm"
              placeholder="Disponibilité, motivations..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? <Loader size="sm" color="white" /> : <i className="fa-solid fa-paper-plane text-amber-500" />}
            {loading ? 'Envoi…' : 'Envoyer ma candidature'}
          </button>
        </form>
      </div>
    </div>
  )
}

function ModalField({ label, value, onChange, placeholder, type = 'text', error }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${
          error
            ? 'border-red-500 focus:border-red-500'
            : 'border-slate-300 focus:border-amber-500'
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
