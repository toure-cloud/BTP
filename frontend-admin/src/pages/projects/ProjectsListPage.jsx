import { useEffect, useState } from 'react'
import { getProjects, deleteProject } from '../../api/projects'
import ProjectFormPage from './ProjectFormPage'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'

export default function ProjectsListPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getProjects()
      setProjects(data)
    } catch {
      toast.show('Impossible de charger les réalisations.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await deleteProject(confirmDelete.slug)
      toast.show('Réalisation supprimée.', 'success')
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
            Réalisations
          </h1>
          <p className="text-slate-600 mt-1 text-sm">
            Gérez les chantiers visibles sur le site public.
          </p>
        </div>
        <button
          onClick={() => setEditing({})}
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold px-5 py-3 rounded-xl shadow-sm transition"
        >
          <i className="fa-solid fa-plus" />
          <span>Nouvelle réalisation</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader /></div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-3" />
          <p className="text-slate-500">Aucune réalisation pour le moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
              <div className="relative h-40 bg-navy-900">
                {p.cover_image_url ? (
                  <img src={p.cover_image_url} alt={p.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-500">
                    <i className="fa-solid fa-image text-3xl" />
                  </div>
                )}
                <span className={`absolute top-2 right-2 px-2.5 py-1 rounded-lg text-xs font-bold ${p.status === 'livre' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-navy-900'}`}>
                  {p.status_display}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                  {p.category}
                </span>
                <h3 className="font-display font-bold text-base text-navy-900 uppercase mb-2 line-clamp-2">
                  {p.title}
                </h3>
                <p className="text-xs text-slate-500 mb-3">{p.location} • {p.year}</p>
                <div className="flex gap-2 mt-auto pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setEditing(p)}
                    className="flex-1 py-2 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold transition"
                  >
                    <i className="fa-solid fa-pen mr-1" /> Éditer
                  </button>
                  <button
                    onClick={() => setConfirmDelete(p)}
                    className="py-2 px-3 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 text-xs transition"
                  >
                    <i className="fa-solid fa-trash" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Éditer une réalisation' : 'Nouvelle réalisation'}
        size="lg"
      >
        {editing && (
          <ProjectFormPage
            project={editing.id ? editing : null}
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
        title="Supprimer cette réalisation ?"
        message={`« ${confirmDelete?.title} » sera définitivement supprimée.`}
      />
    </div>
  )
}
