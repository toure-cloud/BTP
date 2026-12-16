import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Gère le scroll automatique vers les ancres (#section)
 * quand on navigue via <Link to="/#section">.
 */
export default function HashScroller() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '')
      // Attendre que la page soit rendue
      setTimeout(() => {
        const el = document.getElementById(id)
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 80
          window.scrollTo({ top, behavior: 'smooth' })
        }
      }, 100)
    } else {
      // Pas de hash → scroll en haut si on change de page
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }, [location.pathname, location.hash])

  return null
}
