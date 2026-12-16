import { useCompany } from '../../context/CompanyContext'

export default function CompanySection() {
  const { qse } = useCompany()

  return (
    <section id="entreprise" className="py-20 sm:py-24 bg-white border-t border-slate-200 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(245,158,11,0.2) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80"
                onError={(e) => {
                  e.currentTarget.src = 'https://placehold.co/800x600/E2E8F0/F59E0B?text=Equipe+Ingenierie'
                }}
                alt="Ingénieurs sur chantier"
                className="w-full h-80 sm:h-96 object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md border border-slate-200 p-4 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-amber-600 font-bold text-xs uppercase block">Capacité Opérationnelle</span>
                  <span className="text-slate-900 font-semibold text-sm">Parc matériel lourd &amp; Bureau d'études intégré</span>
                </div>
                <div className="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
                  <i className="fa-solid fa-truck-monster" />
                </div>
              </div>
            </div>

            {qse.length > 0 && (
              <div className="grid grid-cols-3 gap-4">
                {qse.map((p) => (
                  <div key={p.id} className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                    <i className={`fa-solid ${p.icon} text-amber-600 text-2xl mb-2`} />
                    <div className="font-display font-bold text-base text-slate-900 uppercase">{p.title}</div>
                    <p className="text-xs text-slate-600 mt-1">{p.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <span className="text-amber-600 font-bold uppercase tracking-widest text-xs block mb-2">
              L'Entreprise &amp; Engagements QSE
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 uppercase tracking-tight mb-6">
              Une organisation solide au service des grands projets
            </h2>
            <p className="text-slate-700 text-base leading-relaxed mb-6">
              Fondée à Abidjan, <strong className="text-slate-900">IVOIRE CONSTRUCT BTP</strong> s'appuie sur une équipe pluridisciplinaire d'ingénieurs génie civil, de conducteurs de travaux expérimentés, de géomètres-topographes et de techniciens qualifiés.
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                  <i className="fa-solid fa-gears" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Parc d'engins et moyens matériels propres</h4>
                  <p className="text-slate-600 text-sm mt-1">Pelles hydrauliques, chargeuses, compacteurs vibrants, camions bennes, centrales à béton mobiles et équipements topographiques de pointe.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                  <i className="fa-solid fa-file-shield" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Conformité réglementaire et garanties</h4>
                  <p className="text-slate-600 text-sm mt-1">Entreprise à jour de ses obligations fiscales et sociales (CNPS, DGI), disposant des assurances Responsabilité Civile Professionnelle et Décennale.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
