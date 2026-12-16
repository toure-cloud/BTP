import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCompany } from '../../context/CompanyContext'

/**
 * Slides de secours si l'admin n'a rien configuré.
 */
const FALLBACK_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1920&q=80',
    alt: 'Chantier de construction moderne',
    badge: "Bâtiment • Génie Civil • VRD • Côte d'Ivoire",
    title: 'Bâtir durablement les',
    highlight: 'infrastructures',
    title_end: 'de demain.',
    description:
      "De la conception technique à la livraison clé en main, nous accompagnons les maîtres d'ouvrage publics, promoteurs immobiliers et industriels sur l'ensemble du territoire ivoirien.",
  },
  {
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1920&q=80',
    alt: 'Ingénieurs sur chantier',
    badge: "Équipes qualifiées • Bureau d'études intégré",
    title: 'Une expertise',
    highlight: 'pluridisciplinaire',
    title_end: 'à votre service.',
    description:
      "Ingénieurs génie civil, conducteurs de travaux, géomètres-topographes et techniciens qualifiés : savoir-faire terrain et précision technique au service de vos ouvrages.",
  },
  {
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80',
    alt: 'Immeuble moderne',
    badge: 'Immeubles R+N • Sièges sociaux • Logements',
    title: "Des ouvrages",
    highlight: "d'exception",
    title_end: 'clé en main.',
    description:
      "Immeubles tertiaires, complexes résidentiels, entrepôts logistiques et bâtiments industriels : du gros œuvre aux finitions avec un contrôle qualité rigoureux.",
  },
  {
    image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1920&q=80',
    alt: 'Ingénieur sur chantier',
    badge: 'Conformité QSE • Sécurité • Environnement',
    title: 'La sécurité et',
    highlight: 'la qualité',
    title_end: 'au cœur de tout.',
    description:
      "Objectif zéro accident, traçabilité des matériaux, gestion des déchets et respect des normes environnementales : des chantiers sûrs, propres et durables.",
  },
  {
    image: 'https://images.unsplash.com/photo-1590644365607-1c5a519a7a37?auto=format&fit=crop&w=1920&q=80',
    alt: 'Travaux VRD',
    badge: 'VRD • Terrassement • Assainissement',
    title: 'Aménager le',
    highlight: 'territoire',
    title_end: "pour aujourd'hui et demain.",
    description:
      "Voiries urbaines, réseaux AEP, drainage pluvial, plateformes logistiques : les infrastructures qui structurent durablement les villes ivoiriennes.",
  },
]

const SLIDE_DURATION = 7000

export default function Hero() {
  const { heroImages } = useCompany()
  const [currentIndex, setCurrentIndex] = useState(0)
  const timerRef = useRef(null)

  // ─── Construction des slides à partir de la DB
  // Si l'admin a configuré des slides avec titre, on les utilise tel quel.
  // Sinon on complète avec les textes par défaut (index modulo fallback).
  const slides = heroImages?.length
    ? heroImages.map((h, i) => {
        const fb = FALLBACK_SLIDES[i % FALLBACK_SLIDES.length]
        return {
          image: h.image_url,
          alt: h.alt_text || fb.alt,
          badge: h.badge || fb.badge,
          title: h.title || fb.title,
          highlight: h.highlight || fb.highlight,
          title_end: h.title_end || fb.title_end,
          description: h.description || fb.description,
        }
      })
    : FALLBACK_SLIDES

  useEffect(() => {
    if (slides.length <= 1) return
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, SLIDE_DURATION)
    return () => clearInterval(timerRef.current)
  }, [slides.length])

  const goTo = (index) => {
    setCurrentIndex(index)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, SLIDE_DURATION)
  }

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  const current = slides[currentIndex]

  return (
    <section id="accueil" className="relative min-h-[88vh] flex items-center bg-slate-900 overflow-hidden">
      {/* ─── Carrousel d'images en arrière-plan ─── */}
      <div className="absolute inset-0">
        {slides.map((slide, i) => (
          <img
            key={i}
            src={slide.image}
            alt={slide.alt}
            onError={(e) => {
              e.currentTarget.src =
                'https://placehold.co/1920x1080/1E293B/F59E0B?text=Chantier+BTP'
            }}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              i === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
      </div>

      {/* ─── Overlay sombre léger ─── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(15,23,42,0.50) 0%, rgba(15,23,42,0.35) 50%, rgba(15,23,42,0.55) 100%)',
        }}
      />

      {/* ─── Contenu CENTRÉ, fond transparent, change avec l'image ─── */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full text-center">
        {/* Badge */}
        {current.badge && (
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-900/40 border border-amber-400/60 text-amber-300 text-xs sm:text-sm font-semibold tracking-wide mb-6 backdrop-blur-md">
            <i className="fa-solid fa-compass-drafting" />
            <span>{current.badge}</span>
          </div>
        )}

        {/* Titre (3 morceaux) */}
        <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-[1.06] mb-6 drop-shadow-2xl">
          {current.title}{' '}
          {current.highlight && (
            <span className="text-amber-400">{current.highlight}</span>
          )}{' '}
          {current.title_end}
        </h1>

        {/* Description */}
        {current.description && (
          <p className="text-slate-100 text-base sm:text-xl leading-relaxed mb-9 max-w-3xl mx-auto font-light drop-shadow-lg">
            {current.description}
          </p>
        )}

        {/* Boutons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
          <Link
            to="/inscription"
            className="inline-flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-base px-7 py-4 rounded-xl shadow-xl shadow-amber-500/30 transition transform hover:-translate-y-0.5"
          >
            <i className="fa-solid fa-calculator" />
            <span>Demander un devis gratuit</span>
          </Link>
          <button
            onClick={() => scrollToSection('realisations')}
            className="inline-flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 text-white border border-white/40 backdrop-blur-md font-semibold text-base px-7 py-4 rounded-xl transition cursor-pointer"
          >
            <i className="fa-solid fa-building" />
            <span>Découvrir nos chantiers</span>
          </button>
        </div>

        {/* Garanties */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-100 drop-shadow-md">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-circle-check text-amber-400" />
            <span>Respect strict des délais contractuels</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-circle-check text-amber-400" />
            <span>Parc d'engins lourds en propre</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-circle-check text-amber-400" />
            <span>Chiffrage technique sous 72h</span>
          </div>
        </div>
      </div>

      {/* Indicateurs de slide */}
      {slides.length > 1 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Aller à la slide ${i + 1}`}
              className={`transition-all duration-300 rounded-full ${
                i === currentIndex
                  ? 'w-8 h-2 bg-amber-500'
                  : 'w-2 h-2 bg-white/60 hover:bg-white'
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
