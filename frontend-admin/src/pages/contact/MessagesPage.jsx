import { useEffect, useState } from 'react'
import { getMessages, deleteMessage, updateMessage } from '../../api/contact'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import StatusBadge from '../../components/ui/StatusBadge'
import { useToast } from '../../components/ui/Toast'
import { formatDate, MSG_STATUS } from '../../utils/formatters'

export default function MessagesPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getMessages()
      setItems(data)
    } catch { toast.show('Erreur.', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openMessage = async (msg) => {
    setSelected(msg)
    if (msg.status === 'nouveau') {
      try {
        const { data } = await updateMessage(msg.id, { status: 'lu' })
        setItems(items.map((i) => (i.id === msg.id ? data : i)))
        setSelected(data)
      } catch {}
    }
  }

  const handleDelete = async () => {
    try {
      await deleteMessage(confirmDelete.id)
      toast.show('Message supprimé.', 'success')
      setConfirmDelete(null); load()
    } catch { toast.show('Erreur.', 'error') }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">Messages de contact</h1>
        <p className="text-slate-600 text-sm mt-1">Messages reçus via le formulaire de contact.</p>
      </div>

      {loading ? <Loader /> : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-3" />
          <p className="text-slate-500">Aucun message.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((m) => {
            const st = MSG_STATUS[m.status]
            return (
              <div key={m.id} className={`bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-3 ${m.status === 'nouveau' ? 'border-l-4 border-l-amber-500' : ''}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-navy-900">{m.name}</span>
                    <StatusBadge label={st.label} color={st.color} />
                    <span className="text-xs text-slate-400">{formatDate(m.created_at)}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-700">{m.subject}</div>
                  <div className="text-xs text-slate-500 truncate">{m.message}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openMessage(m)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-600">
                    <i className="fa-solid fa-eye" />
                  </button>
                  <button onClick={() => setConfirmDelete(m)} className="p-2 rounded-lg hover:bg-red-50 text-red-500">
                    <i className="fa-solid fa-trash" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Détail du message">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><div className="text-xs text-slate-500 uppercase font-bold">Nom</div><div>{selected.name}</div></div>
              <div><div className="text-xs text-slate-500 uppercase font-bold">Email</div><div>{selected.email}</div></div>
              <div><div className="text-xs text-slate-500 uppercase font-bold">Téléphone</div><div>{selected.phone || '—'}</div></div>
              <div><div className="text-xs text-slate-500 uppercase font-bold">Date</div><div>{formatDate(selected.created_at)}</div></div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase font-bold mb-1">Sujet</div>
              <div className="text-sm font-semibold text-navy-900">{selected.subject}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase font-bold mb-1">Message</div>
              <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl whitespace-pre-wrap">{selected.message}</p>
            </div>
            <div className="flex gap-2 pt-4 border-t">
              <a href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-navy-900 text-sm font-bold hover:bg-amber-600">
                <i className="fa-solid fa-reply" /> Répondre par email
              </a>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!confirmDelete} onCancel={() => setConfirmDelete(null)} onConfirm={handleDelete}
        title="Supprimer ce message ?" message={`Le message de ${confirmDelete?.name} sera supprimé.`} />
    </div>
  )
}
