import { Link } from 'react-router-dom'

export default function QuoteCTA() {
  return (
    <section id="devis" className="py-20 bg-slate-100 border-t border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span className="text-amber-600 font-bold uppercase tracking-widest text-xs block mb-2">
          Bureau d'études &amp; Chiffrage
        </span>
        <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-navy-900 uppercase tracking-tight mb-6">
          Un projet en tête ? Demandez votre devis gratuit
        </h2>
        <p className="text-slate-600 text-base max-w-2xl mx-auto mb-8">
          Notre bureau d'études analyse votre dossier et vous recontacte sous 72 heures ouvrées avec un chiffrage détaillé en FCFA.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/inscription"
            className="inline-flex items-center gap-3 bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-base px-8 py-4 rounded-xl shadow-xl shadow-amber-500/25 transition transform hover:-translate-y-0.5"
          >
            <i className="fa-solid fa-calculator" />
            <span>Créer mon compte &amp; demander un devis</span>
          </Link>
          <a
            href="#contact"
            className="inline-flex items-center gap-3 bg-white hover:bg-slate-200 text-navy-900 border border-slate-300 font-semibold text-base px-8 py-4 rounded-xl transition"
          >
            <i className="fa-solid fa-envelope" />
            <span>Nous contacter</span>
          </a>
        </div>
        <p className="text-xs text-slate-500 mt-6">
          <i className="fa-solid fa-lock mr-1" /> Un compte est requis pour soumettre et suivre votre demande.
        </p>
      </div>
    </section>
  )
}
