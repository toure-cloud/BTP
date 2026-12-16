import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useClientAuth } from '../context/ClientAuthContext'
import { useToast } from '../components/ui/Toast'
import Loader from '../components/ui/Loader'
import TopBar from '../components/layout/TopBar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import WhatsAppButton from '../components/layout/WhatsAppButton'
import SocialFloat from '../components/layout/SocialFloat'
import {
  getMyQuotes, postQuote, sendQuoteMessage, editQuoteMessage,
  deleteQuoteMessage, markQuoteRead, getQuote,
} from '../api/quotes'
import {
  sanitizePhone, isValidPhone, isValidEmail, isValidName, validateDocFile,
} from '../utils/validators'

const NATURES = [
  "Bâtiment Tout Corps d'État (TCE)",
  "Génie Civil & Ouvrages d'Art",
  'VRD, Terrassement & Assainissement',
  'Réhabilitation & Maintenance',
]
const CLIENT_TYPES = [
  { value: 'particulier', label: 'Particulier', icon: 'fa-user', desc: 'Projet personnel' },
  { value: 'entreprise', label: 'Entreprise / Promoteur', icon: 'fa-building', desc: 'Société ou promoteur' },
  { value: 'institutionnel', label: 'Institutionnel / Public', icon: 'fa-landmark', desc: 'Administration, ONG' },
]
const BUDGETS = [
  'Moins de 50 Millions FCFA', '50 à 150 Millions FCFA',
  '150 à 500 Millions FCFA', 'Plus de 500 Millions FCFA', 'À définir après étude',
]
const INITIAL_FORM = {
  client_type: 'particulier',
  name: '', phone: '', email: '', location: '',
  nature: NATURES[0], budget: BUDGETS[0], description: '',
  company_name: '', company_rccm: '', company_cc: '', company_contact_name: '',
  institution_name: '', institution_ref: '', institution_responsible: '',
}

export default function MonDevisPage() {
  const { user, logout } = useClientAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    loadQuotes()
    const interval = setInterval(() => {
      loadQuotes(true)
    }, 8000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadQuotes = async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const { data } = await getMyQuotes()
      setQuotes(data)
    } catch {
      if (!silent) toast.show('Impossible de charger vos demandes.', 'error')
    } finally {
      if (!silent) setLoading(false)
    }
  }

  const selectedQuote = quotes.find((q) => q.id === selectedId) || null

  const handleSelectQuote = (q) => {
    setSelectedId(q.id)
    if (q.unread_messages_count > 0) {
      markQuoteRead(q.id)
        .then(() => {
          setQuotes((prev) =>
            prev.map((x) =>
              x.id === q.id
                ? {
                    ...x,
                    unread_messages_count: 0,
                    messages: x.messages.map((m) =>
                      m.author_type === 'admin' ? { ...m, is_read_by_client: true } : m
                    ),
                  }
                : x
            )
          )
        })
        .catch(() => {})
    }
  }

  const handleLogout = () => {
    logout()
    toast.show('Vous êtes déconnecté.', 'info')
    navigate('/')
  }

  const refreshSelected = async () => {
    if (!selectedId) return
    try {
      const { data } = await getQuote(selectedId)
      setQuotes((prev) => prev.map((q) => (q.id === data.id ? data : q)))
    } catch {}
  }

  const buildInitialForm = () => ({
    ...INITIAL_FORM,
    name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
    email: user.email || '',
    phone: user.phone || '',
    company_name: user.company_name || '',
    company_contact_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
  })

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen">
      <TopBar />
      <Header />

      <main>
        <section className="bg-navy-900 text-white py-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-blueprint opacity-30" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight">
                  Mon espace <span className="text-amber-500">devis</span>
                </h1>
                <p className="text-slate-300 text-sm mt-1">
                  Bonjour <strong className="text-white">{user.first_name || user.username}</strong>, suivez et échangez autour de vos demandes.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold px-5 py-2.5 rounded-xl transition"
                >
                  <i className="fa-solid fa-plus" />
                  <span>Nouvelle demande</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold px-4 py-2.5 rounded-xl transition"
                >
                  <i className="fa-solid fa-right-from-bracket" />
                  <span className="hidden sm:inline">Déconnexion</span>
                </button>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-2 hazard-stripe" />
        </section>

        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="flex justify-center py-20"><Loader /></div>
            ) : quotes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-2xl mb-4">
                  <i className="fa-solid fa-file-signature" />
                </div>
                <h2 className="font-display font-bold text-2xl text-navy-900 uppercase mb-2">
                  Aucune demande pour le moment
                </h2>
                <p className="text-slate-600 mb-6">
                  Créez votre première demande de devis pour recevoir une étude technique personnalisée.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold px-6 py-3 rounded-xl"
                >
                  <i className="fa-solid fa-calculator" />
                  <span>Demander un devis</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-3">
                  <h2 className="font-display font-bold text-lg text-navy-900 uppercase mb-3">
                    Mes demandes ({quotes.length})
                  </h2>
                  {quotes.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => handleSelectQuote(q)}
                      className={`w-full text-left p-4 rounded-2xl border transition ${
                        selectedId === q.id
                          ? 'border-amber-500 bg-amber-50'
                          : 'border-slate-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-amber-600">
                          {q.reference}
                        </span>
                        <StatusBadge status={q.status} label={q.status_display} />
                      </div>
                      <div className="font-semibold text-navy-900 text-sm">{q.nature}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{q.location}</div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-slate-400">
                          {new Date(q.created_at).toLocaleDateString('fr-FR')}
                        </span>
                        {q.unread_messages_count > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-red-500 px-2 py-0.5 rounded-full">
                            <i className="fa-solid fa-envelope" />
                            {q.unread_messages_count}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-2">
                  {selectedQuote ? (
                    <QuoteDetailWithChat quote={selectedQuote} onRefresh={refreshSelected} />
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center h-full flex flex-col items-center justify-center">
                      <i className="fa-solid fa-comments text-4xl text-slate-300 mb-3" />
                      <p className="text-slate-500">
                        Sélectionnez une demande à gauche pour voir les détails et discuter avec notre équipe.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {showForm && (
        <NewQuoteModal
          initialForm={buildInitialForm()}
          onClose={() => setShowForm(false)}
          onCreated={() => {
            setShowForm(false)
            loadQuotes()
            toast.show('Demande envoyée !', 'success')
          }}
        />
      )}

      <Footer />
      <WhatsAppButton />
      <SocialFloat />
    </div>
  )
}

function QuoteDetailWithChat({ quote, onRefresh }) {
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const messagesEndRef = useRef(null)
  const toast = useToast()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [quote.messages?.length])

  useEffect(() => {
    setEditingId(null)
    setEditContent('')
    setNewMessage('')
  }, [quote.id])

  const handleSend = async (e) => {
    e.preventDefault()
    const content = newMessage.trim()
    if (content.length < 2) {
      toast.show('Message trop court.', 'error')
      return
    }
    setSending(true)
    try {
      await sendQuoteMessage(quote.id, content)
      setNewMessage('')
      await onRefresh()
    } catch (err) {
      const msg = err.response?.data?.content?.[0] || "Erreur lors de l'envoi."
      toast.show(msg, 'error')
    } finally {
      setSending(false)
    }
  }

  const startEdit = (msg) => {
    setEditingId(msg.id)
    setEditContent(msg.content)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditContent('')
  }

  const saveEdit = async (msgId) => {
    const content = editContent.trim()
    if (content.length < 2) {
      toast.show('Message trop court.', 'error')
      return
    }
    setSavingEdit(true)
    try {
      await editQuoteMessage(quote.id, msgId, content)
      toast.show('Message modifié.', 'success')
      setEditingId(null)
      setEditContent('')
      await onRefresh()
    } catch (err) {
      const msg =
        err.response?.data?.content?.[0] ||
        err.response?.data?.detail ||
        'Erreur de modification.'
      toast.show(msg, 'error')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async (msgId) => {
    if (!window.confirm('Supprimer ce message ?')) return
    try {
      await deleteQuoteMessage(quote.id, msgId)
      toast.show('Message supprimé.', 'success')
      await onRefresh()
    } catch {
      toast.show('Erreur de suppression.', 'error')
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-5 border-b border-slate-200 bg-slate-50">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-mono text-xs font-bold text-amber-600">{quote.reference}</div>
            <h3 className="font-display font-bold text-xl text-navy-900 uppercase mt-1">
              {quote.nature}
            </h3>
            <p className="text-xs text-slate-500">{quote.location}</p>
          </div>
          <StatusBadge status={quote.status} label={quote.status_display} />
        </div>
      </div>

      <div className="p-5 border-b border-slate-200 space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="text-xs text-slate-500 uppercase font-bold">Budget</span>
            <div className="text-navy-900 font-semibold">{quote.budget || '—'}</div>
          </div>
          <div>
            <span className="text-xs text-slate-500 uppercase font-bold">Date</span>
            <div className="text-navy-900 font-semibold">
              {new Date(quote.created_at).toLocaleDateString('fr-FR')}
            </div>
          </div>
        </div>
        <div>
          <span className="text-xs text-slate-500 uppercase font-bold">Description</span>
          <p className="text-slate-700 bg-slate-50 p-3 rounded-xl mt-1 whitespace-pre-wrap">
            {quote.description}
          </p>
        </div>
        {quote.attachment_url && (
          <a
            href={quote.attachment_url}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
          >
            <i className="fa-solid fa-file-arrow-down text-amber-500" />
            Pièce jointe
          </a>
        )}
      </div>

      <div className="p-5">
        <h4 className="font-bold text-sm uppercase text-navy-900 mb-3 flex items-center gap-2">
          <i className="fa-solid fa-comments text-amber-500" />
          Discussion avec notre équipe
          <span className="ml-auto text-xs font-normal text-slate-400">
            <i className="fa-solid fa-rotate-right mr-1" />
            Actualisation auto
          </span>
        </h4>

        <div className="bg-slate-50 rounded-xl p-4 h-96 overflow-y-auto space-y-3 mb-4 border border-slate-200">
          {quote.messages.length === 0 ? (
            <p className="text-center text-slate-400 text-sm py-8">
              Aucun message pour le moment. Posez votre première question.
            </p>
          ) : (
            quote.messages.map((m) => {
              const isClient = m.author_type === 'client'
              const isEditing = editingId === m.id

              return (
                <div
                  key={m.id}
                  className={`flex ${isClient ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                      isClient
                        ? 'bg-amber-500 text-navy-900'
                        : 'bg-white border border-slate-200 text-navy-900'
                    }`}
                  >
                    <div className="text-xs font-bold opacity-70 mb-1 flex items-center justify-between gap-2">
                      <span>{isClient ? 'Vous' : 'Administrateur BTP'}</span>
                      {isClient && !isEditing && (
                        <span className="flex items-center gap-1">
                          <button
                            onClick={() => startEdit(m)}
                            className="p-1 rounded hover:bg-black/10"
                            title="Modifier ce message"
                          >
                            <i className="fa-solid fa-pen text-xs" />
                          </button>
                          <button
                            onClick={() => handleDelete(m.id)}
                            className="p-1 rounded hover:bg-black/10"
                            title="Supprimer ce message"
                          >
                            <i className="fa-solid fa-trash text-xs" />
                          </button>
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          rows="2"
                          className="w-full px-3 py-2 rounded-lg border border-navy-900/30 bg-white text-navy-900 text-sm outline-none focus:ring-2 focus:ring-navy-900/20"
                          autoFocus
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={cancelEdit}
                            disabled={savingEdit}
                            className="px-3 py-1 rounded-lg bg-white/40 hover:bg-white/60 text-navy-900 text-xs font-bold"
                          >
                            Annuler
                          </button>
                          <button
                            onClick={() => saveEdit(m.id)}
                            disabled={savingEdit || editContent.trim().length < 2}
                            className="px-3 py-1 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold disabled:opacity-60"
                          >
                            {savingEdit ? '…' : 'Enregistrer'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="whitespace-pre-wrap">{m.content}</div>
                        <div className="text-xs opacity-60 mt-1">
                          {new Date(m.created_at).toLocaleString('fr-FR')}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Votre message… (modifiable après envoi)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || newMessage.trim().length < 2}
            className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-bold text-sm flex items-center gap-2"
          >
            {sending ? <Loader size="sm" color="white" /> : <i className="fa-solid fa-paper-plane text-amber-500" />}
            <span className="hidden sm:inline">Envoyer</span>
          </button>
        </form>
      </div>
    </div>
  )
}

function StatusBadge({ status, label }) {
  const colors = {
    nouveau: 'bg-blue-100 text-blue-700',
    en_cours: 'bg-amber-100 text-amber-700',
    traite: 'bg-emerald-100 text-emerald-700',
    refuse: 'bg-red-100 text-red-700',
  }
  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${colors[status] || 'bg-slate-100 text-slate-600'}`}>
      {label}
    </span>
  )
}

function NewQuoteModal({ initialForm, onClose, onCreated }) {
  const [form, setForm] = useState(initialForm)
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const update = (k, v) => {
    setForm({ ...form, [k]: v })
    if (errors[k]) setErrors({ ...errors, [k]: undefined })
  }

  const changeClientType = (newType) => {
    setForm({
      ...form,
      client_type: newType,
      ...(newType !== 'entreprise' && {
        company_name: '', company_rccm: '', company_cc: '', company_contact_name: '',
      }),
      ...(newType !== 'institutionnel' && {
        institution_name: '', institution_ref: '', institution_responsible: '',
      }),
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = {}
    if (!isValidName(form.name)) newErrors.name = 'Nom invalide.'
    if (!isValidPhone(form.phone)) newErrors.phone = 'Numéro invalide.'
    if (!isValidEmail(form.email)) newErrors.email = 'Email invalide.'
    if (!form.location || form.location.trim().length < 3) newErrors.location = 'Localisation requise.'
    if (!form.description || form.description.trim().length < 10) newErrors.description = 'Décrivez le projet (10 car. min).'
    if (form.client_type === 'entreprise') {
      if (!form.company_name) newErrors.company_name = 'Raison sociale requise.'
      if (!form.company_rccm) newErrors.company_rccm = 'RCCM requis.'
    }
    if (form.client_type === 'institutionnel') {
      if (!form.institution_name) newErrors.institution_name = 'Nom institution requis.'
    }
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      toast.show('Corrigez les champs.', 'error')
      return
    }
    setLoading(true)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (file) fd.append('attachment', file)
    try {
      await postQuote(fd)
      onCreated()
    } catch (err) {
      const backendErrors = err.response?.data || {}
      const mapped = {}
      Object.entries(backendErrors).forEach(([k, v]) => {
        mapped[k] = Array.isArray(v) ? v[0] : v
      })
      setErrors(mapped)
      toast.show("Erreur lors de l'envoi.", 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full my-8 shadow-2xl border border-slate-200">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display font-bold text-xl text-navy-900 uppercase">Nouvelle demande</h3>
          <button onClick={onClose} className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold uppercase text-navy-900 mb-2">Profil *</label>
            <div className="grid grid-cols-3 gap-2">
              {CLIENT_TYPES.map((c) => (
                <label key={c.value} className="cursor-pointer">
                  <input type="radio" name="ctype" value={c.value} className="peer sr-only"
                    checked={form.client_type === c.value}
                    onChange={() => changeClientType(c.value)} />
                  <div className="p-3 rounded-xl border border-slate-200 text-center text-xs peer-checked:border-amber-500 peer-checked:bg-amber-500/10">
                    <i className={`fa-solid ${c.icon} text-amber-500 mb-1`} />
                    <div className="font-bold text-navy-900">{c.label}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {form.client_type === 'entreprise' && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
              <Field label="Raison sociale *" value={form.company_name}
                onChange={(v) => update('company_name', v)} error={errors.company_name} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="N° RCCM *" value={form.company_rccm}
                  onChange={(v) => update('company_rccm', v.toUpperCase())} error={errors.company_rccm} />
                <Field label="N° CC" value={form.company_cc}
                  onChange={(v) => update('company_cc', v.toUpperCase())} />
              </div>
            </div>
          )}

          {form.client_type === 'institutionnel' && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-3">
              <Field label="Nom de l'institution *" value={form.institution_name}
                onChange={(v) => update('institution_name', v)} error={errors.institution_name} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Réf. AO" value={form.institution_ref}
                  onChange={(v) => update('institution_ref', v)} />
                <Field label="Responsable" value={form.institution_responsible}
                  onChange={(v) => update('institution_responsible', v)} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field label="Nom / Contact *" value={form.name}
              onChange={(v) => update('name', v)} error={errors.name} />
            <Field label="Téléphone *" type="tel" value={form.phone}
              onChange={(v) => update('phone', sanitizePhone(v))} error={errors.phone} />
            <Field label="Email *" type="email" value={form.email}
              onChange={(v) => update('email', v)} error={errors.email} />
            <Field label="Localisation *" value={form.location}
              onChange={(v) => update('location', v)} error={errors.location} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Nature *</label>
              <select value={form.nature} onChange={(e) => update('nature', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                {NATURES.map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Budget</label>
              <select value={form.budget} onChange={(e) => update('budget', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                {BUDGETS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Pièce jointe</label>
            <input type="file" accept=".pdf,.dwg,.zip,.jpg,.jpeg,.png"
              onChange={(e) => {
                const f = e.target.files[0]
                if (!f) return
                const err = validateDocFile(f)
                if (err) { setErrors({ ...errors, file: err }); return }
                setFile(f)
              }}
              className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-semibold file:bg-amber-500/15 file:text-amber-700" />
            {errors.file && <p className="text-xs text-red-600 mt-1">⚠ {errors.file}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Description *</label>
            <textarea rows="3" value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Surface, niveaux, état du terrain…"
              className={`w-full px-4 py-3 rounded-xl border text-sm ${
                errors.description ? 'border-red-500' : 'border-slate-300 focus:border-amber-500'
              }`} />
            {errors.description && <p className="text-xs text-red-600 mt-1">⚠ {errors.description}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold">
              Annuler
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm disabled:opacity-60">
              {loading ? 'Envoi…' : 'Soumettre la demande'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, type = 'text', error }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${
          error ? 'border-red-500' : 'border-slate-300 focus:border-amber-500'
        }`} />
      {error && <p className="mt-1 text-xs text-red-600">⚠ {error}</p>}
    </div>
  )
}
