import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getServices } from '../../api/services'
import Loader from '../ui/Loader'

export default function ServicesSection() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getServices()
      .then(({ data }) => setServices(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="py-20 flex justify-center"><Loader /></div>
  if (!services.length) return null

  return (
    <section id="metiers" className="py-20 sm:py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-2xl">
            <span className="text-amber-600 font-bold uppercase tracking-widest text-xs block mb-2">
              Savoir-faire technique
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-navy-900 uppercase tracking-tight">
              Nos Métiers &amp; Pôles d'Expertise
            </h2>
          </div>
          <p className="text-slate-600 max-w-md text-sm sm:text-base">
            Une maîtrise intégrée des corps d'état techniques pour garantir la solidité, la pérennité et la rentabilité de vos ouvrages.
          </p>
        </div>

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
                <h3 className="font-display font-bold text-2xl text-navy-900 uppercase mb-3">
                  {s.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">{s.description}</p>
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
      </div>
    </section>
  )
}
