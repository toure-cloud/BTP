import { useEffect, useState } from 'react'
import { getJobs, createJob, updateJob, deleteJob } from '../../api/careers'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'

const EMPTY = { title: '', contract_type: 'CDI', location: '', description: '', is_active: true, order: 1 }
const CONTRACTS = ['CDI', 'CDD', 'Stage', 'Freelance']

export default function JobsListPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try { const { data } = await getJobs(); setItems(data) }
    catch { toast.show('Erreur.', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleSave = async (form) => {
    try {
      if (form.id) await updateJob(form.id, form)
      else await createJob(form)
      toast.show('Enregistré.', 'success')
      setEditing(null); load()
    } catch { toast.show('Erreur.', 'error') }
  }

  const handleDelete = async () => {
    try {
      await deleteJob(confirmDelete.id)
      toast.show('Offre supprimée.', 'success')
      setConfirmDelete(null); load()
    } catch { toast.show('Erreur.', 'error') }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">Offres d'emploi</h1>
          <p className="text-slate-600 text-sm mt-1">Gérer les offres publiées sur le site.</p>
        </div>
        <button onClick={() => setEditing(EMPTY)} className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold px-5 py-3 rounded-xl">
          <i className="fa-solid fa-plus" /> Nouvelle offre
        </button>
      </div>

      {loading ? <Loader /> : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-3" />
          <p className="text-slate-500">Aucune offre.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((j) => (
            <div key={j.id} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-start justify-between mb-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${j.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {j.is_active ? 'Active' : 'Inactive'}
                </span>
                <span className="text-xs text-slate-500"><i className="fa-solid fa-location-dot mr-1" />{j.location}</span>
              </div>
              <h3 className="font-display font-bold text-lg text-navy-900 uppercase">{j.title}</h3>
              <p className="text-xs text-amber-600 font-bold mb-2">{j.contract_display}</p>
              <p className="text-sm text-slate-600 line-clamp-2 mb-3">{j.description}</p>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button onClick={() => setEditing(j)} className="flex-1 py-2 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold">Éditer</button>
                <button onClick={() => setConfirmDelete(j)} className="py-2 px-3 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 text-xs"><i className="fa-solid fa-trash" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Éditer' : 'Nouvelle offre'}>
        {editing && <JobForm job={editing} onSave={handleSave} onCancel={() => setEditing(null)} />}
      </Modal>

      <ConfirmDialog open={!!confirmDelete} onCancel={() => setConfirmDelete(null)} onConfirm={handleDelete}
        title="Supprimer cette offre ?" message={`« ${confirmDelete?.title} » sera supprimée.`} />
    </div>
  )
}

function JobForm({ job, onSave, onCancel }) {
  const [form, setForm] = useState(job)
  const update = (k, v) => setForm({ ...form, [k]: v })

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form) }} className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Titre *</label>
        <input required value={form.title} onChange={(e) => update('title', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Contrat</label>
          <select value={form.contract_type} onChange={(e) => update('contract_type', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
            {CONTRACTS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Lieu</label>
          <input value={form.location} onChange={(e) => update('location', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Description *</label>
        <textarea required rows="4" value={form.description} onChange={(e) => update('description', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => update('is_active', e.target.checked)} className="w-4 h-4 accent-amber-500" /><span className="text-sm font-semibold">Active</span></label>
        <input type="number" value={form.order} onChange={(e) => update('order', parseInt(e.target.value) || 0)} className="w-24 px-3 py-2 rounded-lg border border-slate-300 text-sm" />
      </div>
      <div className="flex justify-end gap-3 pt-3 border-t">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold">Annuler</button>
        <button type="submit" className="px-6 py-2.5 rounded-xl bg-amber-500 text-navy-900 font-bold text-sm">Enregistrer</button>
      </div>
    </form>
  )
}
