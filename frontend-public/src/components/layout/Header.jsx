import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import MobileMenu from './MobileMenu'
import Logo from '../ui/Logo'
import { useClientAuth } from '../../context/ClientAuthContext'

const NAV = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#entreprise', label: "L'Entreprise & QSE" },
  { href: '/metiers', label: 'Nos Métiers' },
  { href: '#realisations', label: 'Réalisations' },
  { href: '#carrieres', label: 'Carrières' },
  { href: '#contact', label: 'Contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, user } = useClientAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const goToSection = (e, item) => {
    if (item.href.startsWith('/')) return
    e.preventDefault()
    const id = item.href.replace('#', '')
    if (location.pathname !== '/') {
      navigate(`/${item.href}`)
      return
    }
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-slate-200 shadow-sm'
            : 'bg-white border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Logo variant="dark" size="md" />

            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-700">
              {NAV.map((item) => {
                if (item.href.startsWith('/')) {
                  return (
                    <Link key={item.label} to={item.href} className="hover:text-amber-600 transition py-2">
                      {item.label}
                    </Link>
                  )
                }
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => goToSection(e, item)}
                    className="hover:text-amber-600 transition py-2 cursor-pointer"
                  >
                    {item.label}
                  </a>
                )
              })}
            </nav>

            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/mon-devis"
                    className="hidden sm:inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm px-5 py-3 rounded-lg shadow-md shadow-amber-500/20 transition"
                  >
                    <i className="fa-solid fa-user" />
                    <span>Mon espace</span>
                  </Link>
                  <span className="hidden md:inline text-slate-600 text-sm font-medium">
                    {user.first_name || user.username}
                  </span>
                </>
              ) : (
                <>
                  <Link
                    to="/connexion"
                    className="hidden sm:inline-flex items-center gap-2 text-slate-700 hover:text-amber-600 font-semibold text-sm px-4 py-2 transition"
                  >
                    <i className="fa-solid fa-right-to-bracket" />
                    <span>Connexion</span>
                  </Link>
                  <Link
                    to="/inscription"
                    className="hidden sm:inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm px-5 py-3 rounded-lg shadow-md shadow-amber-500/20 transition transform hover:-translate-y-0.5"
                  >
                    <i className="fa-solid fa-file-signature" />
                    <span>Devis gratuit</span>
                  </Link>
                </>
              )}
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-3 rounded-lg text-slate-700 hover:bg-slate-100"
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
