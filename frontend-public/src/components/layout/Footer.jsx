import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCompany } from '../../context/CompanyContext'
import Logo from '../ui/Logo'

export default function Footer() {
  const { company } = useCompany()
  const location = useLocation()
  const navigate = useNavigate()

  const goToSection = (e, href) => {
    e.preventDefault()
    const id = href.replace('#', '')
    if (location.pathname !== '/') {
      navigate(`/${href}`)
      return
    }
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <footer id="contact" className="bg-slate-100 text-slate-700 pt-16 pb-10 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-300">
          <div>
            <div className="mb-4">
              <Logo variant="dark" size="md" />
            </div>
            <p className="text-slate-600 text-sm leading-relaxed mb-5">
              {company?.description ||
                "Entreprise générale de Bâtiment, Génie Civil et VRD. Votre partenaire technique de référence pour des infrastructures durables en Côte d'Ivoire."}
            </p>
            <div className="flex items-center gap-3">
              {company?.linkedin && (
                <a href={company.linkedin} target="_blank" rel="noopener" className="w-9 h-9 rounded-lg bg-white hover:bg-amber-500 hover:text-white text-slate-700 flex items-center justify-center border border-slate-200 transition">
                  <i className="fa-brands fa-linkedin-in" />
                </a>
              )}
              {company?.facebook && (
                <a href={company.facebook} target="_blank" rel="noopener" className="w-9 h-9 rounded-lg bg-white hover:bg-amber-500 hover:text-white text-slate-700 flex items-center justify-center border border-slate-200 transition">
                  <i className="fa-brands fa-facebook-f" />
                </a>
              )}
              {company?.whatsapp && (
                <a href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener" className="w-9 h-9 rounded-lg bg-white hover:bg-emerald-500 hover:text-white text-slate-700 flex items-center justify-center border border-slate-200 transition">
                  <i className="fa-brands fa-whatsapp" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg text-slate-900 uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/" className="hover:text-amber-600 transition">Accueil</Link></li>
              <li>
                <a href="#entreprise" onClick={(e) => goToSection(e, '#entreprise')} className="hover:text-amber-600 transition cursor-pointer">
                  L'Entreprise &amp; QSE
                </a>
              </li>
              <li>
                <Link to="/metiers" className="hover:text-amber-600 transition">
                  Nos Métiers
                </Link>
              </li>
              <li>
                <a href="#realisations" onClick={(e) => goToSection(e, '#realisations')} className="hover:text-amber-600 transition cursor-pointer">
                  Réalisations
                </a>
              </li>
              <li>
                <a href="#carrieres" onClick={(e) => goToSection(e, '#carrieres')} className="hover:text-amber-600 transition cursor-pointer">
                  Carrières
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg text-slate-900 uppercase tracking-wider mb-4">Nos Expertises</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/metiers" className="hover:text-amber-600 transition">Bâtiment TCE</Link></li>
              <li><Link to="/metiers" className="hover:text-amber-600 transition">Génie Civil &amp; Ouvrages d'Art</Link></li>
              <li><Link to="/metiers" className="hover:text-amber-600 transition">VRD &amp; Voiries</Link></li>
              <li><Link to="/metiers" className="hover:text-amber-600 transition">Réhabilitation</Link></li>
              <li><Link to="/inscription" className="hover:text-amber-600 transition">Études &amp; Devis</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg text-slate-900 uppercase tracking-wider mb-4">Siège Social</h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <i className="fa-solid fa-location-dot text-amber-600 mt-1" />
                <span>{company?.address || 'Cocody Angré, Abidjan'}</span>
              </li>
              {company?.phone && (
                <li className="flex items-center gap-3">
                  <i className="fa-solid fa-phone text-amber-600" />
                  <a href={`tel:${company.phone.replace(/\s/g, '')}`} className="hover:text-slate-900">{company.phone}</a>
                </li>
              )}
              {company?.email && (
                <li className="flex items-center gap-3">
                  <i className="fa-solid fa-envelope text-amber-600" />
                  <a href={`mailto:${company.email}`} className="hover:text-slate-900">{company.email}</a>
                </li>
              )}
              <li className="flex items-center gap-3">
                <i className="fa-solid fa-clock text-amber-600" />
                <span>{company?.hours || 'Lun - Ven : 08h00 – 17h30'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} IVOIRE CONSTRUCT BTP — Tous droits réservés.</p>
          <div className="flex items-center gap-5">
            <a href="#" className="hover:text-slate-800">Mentions légales</a>
            <a href="#" className="hover:text-slate-800">Confidentialité</a>
            <a href="#" className="hover:text-slate-800">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
