import { useEffect, useState } from 'react'
import { getApplications, setApplicationStatus, deleteApplication } from '../../api/careers'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import StatusBadge from '../../components/ui/StatusBadge'
import { useToast } from '../../components/ui/Toast'
import { formatDate, APP_STATUS } from '../../utils/formatters'

export default function ApplicationsListPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getApplications()
      setItems(data)
    } catch { toast.show('Erreur.', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const changeStatus = async (item, newStatus) => {
    try {
      const { data } = await setApplicationStatus(item.id, newStatus)
      toast.show('Statut mis à jour.', 'success')
      setItems(items.map((i) => (i.id === item.id ? data : i)))
      if (selected?.id === item.id) setSelected(data)
    } catch { toast.show('Erreur.', 'error') }
  }

  const handleDelete = async () => {
    try {
      await deleteApplication(confirmDelete.id)
      toast.show('Candidature supprimée.', 'success')
      setConfirmDelete(null); load()
    } catch { toast.show('Erreur.', 'error') }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">Candidatures</h1>
        <p className="text-slate-600 text-sm mt-1">CV et candidatures reçus.</p>
      </div>

      {loading ? <Loader /> : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-3" />
          <p className="text-slate-500">Aucune candidature.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-4 py-3">Candidat</th>
                <th className="px-4 py-3 hidden md:table-cell">Poste</th>
                <th className="px-4 py-3 hidden lg:table-cell">Exp.</th>
                <th className="px-4 py-3 hidden lg:table-cell">Date</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => {
                const st = APP_STATUS[a.status]
                return (
                  <tr key={a.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-navy-900">{a.full_name}</div>
                      <div className="text-xs text-slate-500">{a.phone}</div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-slate-600">{a.job_title}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-slate-600">{a.experience_years} an(s)</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">{formatDate(a.created_at)}</td>
                    <td className="px-4 py-3"><StatusBadge label={st.label} color={st.color} /></td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setSelected(a)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-600" title="Détails">
                        <i className="fa-solid fa-eye" />
                      </button>
                      <button onClick={() => setConfirmDelete(a)} className="p-2 rounded-lg hover:bg-red-50 text-red-500" title="Supprimer">
                        <i className="fa-solid fa-trash" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Candidature — ${selected?.full_name || ''}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Nom" value={selected.full_name} />
              <Info label="Téléphone" value={selected.phone} />
              <Info label="Email" value={selected.email || '—'} />
              <Info label="Poste" value={selected.job_title} />
              <Info label="Expérience" value={`${selected.experience_years} an(s)`} />
              <Info label="Date" value={formatDate(selected.created_at)} />
              <Info label="Statut" value={<StatusBadge label={APP_STATUS[selected.status].label} color={APP_STATUS[selected.status].color} />} />
            </div>

            {selected.cv_url && (
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-700 mb-1">CV</h4>
                <a href={selected.cv_url} target="_blank" rel="noopener"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800">
                  <i className="fa-solid fa-file-pdf text-amber-500" /> Télécharger le CV
                </a>
              </div>
            )}

            {selected.message && (
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-700 mb-1">Message</h4>
                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl whitespace-pre-wrap">{selected.message}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
              <span className="text-xs font-bold uppercase text-slate-500 self-center mr-2">Statut :</span>
              {['nouveau', 'vu', 'entretien', 'retenu', 'refuse'].map((s) => (
                <button key={s} onClick={() => changeStatus(selected, s)} disabled={selected.status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${selected.status === s ? 'bg-slate-200 text-slate-400' : 'bg-slate-100 hover:bg-amber-500 hover:text-navy-900 text-slate-700'}`}>
                  {APP_STATUS[s].label}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!confirmDelete} onCancel={() => setConfirmDelete(null)} onConfirm={handleDelete}
        title="Supprimer cette candidature ?" message={`${confirmDelete?.full_name} sera supprimé.`} />
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase font-bold">{label}</div>
      <div className="text-sm text-navy-900">{value}</div>
    </div>
  )
}
