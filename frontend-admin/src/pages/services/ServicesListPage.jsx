import { useEffect, useState } from 'react'
import { getServices, deleteService } from '../../api/services'
import ServiceFormPage from './ServiceFormPage'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'

export default function ServicesListPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null = fermé, {} = nouveau, obj = édition
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getServices()
      setServices(data)
    } catch {
      toast.show('Impossible de charger les services.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await deleteService(confirmDelete.id)
      toast.show('Service supprimé.', 'success')
      setConfirmDelete(null)
      load()
    } catch {
      toast.show('Erreur lors de la suppression.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">
            Pôles d'expertise
          </h1>
          <p className="text-slate-600 mt-1 text-sm">
            Gérez les métiers affichés sur le site public.
          </p>
        </div>
        <button
          onClick={() => setEditing({})}
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold px-5 py-3 rounded-xl shadow-sm transition"
        >
          <i className="fa-solid fa-plus" />
          <span>Nouveau service</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader /></div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-3" />
          <p className="text-slate-500">Aucun service pour le moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-navy-900 text-amber-500 flex items-center justify-center text-xl">
                  <i className={`fa-solid ${s.icon}`} />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                  Pôle {s.pole_number}
                </span>
              </div>
              <h3 className="font-display font-bold text-lg text-navy-900 uppercase mb-2">
                {s.title}
              </h3>
              <p className="text-sm text-slate-600 line-clamp-3 flex-1">{s.description}</p>
              <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setEditing(s)}
                  className="flex-1 py-2 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-sm font-semibold transition"
                >
                  <i className="fa-solid fa-pen mr-1.5" /> Éditer
                </button>
                <button
                  onClick={() => setConfirmDelete(s)}
                  className="py-2 px-3 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 text-sm transition"
                >
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Éditer un service' : 'Nouveau service'}
        size="lg"
      >
        {editing && (
          <ServiceFormPage
            service={editing.id ? editing : null}
            onSaved={() => { setEditing(null); load() }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Supprimer ce service ?"
        message={`« ${confirmDelete?.title} » sera définitivement supprimé.`}
      />
    </div>
  )
}
