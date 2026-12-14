import { useEffect, useState } from 'react'
import { useCompany } from '../../context/CompanyContext'
import MobileMenu from './MobileMenu'

const NAV = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#entreprise', label: "L'Entreprise & QSE" },
  { href: '#metiers', label: 'Nos Métiers' },
  { href: '#realisations', label: 'Réalisations' },
  { href: '#carrieres', label: 'Carrières' },
  { href: '#contact', label: 'Contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { company } = useCompany()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-all duration-300 ${
          scrolled
            ? 'bg-navy-900/98 border-slate-700 shadow-lg'
            : 'bg-navy-900/95 border-slate-800'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#accueil" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-lg bg-amber-500 flex items-center justify-center text-navy-900 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition">
                <i className="fa-solid fa-helmet-safety text-xl" />
              </div>
              <div>
                <span className="font-display font-extrabold text-2xl tracking-wider text-white block leading-none">
                  IVOIRE<span className="text-amber-500">CONSTRUCT</span>
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-slate-400 font-semibold block mt-1">
                  {company?.slogan || 'Bâtiment • Génie Civil • VRD'}
                </span>
              </div>
            </a>

            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-200">
              {NAV.map((n) => (
                <a key={n.href} href={n.href} className="hover:text-amber-500 transition py-2">
                  {n.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <a
                href="#devis"
                className="hidden sm:inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm px-5 py-3 rounded-lg shadow-lg shadow-amber-500/20 transition transform hover:-translate-y-0.5"
              >
                <i className="fa-solid fa-file-signature" />
                <span>Demander un devis</span>
              </a>
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-3 rounded-lg text-slate-200 hover:bg-slate-800"
                aria-label="Menu"
              >
                <i className="fa-solid fa-bars text-xl" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  )
}
