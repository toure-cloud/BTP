import { useCompany } from '../../context/CompanyContext'

export default function TopBar() {
  const { company } = useCompany()
  return (
    <div className="bg-navy-950 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-amber-500 font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            ENTREPRISE BTP CERTIFIÉE
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline">
            <i className="fa-solid fa-location-dot text-amber-500 mr-1.5" />
            {company?.address || 'Abidjan — Côte d\'Ivoire'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {company?.phone && (
            <a href={`tel:${company.phone.replace(/\s/g, '')}`} className="hover:text-amber-500 transition">
              <i className="fa-solid fa-phone mr-1.5 text-amber-500" />
              {company.phone}
            </a>
          )}
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="hidden md:inline text-slate-400">Agrément BTP &amp; Conformité QSE</span>
        </div>
      </div>
    </div>
  )
}
