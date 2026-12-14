import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useToast } from '../../components/ui/Toast'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { ICONS_LIST } from '../../utils/constants'

const EMPTY = { icon: 'fa-medal', title: '', description: '', order: 1 }

export default function QsePillarsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/company/qse/')
      setItems(data)
    } catch { toast.show('Erreur.', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleSave = async (form) => {
    try {
      if (form.id) await api.put(`/company/qse/${form.id}/`, form)
      else await api.post('/company/qse/', form)
      toast.show('Enregistré.', 'success')
      setEditing(null); load()
    } catch { toast.show('Erreur.', 'error') }
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/company/qse/${confirmDelete.id}/`)
      toast.show('Supprimé.', 'success')
      setConfirmDelete(null); load()
    } catch { toast.show('Erreur.', 'error') }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">Piliers QSE</h1>
          <p className="text-slate-600 text-sm mt-1">Qualité · Sécurité · Environnement.</p>
        </div>
        <button onClick={() => setEditing(EMPTY)} className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold px-5 py-3 rounded-xl">
          <i className="fa-solid fa-plus" /> Ajouter
        </button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {items.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
              <i className={`fa-solid ${s.icon} text-3xl text-amber-500 mb-2`} />
              <div className="font-display font-bold text-lg text-navy-900 uppercase">{s.title}</div>
              <p className="text-xs text-slate-500 mb-3 mt-1">{s.description}</p>
              <div className="flex justify-center gap-2">
                <button onClick={() => setEditing(s)} className="p-2 rounded-lg hover:bg-slate-100"><i className="fa-solid fa-pen text-slate-500" /></button>
                <button onClick={() => setConfirmDelete(s)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><i className="fa-solid fa-trash" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Éditer' : 'Nouveau pilier'}>
        {editing && <PillarForm pillar={editing} onSave={handleSave} onCancel={() => setEditing(null)} />}
      </Modal>

      <ConfirmDialog open={!!confirmDelete} onCancel={() => setConfirmDelete(null)} onConfirm={handleDelete}
        title="Supprimer ce pilier ?" message={`« ${confirmDelete?.title} » sera supprimé.`} />
    </div>
  )
}

function PillarForm({ pillar, onSave, onCancel }) {
  const [form, setForm] = useState(pillar)
  const update = (k, v) => setForm({ ...form, [k]: v })

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form) }} className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Icône</label>
        <div className="flex gap-2 items-center">
          <div className="w-10 h-10 rounded-lg bg-amber-500/15 text-amber-600 flex items-center justify-center">
            <i className={`fa-solid ${form.icon}`} />
          </div>
          <select value={form.icon} onChange={(e) => update('icon', e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
            {ICONS_LIST.map((ic) => <option key={ic}>{ic}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Titre *</label>
        <input required value={form.title} onChange={(e) => update('title', e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Description *</label>
        <input required value={form.description} onChange={(e) => update('description', e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Ordre</label>
        <input type="number" value={form.order} onChange={(e) => update('order', parseInt(e.target.value) || 0)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div className="flex justify-end gap-3 pt-3 border-t">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold">Annuler</button>
        <button type="submit" className="px-6 py-2.5 rounded-xl bg-amber-500 text-navy-900 font-bold text-sm">Enregistrer</button>
      </div>
    </form>
  )
}
