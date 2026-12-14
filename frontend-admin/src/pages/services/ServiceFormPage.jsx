import { useState } from 'react'
import { createService, updateService } from '../../api/services'
import { useToast } from '../../components/ui/Toast'
import { ICONS_LIST } from '../../utils/constants'

const EMPTY = {
  pole_number: '01',
  icon: 'fa-building-columns',
  title: '',
  description: '',
  methodology: [],
  cta_label: 'Chiffrer un projet',
  order: 1,
  is_active: true,
}

export default function ServiceFormPage({ service, onSaved, onCancel }) {
  const [form, setForm] = useState(
    service
      ? { ...service, methodology: Array.isArray(service.methodology) ? service.methodology : [] }
      : EMPTY
  )
  const [methodologyText, setMethodologyText] = useState(
    (form.methodology || []).join('\n')
  )
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const update = (key, value) => {
    setForm({ ...form, [key]: value })
    if (errors[key]) setErrors({ ...errors, [key]: undefined })
  }

  const validate = () => {
    const newErrors = {}
    if (!form.title || form.title.trim().length < 3)
      newErrors.title = 'Le titre doit contenir au moins 3 caractères.'
    if (!form.description || form.description.trim().length < 10)
      newErrors.description = 'La description doit contenir au moins 10 caractères.'
    if (!/^\d{1,3}$/.test(form.pole_number))
      newErrors.pole_number = 'Le numéro de pôle doit contenir 1 à 3 chiffres.'
    if (form.order < 0 || form.order > 999)
      newErrors.order = "L'ordre doit être entre 0 et 999."
    if (methodologyText.trim().length > 0) {
      const items = methodologyText.split('\n').map((l) => l.trim()).filter(Boolean)
      if (items.length > 20)
        newErrors.methodology = 'Maximum 20 points de méthodologie.'
      if (items.some((i) => i.length > 300))
        newErrors.methodology = 'Chaque point doit faire moins de 300 caractères.'
    }
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      toast.show('Corrigez les champs en rouge.', 'error')
      return
    }

    setLoading(true)
    const payload = {
      ...form,
      methodology: methodologyText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    }
    try {
      if (service?.id) {
        await updateService(service.id, payload)
        toast.show('Service modifié.', 'success')
      } else {
        await createService(payload)
        toast.show('Service créé.', 'success')
      }
      onSaved()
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
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Pôle + Ordre */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
            Numéro du pôle *
          </label>
          <input
            type="text"
            value={form.pole_number}
            onChange={(e) => update('pole_number', e.target.value.replace(/\D/g, ''))}
            placeholder="01"
            maxLength={3}
            className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${
              errors.pole_number
                ? 'border-red-500 focus:border-red-500'
                : 'border-slate-300 focus:border-amber-500'
            }`}
          />
          {errors.pole_number && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <i className="fa-solid fa-circle-exclamation" /> {errors.pole_number}
            </p>
          )}
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
            Ordre d'affichage
          </label>
          <input
            type="number"
            min="0"
            max="999"
            value={form.order}
            onChange={(e) => update('order', parseInt(e.target.value) || 0)}
            className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${
              errors.order
                ? 'border-red-500 focus:border-red-500'
                : 'border-slate-300 focus:border-amber-500'
            }`}
          />
          {errors.order && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <i className="fa-solid fa-circle-exclamation" /> {errors.order}
            </p>
          )}
        </div>
      </div>

      {/* Icône */}
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
          Icône (Font Awesome)
        </label>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-lg bg-navy-900 text-amber-500 flex items-center justify-center">
            <i className={`fa-solid ${form.icon}`} />
          </div>
          <select
            value={form.icon}
            onChange={(e) => update('icon', e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm bg-white"
          >
            {ICONS_LIST.map((ic) => (
              <option key={ic} value={ic}>{ic}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Titre */}
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
          Titre *
        </label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          maxLength={200}
          placeholder="Bâtiment Tout Corps d'État"
          className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${
            errors.title
              ? 'border-red-500 focus:border-red-500'
              : 'border-slate-300 focus:border-amber-500'
          }`}
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
            <i className="fa-solid fa-circle-exclamation" /> {errors.title}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
          Description *
        </label>
        <textarea
          required
          rows="3"
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          maxLength={3000}
          placeholder="Réalisation complète d'immeubles..."
          className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${
            errors.description
              ? 'border-red-500 focus:border-red-500'
              : 'border-slate-300 focus:border-amber-500'
          }`}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
            <i className="fa-solid fa-circle-exclamation" /> {errors.description}
          </p>
        )}
      </div>

      {/* Méthodologie */}
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
          Méthodologie (un point par ligne)
        </label>
        <textarea
          rows="4"
          value={methodologyText}
          onChange={(e) => {
            setMethodologyText(e.target.value)
            if (errors.methodology) setErrors({ ...errors, methodology: undefined })
          }}
          placeholder={"Études d'exécution structurelles\nGros œuvre haute précision\nContrôle qualité"}
          className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm font-mono text-xs ${
            errors.methodology
              ? 'border-red-500 focus:border-red-500'
              : 'border-slate-300 focus:border-amber-500'
          }`}
        />
        {errors.methodology && (
          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
            <i className="fa-solid fa-circle-exclamation" /> {errors.methodology}
          </p>
        )}
      </div>

      {/* CTA + actif */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
            Libellé du bouton
          </label>
          <input
            type="text"
            value={form.cta_label}
            onChange={(e) => update('cta_label', e.target.value)}
            maxLength={100}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm"
          />
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => update('is_active', e.target.checked)}
              className="w-4 h-4 accent-amber-500"
            />
            <span className="text-sm font-semibold text-slate-700">Service actif</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm disabled:opacity-60"
        >
          {loading ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}
