import { useCompany } from '../../context/CompanyContext'

/**
 * Logo réutilisable — tailles agrandies pour un logo horizontal.
 *
 * Priorité :
 *   1. Logo uploadé en admin (company.logo_url)
 *   2. Fichier local /logo.png
 *   3. Fallback : icône Font Awesome
 */
export default function Logo({ size = 'md', showText = false, variant = 'dark' }) {
  const { company } = useCompany()

  // Tailles agrandies (adaptées à un logo horizontal ~320x180)
  const sizes = {
    sm: { height: 'h-10', icon: 'w-10 h-10 text-lg', text: 'text-lg' },
    md: { height: 'h-14', icon: 'w-14 h-14 text-2xl', text: 'text-2xl' },
    lg: { height: 'h-20', icon: 'w-20 h-20 text-3xl', text: 'text-3xl' },
  }
  const s = sizes[size] || sizes.md

  const logoSrc = company?.logo_url || '/logo.png'

  return (
    <a href="#accueil" className="flex items-center gap-3 group">
      <img
        src={logoSrc}
        alt={company?.name || 'Logo IVOIRE CONSTRUCT BTP'}
        onError={(e) => {
          e.currentTarget.style.display = 'none'
          e.currentTarget.nextElementSibling?.classList.remove('hidden')
        }}
        className={`${s.height} w-auto object-contain rounded-md group-hover:scale-105 transition`}
      />

      <div
        className={`${s.icon} hidden rounded-lg bg-amber-500 flex items-center justify-center text-navy-900 shadow-lg shadow-amber-500/20`}
      >
        <i className="fa-solid fa-helmet-safety" />
      </div>

      {showText && (
        <div>
          <span
            className={`font-display font-extrabold ${s.text} tracking-wider ${
              variant === 'light' ? 'text-white' : 'text-navy-900'
            } block leading-none`}
          >
            IVOIRE<span className="text-amber-500">CONSTRUCT</span>
          </span>
          <span
            className={`text-[10px] uppercase tracking-[0.22em] font-semibold block mt-1 ${
              variant === 'light' ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {company?.slogan || 'Bâtiment • Génie Civil • VRD'}
          </span>
        </div>
      )}
    </a>
  )
}
