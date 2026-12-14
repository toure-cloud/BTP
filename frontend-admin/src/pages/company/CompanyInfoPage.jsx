import { useEffect, useState } from 'react'
import { getCompanyInfo, updateCompanyInfo } from '../../api/company'
import { useToast } from '../../components/ui/Toast'
import ImageUploader from '../../components/ui/ImageUploader'
import Loader from '../../components/ui/Loader'

export default function CompanyInfoPage() {
  const [form, setForm] = useState(null)
  const [logo, setLogo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    getCompanyInfo()
      .then(({ data }) => setForm(data))
      .catch(() => toast.show('Impossible de charger les infos.', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const update = (key, value) => setForm({ ...form, [key]: value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => {
      if (['id', 'logo', 'logo_url'].includes(k)) return
      if (v !== null && v !== undefined) fd.append(k, v)
    })
    if (logo) fd.append('logo', logo)
    try {
      await updateCompanyInfo(fd)
      toast.show('Informations enregistrées.', 'success')
      setLogo(null)
    } catch {
      toast.show('Erreur lors de l\'enregistrement.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) {
    return <div className="flex justify-center py-20"><Loader /></div>
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">
          Informations entreprise
        </h1>
        <p className="text-slate-600 mt-1 text-sm">Coordonnées affichées dans le header et footer.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Nom de l'entreprise *</label>
            <input type="text" required value={form.name || ''} onChange={(e) => update('name', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Slogan</label>
            <input type="text" value={form.slogan || ''} onChange={(e) => update('slogan', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Description</label>
            <textarea rows="3" value={form.description || ''} onChange={(e) => update('description', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div className="sm:col-span-2">
            <ImageUploader label="Logo" currentUrl={form.logo_url} onChange={setLogo} />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Téléphone</label>
            <input type="text" value={form.phone || ''} onChange={(e) => update('phone', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Email</label>
            <input type="email" value={form.email || ''} onChange={(e) => update('email', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">WhatsApp</label>
            <input type="text" value={form.whatsapp || ''} onChange={(e) => update('whatsapp', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Horaires</label>
            <input type="text" value={form.hours || ''} onChange={(e) => update('hours', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Adresse</label>
            <input type="text" value={form.address || ''} onChange={(e) => update('address', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Facebook</label>
            <input type="url" value={form.facebook || ''} onChange={(e) => update('facebook', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">LinkedIn</label>
            <input type="url" value={form.linkedin || ''} onChange={(e) => update('linkedin', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button type="submit" disabled={saving}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm disabled:opacity-60">
            {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
          </button>
        </div>
      </form>
    </div>
  )
}
