import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import MobileMenu from './MobileMenu'
import Logo from '../ui/Logo'
import { useClientAuth } from '../../context/ClientAuthContext'

const NAV = [
  { href: '#accueil', label: 'Accueil', page: '/' },
  { href: '#entreprise', label: "L'Entreprise & QSE", page: '/' },
  { href: '/metiers', label: 'Nos Métiers', page: '/metiers' },
  { href: '#realisations', label: 'Réalisations', page: '/' },
  { href: '#carrieres', label: 'Carrières', page: '/' },
  { href: '#contact', label: 'Contact', page: '/' },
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
    // Si c'est une page dédiée (commence par /)
    if (item.href.startsWith('/')) {
      return // Link gère
    }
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
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-all duration-300 ${
          scrolled
            ? 'bg-navy-900/98 border-slate-700 shadow-lg'
            : 'bg-navy-900/95 border-slate-800'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Logo variant="light" size="md" />

            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-200">
              {NAV.map((item) => {
                if (item.href.startsWith('/')) {
                  return (
                    <Link
                      key={item.label}
                      to={item.href}
                      className="hover:text-amber-500 transition py-2"
                    >
                      {item.label}
                    </Link>
                  )
                }
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => goToSection(e, item)}
                    className="hover:text-amber-500 transition py-2 cursor-pointer"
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
                    className="hidden sm:inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm px-5 py-3 rounded-lg shadow-lg shadow-amber-500/20 transition"
                  >
                    <i className="fa-solid fa-user" />
                    <span>Mon espace</span>
                  </Link>
                  <span className="hidden md:inline text-slate-300 text-sm">
                    {user.first_name || user.username}
                  </span>
                </>
              ) : (
                <>
                  <Link
                    to="/connexion"
                    className="hidden sm:inline-flex items-center gap-2 text-slate-200 hover:text-amber-500 font-semibold text-sm px-4 py-2 transition"
                  >
                    <i className="fa-solid fa-right-to-bracket" />
                    <span>Connexion</span>
                  </Link>
                  <Link
                    to="/inscription"
                    className="hidden sm:inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm px-5 py-3 rounded-lg shadow-lg shadow-amber-500/20 transition transform hover:-translate-y-0.5"
                  >
                    <i className="fa-solid fa-file-signature" />
                    <span>Devis gratuit</span>
                  </Link>
                </>
              )}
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
