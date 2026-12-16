import { useEffect, useState } from 'react'
import {
  getQuotes,
  getQuote,
  setQuoteStatus,
  deleteQuote,
  updateQuote,
  sendQuoteMessage,
  markQuoteRead,
} from '../../api/quotes'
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

  const openQuote = async (quote) => {
    setSelected(quote)
    // Marquer les messages du client comme lus côté admin
    if (quote.messages?.some((m) => m.author_type === 'client' && !m.is_read_by_admin)) {
      try {
        await markQuoteRead(quote.id)
      } catch {}
    }
  }

  const refreshSelected = async () => {
    if (!selected) return
    try {
      const { data } = await getQuote(selected.id)
      setSelected(data)
      setQuotes(quotes.map((q) => (q.id === data.id ? data : q)))
    } catch {}
  }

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

  const saveNote = async (quote) => {
    try {
      const { data } = await updateQuote(quote.id, { admin_notes: quote.admin_notes })
      setQuotes(quotes.map((q) => (q.id === quote.id ? data : q)))
      setSelected(data)
      toast.show('Note enregistrée.', 'success')
    } catch {
      toast.show("Erreur lors de l'enregistrement de la note.", 'error')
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
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">
            Demandes de devis
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Suivi des demandes reçues et échanges avec les clients.
          </p>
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

      {/* Tableau */}
      {loading ? (
        <Loader />
      ) : quotes.length === 0 ? (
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
                const unreadClientMessages = (q.messages || []).filter(
                  (m) => m.author_type === 'client' && !m.is_read_by_admin
                ).length
                return (
                  <tr key={q.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-amber-600">
                      {q.reference}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-navy-900 flex items-center gap-2">
                        {q.company_name || q.institution_name || q.name}
                        {unreadClientMessages > 0 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                            <i className="fa-solid fa-envelope" />
                            {unreadClientMessages}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {q.phone} · {q.client_type_display}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-slate-600">
                      {q.nature}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">
                      {formatDate(q.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={st.label} color={st.color} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openQuote(q)}
                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                        title="Détails & discussion"
                      >
                        <i className="fa-solid fa-eye" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(q)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                        title="Supprimer"
                      >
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
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Détail — ${selected?.reference || ''}`}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            {/* Informations générales */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Référence" value={selected.reference} mono />
              <Info label="Type de client" value={selected.client_type_display} />
              <Info label="Date de demande" value={formatDate(selected.created_at)} />
              <Info
                label="Statut"
                value={
                  <StatusBadge
                    label={QUOTE_STATUS[selected.status].label}
                    color={QUOTE_STATUS[selected.status].color}
                  />
                }
              />
            </div>

            {/* Bloc ENTREPRISE */}
            {selected.client_type === 'entreprise' && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <i className="fa-solid fa-building text-amber-600" />
                  <span className="text-xs font-bold uppercase text-amber-800">
                    Informations entreprise
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Info label="Raison sociale" value={selected.company_name || '—'} />
                  <Info label="N° RCCM" value={selected.company_rccm || '—'} mono />
                  <Info label="N° Compte Contribuable" value={selected.company_cc || '—'} mono />
                  <Info label="Contact dans l'entreprise" value={selected.company_contact_name || '—'} />
                </div>
              </div>
            )}

            {/* Bloc INSTITUTIONNEL */}
            {selected.client_type === 'institutionnel' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <i className="fa-solid fa-landmark text-blue-600" />
                  <span className="text-xs font-bold uppercase text-blue-800">
                    Informations institution
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Info label="Nom de l'institution" value={selected.institution_name || '—'} />
                  <Info label="Réf. appel d'offres" value={selected.institution_ref || '—'} mono />
                  <Info label="Responsable" value={selected.institution_responsible || '—'} />
                </div>
              </div>
            )}

            {/* Contact principal */}
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-700 mb-2">
                Contact principal
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="Nom" value={selected.name} />
                <Info label="Téléphone" value={selected.phone} />
                <Info label="Email" value={selected.email} />
                <Info label="Localisation chantier" value={selected.location} />
              </div>
            </div>

            {/* Projet */}
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-700 mb-2">Projet</h4>
              <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                <Info label="Nature des travaux" value={selected.nature} />
                <Info label="Budget estimé" value={selected.budget || '—'} />
              </div>
              <div className="bg-slate-50 p-3 rounded-xl">
                <span className="text-xs text-slate-500 font-bold uppercase block mb-1">
                  Description
                </span>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">
                  {selected.description}
                </p>
              </div>
            </div>

            {/* Pièce jointe */}
            {selected.attachment_url && (
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-700 mb-2">
                  Pièce jointe
                </h4>
                <a
                  href={selected.attachment_url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                >
                  <i className="fa-solid fa-file-arrow-down text-amber-500" />
                  Télécharger la pièce jointe
                </a>
              </div>
            )}

            {/* ─── MESSAGERIE ─── */}
            <div className="border-t border-slate-200 pt-4">
              <h4 className="text-xs font-bold uppercase text-slate-700 mb-3 flex items-center gap-2">
                <i className="fa-solid fa-comments text-amber-500" />
                Discussion avec le client
                {selected.messages?.length > 0 && (
                  <span className="ml-auto text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                    {selected.messages.length} message(s)
                  </span>
                )}
              </h4>

              <div className="bg-slate-50 rounded-xl p-4 h-64 overflow-y-auto space-y-3 mb-3 border border-slate-200">
                {(!selected.messages || selected.messages.length === 0) ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <i className="fa-solid fa-comments text-3xl text-slate-300 mb-2" />
                    <p className="text-sm text-slate-400">
                      Aucun message. Envoyez le premier message au client.
                    </p>
                  </div>
                ) : (
                  selected.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.author_type === 'admin' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                          m.author_type === 'admin'
                            ? 'bg-amber-500 text-navy-900'
                            : 'bg-white border border-slate-200 text-navy-900'
                        }`}
                      >
                        <div className="text-xs font-bold opacity-70 mb-1">
                          {m.author_type === 'admin'
                            ? 'Vous (admin)'
                            : `Client — ${m.author_name || selected.name}`}
                        </div>
                        <div className="whitespace-pre-wrap">{m.content}</div>
                        <div className="text-xs opacity-60 mt-1">
                          {formatDate(m.created_at)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <AdminSendMessage
                quoteId={selected.id}
                onSent={refreshSelected}
              />
            </div>

            {/* Notes internes */}
            <div className="border-t border-slate-200 pt-4">
              <h4 className="text-xs font-bold uppercase text-slate-700 mb-1">
                Notes internes (non visibles par le client)
              </h4>
              <textarea
                rows="2"
                value={selected.admin_notes || ''}
                onChange={(e) =>
                  setSelected({ ...selected, admin_notes: e.target.value })
                }
                onBlur={() => saveNote(selected)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                placeholder="Ajouter une note interne..."
              />
              <p className="text-xs text-slate-400 mt-1">
                La note se sauvegarde automatiquement à la sortie du champ.
              </p>
            </div>

            {/* Changement de statut */}
            <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
              <span className="text-xs font-bold uppercase text-slate-500 self-center mr-2">
                Changer statut :
              </span>
              {['nouveau', 'en_cours', 'traite', 'refuse'].map((s) => (
                <button
                  key={s}
                  onClick={() => changeStatus(selected, s)}
                  disabled={selected.status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    selected.status === s
                      ? 'bg-slate-200 text-slate-400'
                      : 'bg-slate-100 hover:bg-amber-500 hover:text-navy-900 text-slate-700'
                  }`}
                >
                  {QUOTE_STATUS[s].label}
                </button>
              ))}
            </div>

            {/* Actions bas de modal */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelected(null)}
                className="px-5 py-2 rounded-xl border border-slate-300 text-sm font-semibold hover:bg-slate-50"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation suppression */}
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

// ───────────────────────────────────────────
// Composant d'envoi de message (admin → client)
// ───────────────────────────────────────────
function AdminSendMessage({ quoteId, onSent }) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const toast = useToast()

  const send = async (e) => {
    e.preventDefault()
    const text = content.trim()
    if (text.length < 2) {
      toast.show('Message trop court.', 'error')
      return
    }
    setSending(true)
    try {
      await sendQuoteMessage(quoteId, text)
      setContent('')
      toast.show('Message envoyé au client.', 'success')
      onSent?.()
    } catch (err) {
      const msg =
        err.response?.data?.content?.[0] ||
        err.response?.data?.detail ||
        "Erreur lors de l'envoi."
      toast.show(msg, 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={send} className="flex gap-2">
      <input
        type="text"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Écrire au client…"
        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm"
        disabled={sending}
      />
      <button
        type="submit"
        disabled={sending || !content.trim()}
        className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2"
      >
        {sending ? (
          <span>…</span>
        ) : (
          <>
            <i className="fa-solid fa-paper-plane text-amber-500" />
            <span className="hidden sm:inline">Envoyer</span>
          </>
        )}
      </button>
    </form>
  )
}

// ───────────────────────────────────────────
// Composant utilitaire
// ───────────────────────────────────────────
function Info({ label, value, mono }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase font-bold">{label}</div>
      <div className={`text-sm text-navy-900 ${mono ? 'font-mono font-bold' : ''}`}>
        {value}
      </div>
    </div>
  )
}
