import { useEffect, useState } from 'react'
import { getProject } from '../../api/projects'
import Loader from '../ui/Loader'

export default function ProjectModal({ slug, onClose }) {
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!slug) {
      setProject(null)
      return
    }
    setLoading(true)
    getProject(slug)
      .then(({ data }) => setProject(data))
      .catch(() => setProject(null))
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (slug) {
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = '' }
    }
  }, [slug])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    if (slug) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [slug, onClose])

  if (!slug) return null

  const goToQuote = () => {
    onClose()
    setTimeout(() => document.getElementById('devis')?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {loading || !project ? (
          <div className="p-20 flex justify-center"><Loader /></div>
        ) : (
          <>
            <div className="relative h-64 sm:h-72 bg-navy-900">
              <img src={project.cover_image_url} alt={project.title} className="w-full h-full object-cover" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-navy-900/80 hover:bg-amber-500 text-white hover:text-navy-900 flex items-center justify-center transition"
                aria-label="Fermer"
              >
                <i className="fa-solid fa-xmark text-lg" />
              </button>
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-amber-500 text-navy-900 font-bold text-xs uppercase">
                  {project.category}
                </span>
                <span className="px-3 py-1 rounded-lg bg-navy-900/90 text-white font-semibold text-xs">
                  {project.status_display}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-navy-900 uppercase mb-4">
                {project.title}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 text-xs">
                <div>
                  <span className="text-slate-500 block">Localisation</span>
                  <strong className="text-navy-900 font-bold">{project.location}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Client</span>
                  <strong className="text-navy-900 font-bold">{project.client}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Dimension</span>
                  <strong className="text-navy-900 font-bold">{project.size}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Année / Durée</span>
                  <strong className="text-navy-900 font-bold">{project.year}</strong>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <h4 className="font-bold text-sm uppercase text-navy-900">Descriptif &amp; Enjeux techniques</h4>
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{project.description}</p>
              </div>

              {project.gallery?.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-bold text-sm uppercase text-navy-900 mb-2">Galerie</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {project.gallery.map((img) => (
                      <img
                        key={img.id}
                        src={img.image_url}
                        alt=""
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-100 transition"
                >
                  Fermer
                </button>
                <button
                  onClick={goToQuote}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm transition"
                >
                  Demander un devis similaire
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
