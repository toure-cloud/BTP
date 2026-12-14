import { useEffect, useRef, useState } from 'react'
import { postQuote } from '../../api/quotes'
import { useToast } from '../ui/Toast'
import Loader from '../ui/Loader'
import {
  sanitizePhone, isValidPhone, isValidEmail, isValidName, validateDocFile,
} from '../../utils/validators'

const NATURES = [
  "Bâtiment Tout Corps d'État (TCE)",
  'Génie Civil & Ouvrages d\'Art',
  'VRD, Terrassement & Assainissement',
  'Réhabilitation & Maintenance',
]

const CLIENT_TYPES = [
  { value: 'particulier', label: 'Particulier', icon: 'fa-user' },
  { value: 'entreprise', label: 'Entreprise / Promoteur', icon: 'fa-building' },
  { value: 'institutionnel', label: 'Institutionnel / Public', icon: 'fa-landmark' },
]

const BUDGETS = [
  'Moins de 50 Millions FCFA',
  '50 à 150 Millions FCFA',
  '150 à 500 Millions FCFA',
  'Plus de 500 Millions FCFA',
  'À définir après étude',
]

const INITIAL_FORM = {
  client_type: 'particulier',
  // Commun
  name: '',
  phone: '',
  email: '',
  location: '',
  nature: NATURES[0],
  budget: BUDGETS[0],
  description: '',
  // Entreprise
  company_name: '',
  company_rccm: '',
  company_cc: '',
  company_contact_name: '',
  // Institutionnel
  institution_name: '',
  institution_ref: '',
  institution_responsible: '',
}

export default function QuoteSection({ preselectedNature, setPreselectedNature }) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [reference, setReference] = useState('')
  const toast = useToast()
  const fileLabelRef = useRef(null)

  useEffect(() => {
    if (preselectedNature) {
      setForm((f) => ({ ...f, nature: preselectedNature }))
      setPreselectedNature?.(null)
    }
  }, [preselectedNature, setPreselectedNature])

  const update = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  // Changement de profil → reset des champs spécifiques
  const changeClientType = (newType) => {
    setForm((f) => ({
      ...f,
      client_type: newType,
      // Reset conditionnels
      ...(newType !== 'entreprise' && {
        company_name: '', company_rccm: '', company_cc: '', company_contact_name: '',
      }),
      ...(newType !== 'institutionnel' && {
        institution_name: '', institution_ref: '', institution_responsible: '',
      }),
    }))
    setErrors({})
  }

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    const err = validateDocFile(f)
    if (err) {
      setErrors((prev) => ({ ...prev, file: err }))
      setFile(null)
      if (fileLabelRef.current)
        fileLabelRef.current.textContent = 'Cliquez pour joindre vos plans ou documents techniques'
      return
    }
    setErrors((prev) => ({ ...prev, file: undefined }))
    setFile(f)
    if (fileLabelRef.current) fileLabelRef.current.textContent = `Fichier joint : ${f.name}`
  }

  const validateAll = () => {
    const newErrors = {}

    // Communs
    if (!isValidName(form.name))
      newErrors.name = 'Nom invalide (2 à 200 caractères).'
    if (!isValidPhone(form.phone))
      newErrors.phone = 'Numéro invalide (8 à 15 chiffres). Ex : +225 07 00 00 00 00.'
    if (!isValidEmail(form.email))
      newErrors.email = 'Adresse email invalide.'
    if (!form.location || form.location.trim().length < 3)
      newErrors.location = 'Précisez la localisation du chantier.'
    if (!form.description || form.description.trim().length < 10)
      newErrors.description = 'Décrivez le projet (10 caractères minimum).'

    // Conditionnels ENTREPRISE
    if (form.client_type === 'entreprise') {
      if (!form.company_name || form.company_name.trim().length < 2)
        newErrors.company_name = 'La raison sociale est obligatoire.'
      if (!form.company_rccm || form.company_rccm.trim().length < 4)
        newErrors.company_rccm = 'Le N° RCCM est obligatoire.'
    }

    // Conditionnels INSTITUTIONNEL
    if (form.client_type === 'institutionnel') {
      if (!form.institution_name || form.institution_name.trim().length < 2)
        newErrors.institution_name = "Le nom de l'institution est obligatoire."
    }

    if (file) {
      const fileErr = validateDocFile(file)
      if (fileErr) newErrors.file = fileErr
    }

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
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (file) fd.append('attachment', file)

    try {
      const { data } = await postQuote(fd)
      setReference(data.reference)
      setSuccess(true)
      toast.show('Votre demande a bien été transmise.', 'success')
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

  const reset = () => {
    setForm(INITIAL_FORM)
    setFile(null)
    setErrors({})
    setSuccess(false)
    if (fileLabelRef.current)
      fileLabelRef.current.textContent = 'Cliquez pour joindre vos plans ou documents techniques'
  }

  return (
    <section id="devis" className="py-20 sm:py-24 bg-slate-100 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Colonne gauche : infos */}
          <div className="lg:col-span-5">
            <span className="text-amber-600 font-bold uppercase tracking-widest text-xs block mb-2">
              Bureau d'études &amp; Chiffrage
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-navy-900 uppercase tracking-tight mb-5">
              Demander un devis ou une étude technique
            </h2>
            <p className="text-slate-600 text-base leading-relaxed mb-8">
              Transmettez-nous les caractéristiques de votre projet ainsi que vos plans ou cahiers des charges. Notre bureau d'études vous recontacte sous <strong>72 heures ouvrées</strong>.
            </p>

            <div className="space-y-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              {[
                { n: 1, t: 'Analyse technique du dossier', d: 'Vérification des métrés, contraintes de sol et délais souhaités.' },
                { n: 2, t: 'Visite de site si nécessaire', d: "Déplacement d'un ingénieur sur le terrain." },
                { n: 3, t: 'Remise du devis détaillé', d: 'Bordereau des prix unitaires, planning prévisionnel et variantes.' },
              ].map((s) => (
                <div key={s.n} className="flex items-start gap-4">
                  <span className={`w-8 h-8 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${s.n === 3 ? 'bg-amber-500 text-navy-900' : 'bg-navy-900 text-amber-500'}`}>
                    {s.n}
                  </span>
                  <div>
                    <h4 className="font-bold text-navy-900 text-sm">{s.t}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Colonne droite : formulaire */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-lg">
              {success ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl">
                    <i className="fa-solid fa-check" />
                  </div>
                  <h3 className="font-display font-bold text-2xl text-navy-900 uppercase">
                    Demande d'étude enregistrée !
                  </h3>
                  <p className="text-slate-600 text-sm max-w-md mx-auto">
                    Merci <strong>{form.name}</strong>. Votre dossier a été transmis à notre équipe technique.
                    Référence : <span className="font-mono font-bold text-amber-600">{reference}</span>.
                  </p>
                  <button onClick={reset} className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 font-semibold text-xs transition">
                    Soumettre une nouvelle demande
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {/* ─── Profil du client ─── */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-navy-900 mb-2">
                      Profil du Maître d'Ouvrage *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {CLIENT_TYPES.map((c) => (
                        <label key={c.value} className="cursor-pointer">
                          <input
                            type="radio"
                            name="clientType"
                            value={c.value}
                            className="peer sr-only"
                            checked={form.client_type === c.value}
                            onChange={() => changeClientType(c.value)}
                          />
                          <div className="p-3.5 rounded-xl border border-slate-200 text-center text-sm font-semibold text-slate-600 peer-checked:border-amber-500 peer-checked:bg-amber-500/10 peer-checked:text-navy-900 transition">
                            <i className={`fa-solid ${c.icon} mr-1.5 text-amber-500`} />
                            {c.label}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* ─── Champs spécifiques ENTREPRISE ─── */}
                  {form.client_type === 'entreprise' && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <i className="fa-solid fa-building text-amber-600" />
                        <span className="text-xs font-bold uppercase text-amber-800">
                          Informations entreprise
                        </span>
                      </div>

                      <Field
                        label="Raison sociale *"
                        value={form.company_name}
                        onChange={(v) => update('company_name', v)}
                        placeholder="SCI Horizon SARL"
                        required
                        error={errors.company_name}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                          label="N° RCCM *"
                          value={form.company_rccm}
                          onChange={(v) => update('company_rccm', v.toUpperCase())}
                          placeholder="CI-ABJ-2020-B-12345"
                          required
                          error={errors.company_rccm}
                        />
                        <Field
                          label="N° Compte Contribuable"
                          value={form.company_cc}
                          onChange={(v) => update('company_cc', v.toUpperCase())}
                          placeholder="1234567 A"
                          error={errors.company_cc}
                        />
                      </div>

                      <Field
                        label="Nom du contact dans l'entreprise"
                        value={form.company_contact_name}
                        onChange={(v) => update('company_contact_name', v)}
                        placeholder="Kouassi Jean"
                        error={errors.company_contact_name}
                      />
                    </div>
                  )}

                  {/* ─── Champs spécifiques INSTITUTIONNEL ─── */}
                  {form.client_type === 'institutionnel' && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <i className="fa-solid fa-landmark text-blue-600" />
                        <span className="text-xs font-bold uppercase text-blue-800">
                          Informations institution
                        </span>
                      </div>

                      <Field
                        label="Nom de l'institution *"
                        value={form.institution_name}
                        onChange={(v) => update('institution_name', v)}
                        placeholder="Ministère de l'Équipement"
                        required
                        error={errors.institution_name}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                          label="Référence de l'appel d'offres"
                          value={form.institution_ref}
                          onChange={(v) => update('institution_ref', v)}
                          placeholder="AOO-2026-001"
                          error={errors.institution_ref}
                        />
                        <Field
                          label="Nom du responsable"
                          value={form.institution_responsible}
                          onChange={(v) => update('institution_responsible', v)}
                          placeholder="M. le Directeur"
                          error={errors.institution_responsible}
                        />
                      </div>
                    </div>
                  )}

                  {/* ─── Champs communs ─── */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Field
                      label={form.client_type === 'particulier' ? 'Nom complet *' : 'Nom du contact *'}
                      value={form.name}
                      onChange={(v) => update('name', v)}
                      placeholder={form.client_type === 'particulier' ? 'Kouassi Jean' : 'Kouassi Jean (contact)'}
                      required
                      error={errors.name}
                    />
                    <Field
                      label="Téléphone / WhatsApp *"
                      value={form.phone}
                      onChange={(v) => update('phone', sanitizePhone(v))}
                      placeholder="+225 07 00 00 00 00"
                      required
                      type="tel"
                      error={errors.phone}
                    />
                    <Field
                      label="Email professionnel *"
                      value={form.email}
                      onChange={(v) => update('email', v)}
                      placeholder="contact@entreprise.ci"
                      required
                      type="email"
                      error={errors.email}
                    />
                    <Field
                      label="Localisation du chantier *"
                      value={form.location}
                      onChange={(v) => update('location', v)}
                      placeholder="Abidjan Cocody..."
                      required
                      error={errors.location}
                    />
                  </div>

                  {/* ─── Nature & Budget ─── */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <SelectField
                      label="Nature des travaux *"
                      value={form.nature}
                      onChange={(v) => update('nature', v)}
                      options={NATURES}
                    />
                    <SelectField
                      label="Budget estimatif (FCFA)"
                      value={form.budget}
                      onChange={(v) => update('budget', v)}
                      options={BUDGETS}
                    />
                  </div>

                  {/* ─── Pièce jointe ─── */}
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                      Pièces jointes (PDF, DWG, ZIP, JPG — Max 20 Mo)
                    </label>
                    <label className={`flex flex-col items-center justify-center w-full p-5 border-2 border-dashed rounded-xl cursor-pointer transition ${
                      errors.file
                        ? 'border-red-400 bg-red-50'
                        : 'border-slate-300 hover:border-amber-500 bg-slate-50 hover:bg-amber-500/5'
                    }`}>
                      <i className="fa-solid fa-cloud-arrow-up text-2xl text-amber-500 mb-2" />
                      <span ref={fileLabelRef} className="text-sm font-semibold text-navy-900">
                        Cliquez pour joindre vos plans ou documents techniques
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.dwg,.zip,.jpg,.jpeg,.png"
                        onChange={handleFile}
                      />
                    </label>
                    {errors.file && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <i className="fa-solid fa-circle-exclamation" /> {errors.file}
                      </p>
                    )}
                  </div>

                  {/* ─── Description ─── */}
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                      Description du projet *
                    </label>
                    <textarea
                      rows="3"
                      required
                      value={form.description}
                      onChange={(e) => update('description', e.target.value)}
                      placeholder="Surface, nombre de niveaux, état du terrain..."
                      className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none text-sm ${
                        errors.description
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                          : 'border-slate-300 focus:border-amber-500 focus:ring-amber-500/20'
                      }`}
                    />
                    {errors.description && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <i className="fa-solid fa-circle-exclamation" /> {errors.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-3 transition"
                  >
                    {loading ? <Loader size="sm" color="white" /> : <i className="fa-solid fa-paper-plane text-amber-500" />}
                    <span>{loading ? 'Envoi en cours…' : 'Transmettre mon dossier'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ───────────────────────────────────────────
// Sous-composants
// ───────────────────────────────────────────
function Field({ label, value, onChange, placeholder, required, type = 'text', error }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none text-sm ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
            : 'border-slate-300 focus:border-amber-500 focus:ring-amber-500/20'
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

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm bg-white"
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}
