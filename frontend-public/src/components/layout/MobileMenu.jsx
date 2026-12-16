import { Link, useLocation, useNavigate } from 'react-router-dom'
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

export default function MobileMenu({ open, onClose }) {
  const { isAuthenticated, user, logout } = useClientAuth()
  const location = useLocation()
  const navigate = useNavigate()

  if (!open) return null

  const goToSection = (e, item) => {
    if (item.href.startsWith('/')) {
      return // Link gère
    }
    e.preventDefault()
    onClose()
    const id = item.href.replace('#', '')
    if (location.pathname !== '/') {
      navigate(`/${item.href}`)
      return
    }
    setTimeout(() => {
      const el = document.getElementById(id)
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 80
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }, 200)
  }

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 bg-navy-950/70 z-40" />
      <div className="fixed top-0 right-0 bottom-0 w-80 max-w-full bg-navy-900 z-50 flex flex-col p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-8">
          <Logo variant="light" size="sm" showText={true} />
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-300"
          >
            <i className="fa-solid fa-xmark text-xl" />
          </button>
        </div>

        {isAuthenticated && (
          <div className="mb-4 p-3 rounded-xl bg-slate-800 border border-slate-700">
            <div className="text-xs text-slate-400 uppercase font-bold">Connecté</div>
            <div className="text-white font-bold">{user.first_name || user.username}</div>
          </div>
        )}

        <nav className="flex-1 space-y-2">
          {NAV.map((item) => {
            if (item.href.startsWith('/')) {
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={onClose}
                  className="block px-4 py-3 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-amber-500 font-medium"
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
                className="block px-4 py-3 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-amber-500 font-medium cursor-pointer"
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="space-y-2 mt-4">
          {isAuthenticated ? (
            <>
              <Link
                to="/mon-devis"
                onClick={onClose}
                className="flex items-center justify-center gap-2 bg-amber-500 text-navy-900 font-bold py-3.5 rounded-lg"
              >
                <i className="fa-solid fa-user" />
                <span>Mon espace devis</span>
              </Link>
              <button
                onClick={() => {
                  logout()
                  onClose()
                }}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 rounded-lg"
              >
                <i className="fa-solid fa-right-from-bracket" />
                <span>Déconnexion</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/connexion"
                onClick={onClose}
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 rounded-lg"
              >
                <i className="fa-solid fa-right-to-bracket" />
                <span>Connexion</span>
              </Link>
              <Link
                to="/inscription"
                onClick={onClose}
                className="flex items-center justify-center gap-2 bg-amber-500 text-navy-900 font-bold py-3.5 rounded-lg"
              >
                <i className="fa-solid fa-file-signature" />
                <span>Créer un compte</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  )
}
