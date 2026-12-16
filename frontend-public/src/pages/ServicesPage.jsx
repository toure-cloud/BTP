import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getServices } from '../api/services'
import Loader from '../components/ui/Loader'
import TopBar from '../components/layout/TopBar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import WhatsAppButton from '../components/layout/WhatsAppButton'
import SocialFloat from '../components/layout/SocialFloat'

export default function ServicesPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getServices()
      .then(({ data }) => setServices(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen">
      <TopBar />
      <Header />

      <main>
        <section className="bg-gradient-to-br from-amber-50 via-white to-slate-50 border-b border-slate-200 py-16 relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(rgba(245,158,11,0.25) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-700 text-sm font-semibold mb-4"
              >
                <i className="fa-solid fa-arrow-left" />
                <span>Retour à l'accueil</span>
              </Link>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-slate-900 uppercase tracking-tight leading-tight mb-4">
                Nos <span className="text-amber-500">Métiers</span> &amp; Pôles d'Expertise
              </h1>
              <p className="text-slate-700 text-base sm:text-lg leading-relaxed max-w-2xl">
                Une maîtrise intégrée des corps d'état techniques pour garantir la
                solidité, la pérennité et la rentabilité de vos ouvrages.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="flex justify-center py-20"><Loader /></div>
            ) : services.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <i className="fa-solid fa-inbox text-4xl text-slate-300 mb-3" />
                <p className="text-slate-500">Aucun métier pour le moment.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="group bg-white rounded-2xl border border-slate-200 p-8 shadow-sm hover:shadow-xl hover:border-amber-500 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-14 h-14 rounded-xl bg-navy-900 text-amber-500 flex items-center justify-center text-2xl group-hover:bg-amber-500 group-hover:text-navy-900 transition">
                          <i className={`fa-solid ${s.icon}`} />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                          Pôle {s.pole_number}
                        </span>
                      </div>
                      <h2 className="font-display font-bold text-2xl text-navy-900 uppercase mb-3">
                        {s.title}
                      </h2>
                      <p className="text-slate-600 text-sm leading-relaxed mb-6">
                        {s.description}
                      </p>
                      {Array.isArray(s.methodology) && s.methodology.length > 0 && (
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mb-6">
                          <span className="text-xs font-bold uppercase text-navy-900 block mb-2">
                            <i className="fa-solid fa-list-check text-amber-500 mr-1.5" />
                            Méthodologie d'exécution :
                          </span>
                          <ul className="text-xs text-slate-600 space-y-1.5">
                            {s.methodology.map((m, i) => (
                              <li key={i}>• {m}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => navigate(`/inscription?nature=${encodeURIComponent(s.title)}`)}
                      className="inline-flex items-center justify-between w-full px-5 py-3.5 rounded-xl bg-slate-100 group-hover:bg-navy-900 text-navy-900 group-hover:text-white font-semibold text-sm transition cursor-pointer"
                    >
                      <span>{s.cta_label || 'Chiffrer un projet'}</span>
                      <i className="fa-solid fa-arrow-right text-amber-500" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-14 bg-navy-900 text-white rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-blueprint opacity-30" />
              <div className="relative">
                <h2 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-tight mb-4">
                  Un projet spécifique ?
                </h2>
                <p className="text-slate-300 mb-6 max-w-xl mx-auto">
                  Notre bureau d'études réalise un chiffrage sur mesure adapté à vos besoins.
                </p>
                <Link
                  to="/inscription"
                  className="inline-flex items-center gap-3 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold px-8 py-4 rounded-xl shadow-xl shadow-amber-500/25 transition transform hover:-translate-y-0.5"
                >
                  <i className="fa-solid fa-calculator" />
                  <span>Demander un devis gratuit</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppButton />
      <SocialFloat />
    </div>
  )
}
