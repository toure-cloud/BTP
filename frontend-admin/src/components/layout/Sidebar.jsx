import { NavLink } from 'react-router-dom'

const links = [
  { to: '/dashboard', label: 'Tableau de bord', icon: 'fa-gauge-high' },
  { section: 'Contenu du site' },
  { to: '/entreprise', label: 'Informations entreprise', icon: 'fa-building' },
  { to: '/entreprise/hero', label: 'Carrousel Hero', icon: 'fa-images' },
  { to: '/entreprise/chiffres-cles', label: 'Chiffres clés', icon: 'fa-chart-simple' },
  { to: '/entreprise/qse', label: 'Piliers QSE', icon: 'fa-shield-halved' },
  { to: '/services', label: "Pôles d'expertise", icon: 'fa-diagram-project' },
  { to: '/realisations', label: 'Réalisations', icon: 'fa-city' },
  { section: 'Demandes' },
  { to: '/devis', label: 'Demandes de devis', icon: 'fa-file-signature' },
  { to: '/carrieres/candidatures', label: 'Candidatures', icon: 'fa-user-tie' },
  { to: '/messages', label: 'Messages', icon: 'fa-envelope' },
  { section: 'Carrières' },
  { to: '/carrieres', label: "Offres d'emploi", icon: 'fa-briefcase' },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-navy-950/60 z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 h-screen w-72 bg-navy-900 text-slate-200 z-40 transform transition-transform duration-300 flex flex-col
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="h-20 px-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-10 h-10 rounded-lg bg-amber-500 flex items-center justify-center text-navy-900">
            <i className="fa-solid fa-helmet-safety" />
          </div>
          <div>
            <div className="font-display font-extrabold text-lg tracking-wider text-white leading-none">
              IVOIRE<span className="text-amber-500">CONSTRUCT</span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold mt-1">
              Administration
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {links.map((item, idx) => {
            if (item.section) {
              return (
                <div
                  key={idx}
                  className="px-3 pt-4 pb-1 text-[10px] uppercase tracking-widest text-slate-500 font-bold"
                >
                  {item.section}
                </div>
              )
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition
                   ${
                     isActive
                       ? 'bg-amber-500 text-navy-900'
                       : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                   }`
                }
              >
                <i className={`fa-solid ${item.icon} w-4 text-center`} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
          © 2026 IVOIRE CONSTRUCT BTP
        </div>
      </aside>
    </>
  )
}
