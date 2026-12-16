/**
 * Logo admin — utilise un fichier local /logo.png ou fallback icône.
 */
export default function Logo({ size = 'md', variant = 'light' }) {
  const sizes = {
    sm: { img: 'w-8 h-8', icon: 'w-8 h-8 text-base', text: 'text-base' },
    md: { img: 'w-10 h-10', icon: 'w-10 h-10 text-lg', text: 'text-lg' },
  }
  const s = sizes[size] || sizes.md
  const textColor = variant === 'light' ? 'text-white' : 'text-navy-900'

  return (
    <div className="flex items-center gap-3">
      <img
        src="/logo.png"
        alt="IVOIRE CONSTRUCT BTP"
        onError={(e) => {
          e.currentTarget.style.display = 'none'
          e.currentTarget.nextElementSibling?.classList.remove('hidden')
        }}
        className={`${s.img} object-contain rounded-lg`}
      />
      <div
        className={`${s.icon} hidden rounded-lg bg-amber-500 flex items-center justify-center text-navy-900`}
      >
        <i className="fa-solid fa-helmet-safety" />
      </div>
      <div>
        <div className={`font-display font-extrabold ${s.text} tracking-wider ${textColor} leading-none`}>
          IVOIRE<span className="text-amber-500">CONSTRUCT</span>
        </div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold mt-1">
          Administration
        </div>
      </div>
    </div>
  )
}
