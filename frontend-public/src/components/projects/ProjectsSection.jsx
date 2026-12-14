import { useEffect, useMemo, useState } from 'react'
import { getProjects } from '../../api/projects'
import Loader from '../ui/Loader'
import ProjectModal from './ProjectModal'

const CATEGORIES = ['Tous les métiers', 'Bâtiment', 'Génie Civil', 'VRD']
const STATUSES = [
  { value: '', label: 'Tous' },
  { value: 'livre', label: 'Livrés' },
  { value: 'en_cours', label: 'En cours' },
]

export default function ProjectsSection() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('Tous les métiers')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    getProjects()
      .then(({ data }) => setProjects(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchCat = cat === 'Tous les métiers' || p.category === cat
      const matchStatus = !status || p.status === status
      return matchCat && matchStatus
    })
  }, [projects, cat, status])

  if (loading) return <div className="py-20 flex justify-center"><Loader /></div>

  return (
    <section id="realisations" className="py-20 sm:py-24 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-amber-600 font-bold uppercase tracking-widest text-xs block mb-2">
            Preuves de savoir-faire
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-navy-900 uppercase tracking-tight mb-4">
            Nos Réalisations &amp; Chantiers
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Explorez nos ouvrages livrés et en cours d'exécution en Côte d'Ivoire.
          </p>
        </div>

        <div className="bg-slate-100 p-4 rounded-2xl mb-10 flex flex-col lg:flex-row items-center justify-between gap-4 border border-slate-200">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                  cat === c
                    ? 'bg-navy-900 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-200 w-full lg:w-auto justify-center">
            <span className="text-xs font-bold uppercase text-slate-500 mr-1">Statut :</span>
            {STATUSES.map((s) => (
              <button
                key={s.value}
                onClick={() => setStatus(s.value)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                  status === s.value
                    ? 'bg-amber-500 text-navy-900'
                    : 'bg-white text-slate-700 hover:bg-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
            <i className="fa-solid fa-folder-open text-3xl text-slate-400 mb-3" />
            <p className="text-slate-600 font-medium">Aucun chantier ne correspond à ces filtres.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((p) => (
              <article
                key={p.id}
                onClick={() => setSelected(p.slug)}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-amber-500 transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="relative h-56 overflow-hidden bg-navy-900">
                  <img
                    src={p.cover_image_url}
                    onError={(e) => {
                      e.currentTarget.src = `https://placehold.co/800x500/0F172A/F59E0B?text=${encodeURIComponent(p.title)}`
                    }}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-navy-900/90 text-amber-400 font-bold text-xs uppercase backdrop-blur-sm">
                      {p.category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        p.status === 'livre'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-amber-500 text-navy-900'
                      }`}
                    >
                      {p.status_display}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <i className="fa-solid fa-location-dot text-amber-500" />
                      <span>{p.location}</span>
                      <span>•</span>
                      <span>{p.size}</span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-navy-900 uppercase group-hover:text-amber-600 transition mb-2">
                      {p.title}
                    </h3>
                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-2 mb-4">
                      {p.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-navy-900">
                    <span>Consulter la fiche technique</span>
                    <span className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-amber-500 group-hover:text-navy-900 flex items-center justify-center transition">
                      <i className="fa-solid fa-arrow-up-right-from-square" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ProjectModal slug={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
