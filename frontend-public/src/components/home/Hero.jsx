import { useEffect, useRef, useState } from 'react'
import { useCompany } from '../../context/CompanyContext'

// 5 images de secours si l'admin n'a rien uploadé
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1590644365607-1c5a519a7a37?auto=format&fit=crop&w=1920&q=80',
]

const SLIDE_DURATION = 7000  // 7 secondes

export default function Hero() {
  const { heroImages } = useCompany()
  const [currentIndex, setCurrentIndex] = useState(0)
  const timerRef = useRef(null)

  // Construction de la liste finale : DB si disponible, sinon fallback
  const slides = heroImages?.length
    ? heroImages.map((h) => ({ src: h.image_url, alt: h.alt_text || 'Chantier BTP' }))
    : FALLBACK_IMAGES.map((url, i) => ({ src: url, alt: `Chantier BTP ${i + 1}` }))

  // Effet pour faire défiler automatiquement
  useEffect(() => {
    if (slides.length <= 1) return
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, SLIDE_DURATION)
    return () => clearInterval(timerRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length])

  const goTo = (index) => {
    setCurrentIndex(index)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, SLIDE_DURATION)
  }

  return (
    <section
      id="accueil"
      className="relative min-h-[88vh] flex items-center bg-navy-900 overflow-hidden"
    >
      {/* Carrousel d'images en arrière-plan */}
      <div className="absolute inset-0">
        {slides.map((slide, i) => (
          <img
            key={i}
            src={slide.src}
            alt={slide.alt}
            onError={(e) => {
              e.currentTarget.src =
                'https://placehold.co/1920x1080/0F172A/F59E0B?text=Chantier+BTP+Abidjan'
            }}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              i === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
      </div>

      {/* Overlay bleu marine */}
      <div className="absolute inset-0 hero-overlay" />
      <div className="absolute inset-0 bg-blueprint opacity-40" />

      {/* Contenu */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-800/90 border border-amber-500/40 text-amber-400 text-xs sm:text-sm font-semibold tracking-wide mb-6 backdrop-blur-sm">
            <i className="fa-solid fa-compass-drafting" />
            <span>Bâtiment • Génie Civil • VRD • Côte d'Ivoire</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-[1.06] mb-6">
            Bâtir durablement les{' '}
            <span className="text-amber-500">infrastructures</span> de demain.
          </h1>

          <p className="text-slate-300 text-base sm:text-xl leading-relaxed mb-9 max-w-2xl font-light">
            De la conception technique à la livraison clé en main, nous
            accompagnons les maîtres d'ouvrage publics, promoteurs immobiliers
            et industriels sur l'ensemble du territoire ivoirien avec une
            rigueur opérationnelle certifiée.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <a
              href="#devis"
              className="inline-flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-base px-7 py-4 rounded-xl shadow-xl shadow-amber-500/25 transition transform hover:-translate-y-0.5"
            >
              <i className="fa-solid fa-calculator" />
              <span>Demander un devis gratuit</span>
            </a>
            <a
              href="#realisations"
              className="inline-flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-sm font-semibold text-base px-7 py-4 rounded-xl transition"
            >
              <i className="fa-solid fa-building" />
              <span>Découvrir nos chantiers</span>
            </a>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-700/70 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-circle-check text-amber-500" />
              <span>Respect strict des délais contractuels</span>
            </div>
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-circle-check text-amber-500" />
              <span>Parc d'engins lourds en propre</span>
            </div>
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-circle-check text-amber-500" />
              <span>Chiffrage technique sous 72h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Indicateurs de slide (points) */}
      {slides.length > 1 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Aller à l'image ${i + 1}`}
              className={`transition-all duration-300 rounded-full ${
                i === currentIndex
                  ? 'w-8 h-2 bg-amber-500'
                  : 'w-2 h-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}

      {/* Bande décorative bas */}
      <div className="absolute bottom-0 left-0 right-0 h-2 hazard-stripe z-20" />
    </section>
  )
}
