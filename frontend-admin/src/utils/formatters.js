export const formatDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const QUOTE_STATUS = {
  nouveau: { label: 'Nouveau', color: 'bg-blue-100 text-blue-700' },
  en_cours: { label: 'En cours', color: 'bg-amber-100 text-amber-700' },
  traite: { label: 'Traité', color: 'bg-emerald-100 text-emerald-700' },
  refuse: { label: 'Refusé', color: 'bg-red-100 text-red-700' },
}

export const APP_STATUS = {
  nouveau: { label: 'Nouveau', color: 'bg-blue-100 text-blue-700' },
  vu: { label: 'Vu', color: 'bg-slate-100 text-slate-700' },
  entretien: { label: 'Entretien', color: 'bg-amber-100 text-amber-700' },
  retenu: { label: 'Retenu', color: 'bg-emerald-100 text-emerald-700' },
  refuse: { label: 'Refusé', color: 'bg-red-100 text-red-700' },
}

export const MSG_STATUS = {
  nouveau: { label: 'Nouveau', color: 'bg-blue-100 text-blue-700' },
  lu: { label: 'Lu', color: 'bg-slate-100 text-slate-700' },
  repondu: { label: 'Répondu', color: 'bg-emerald-100 text-emerald-700' },
}
