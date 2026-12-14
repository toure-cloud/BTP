import { useEffect, useState } from 'react'
import { getQuotes, setQuoteStatus, deleteQuote } from '../../api/quotes'
import Loader from '../../components/ui/Loader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import StatusBadge from '../../components/ui/StatusBadge'
import { useToast } from '../../components/ui/Toast'
import { formatDate, QUOTE_STATUS } from '../../utils/formatters'

export default function QuotesListPage() {
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try {
      const params = filter ? { status: filter } : {}
      const { data } = await getQuotes(params)
      setQuotes(data)
    } catch {
      toast.show('Erreur de chargement.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filter])

  const changeStatus = async (quote, newStatus) => {
    try {
      const { data } = await setQuoteStatus(quote.id, newStatus)
      toast.show('Statut mis à jour.', 'success')
      setQuotes(quotes.map((q) => (q.id === quote.id ? data : q)))
      if (selected?.id === quote.id) setSelected(data)
    } catch {
      toast.show('Erreur.', 'error')
    }
  }

  const handleDelete = async () => {
    try {
      await deleteQuote(confirmDelete.id)
      toast.show('Demande supprimée.', 'success')
      setConfirmDelete(null)
      load()
    } catch {
      toast.show('Erreur.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">Demandes de devis</h1>
          <p className="text-slate-600 text-sm mt-1">Suivi des demandes reçues depuis le site public.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">Tous les statuts</option>
          <option value="nouveau">Nouveaux</option>
          <option value="en_cours">En cours</option>
          <option value="traite">Traités</option>
          <option value="refuse">Refusés</option>
        </select>
      </div>

      {loading ? <Loader /> : quotes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-3" />
          <p className="text-slate-500">Aucune demande.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3 hidden md:table-cell">Nature</th>
                <th className="px-4 py-3 hidden lg:table-cell">Date</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((q) => {
                const st = QUOTE_STATUS[q.status]
                return (
                  <tr key={q.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-amber-600">{q.reference}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-navy-900">{q.name}</div>
                      <div className="text-xs text-slate-500">{q.phone}</div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-slate-600">{q.nature}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">{formatDate(q.created_at)}</td>
                    <td className="px-4 py-3"><StatusBadge label={st.label} color={st.color} /></td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setSelected(q)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-600" title="Détails">
                        <i className="fa-solid fa-eye" />
                      </button>
                      <button onClick={() => setConfirmDelete(q)} className="p-2 rounded-lg hover:bg-red-50 text-red-500" title="Supprimer">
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

      {/* Modal détail */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Détail — ${selected?.reference || ''}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Référence" value={selected.reference} mono />
              <Info label="Type de client" value={selected.client_type_display} />
              <Info label="Nom" value={selected.name} />
              <Info label="Téléphone" value={selected.phone} />
              <Info label="Email" value={selected.email} />
              <Info label="Localisation" value={selected.location} />
              <Info label="Nature des travaux" value={selected.nature} />
              <Info label="Budget estimé" value={selected.budget || '—'} />
              <Info label="Date" value={formatDate(selected.created_at)} />
              <Info label="Statut" value={<StatusBadge label={QUOTE_STATUS[selected.status].label} color={QUOTE_STATUS[selected.status].color} />} />
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-slate-700 mb-1">Description</h4>
              <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl whitespace-pre-wrap">{selected.description}</p>
            </div>

            {selected.attachment_url && (
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-700 mb-1">Pièce jointe</h4>
                <a href={selected.attachment_url} target="_blank" rel="noopener"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800">
                  <i className="fa-solid fa-file-arrow-down text-amber-500" /> Télécharger
                </a>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase text-slate-700 mb-1">Notes internes</h4>
              <textarea
                rows="2"
                value={selected.admin_notes || ''}
                onChange={(e) => setSelected({ ...selected, admin_notes: e.target.value })}
                onBlur={async () => {
                  try {
                    await import('../../api/quotes').then(({ updateQuote }) =>
                      updateQuote(selected.id, { admin_notes: selected.admin_notes }))
                    toast.show('Note enregistrée.', 'success')
                  } catch {}
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                placeholder="Ajouter une note..."
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
              <span className="text-xs font-bold uppercase text-slate-500 self-center mr-2">Changer statut :</span>
              {['nouveau', 'en_cours', 'traite', 'refuse'].map((s) => (
                <button
                  key={s}
                  onClick={() => changeStatus(selected, s)}
                  disabled={selected.status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${selected.status === s ? 'bg-slate-200 text-slate-400' : 'bg-slate-100 hover:bg-amber-500 hover:text-navy-900 text-slate-700'}`}
                >
                  {QUOTE_STATUS[s].label}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Supprimer cette demande ?"
        message={`${confirmDelete?.reference} sera définitivement supprimée.`}
      />
    </div>
  )
}

function Info({ label, value, mono }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase font-bold">{label}</div>
      <div className={`text-sm text-navy-900 ${mono ? 'font-mono font-bold' : ''}`}>{value}</div>
    </div>
  )
}
