import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { user } = useAuth()

  const cards = [
    { label: 'Réalisations', value: '—', icon: 'fa-city', color: 'bg-navy-900 text-amber-500' },
    { label: 'Services', value: '—', icon: 'fa-diagram-project', color: 'bg-amber-500 text-navy-900' },
    { label: 'Devis en attente', value: '—', icon: 'fa-file-signature', color: 'bg-emerald-500 text-white' },
    { label: 'Candidatures', value: '—', icon: 'fa-user-tie', color: 'bg-slate-700 text-white' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-navy-900 uppercase">
          Bienvenue, {user?.first_name || user?.username} 👋
        </h1>
        <p className="text-slate-600 mt-1">
          Gérez le contenu du site public IVOIRE CONSTRUCT BTP.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl ${c.color} flex items-center justify-center text-xl`}>
              <i className={`fa-solid ${c.icon}`} />
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl text-navy-900">{c.value}</div>
              <div className="text-xs text-slate-500 font-medium">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-8">
        <div className="flex items-center gap-3 mb-3">
          <i className="fa-solid fa-circle-info text-amber-500 text-xl" />
          <h2 className="font-display font-bold text-xl text-navy-900 uppercase">
            Prochaines étapes
          </h2>
        </div>
        <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside">
          <li>Remplir les infos entreprise, chiffres clés et piliers QSE</li>
          <li>Ajouter les pôles d'expertise</li>
          <li>Créer les réalisations avec images</li>
          <li>Consulter les demandes de devis</li>
        </ul>
      </div>
    </div>
  )
}
