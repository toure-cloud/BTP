const NAV = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#entreprise', label: "L'Entreprise & QSE" },
  { href: '#metiers', label: 'Nos Métiers' },
  { href: '#realisations', label: 'Réalisations' },
  { href: '#carrieres', label: 'Carrières' },
  { href: '#contact', label: 'Contact' },
]

export default function MobileMenu({ open, onClose }) {
  if (!open) return null
  return (
    <>
      <div onClick={onClose} className="fixed inset-0 bg-navy-950/70 z-40" />
      <div className="fixed top-0 right-0 bottom-0 w-80 max-w-full bg-navy-900 z-50 flex flex-col p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-8">
          <span className="font-display font-extrabold text-xl text-white">
            IVOIRE<span className="text-amber-500">CONSTRUCT</span>
          </span>
          <button onClick={onClose} className="w-10 h-10 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-300">
            <i className="fa-solid fa-xmark text-xl" />
          </button>
        </div>
        <nav className="flex-1 space-y-2">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              onClick={onClose}
              className="block px-4 py-3 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-amber-500 font-medium"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <a
          href="#devis"
          onClick={onClose}
          className="mt-4 flex items-center justify-center gap-2 bg-amber-500 text-navy-900 font-bold py-3.5 rounded-lg"
        >
          <i className="fa-solid fa-file-signature" />
          <span>Demander un devis</span>
        </a>
      </div>
    </>
  )
}
