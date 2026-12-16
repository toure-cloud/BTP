import { useCompany } from '../../context/CompanyContext'

/**
 * Barre flottante de réseaux sociaux à gauche de l'écran.
 * Les URLs viennent de CompanyInfo (admin).
 * S'affiche uniquement si au moins un réseau est configuré.
 */
export default function SocialFloat() {
  const { company } = useCompany()

  if (!company) return null

  const whatsappDigits = company.whatsapp?.replace(/\D/g, '')

  const socials = [
    company.facebook && {
      href: company.facebook,
      label: 'Facebook',
      icon: 'fa-facebook-f',
      hover: 'hover:bg-[#1877F2] hover:border-[#1877F2]',
    },
    company.linkedin && {
      href: company.linkedin,
      label: 'LinkedIn',
      icon: 'fa-linkedin-in',
      hover: 'hover:bg-[#0A66C2] hover:border-[#0A66C2]',
    },
    company.instagram && {
      href: company.instagram,
      label: 'Instagram',
      icon: 'fa-instagram',
      hover: 'hover:bg-gradient-to-br hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-pink-500',
    },
    whatsappDigits && {
      href: `https://wa.me/${whatsappDigits}`,
      label: 'WhatsApp',
      icon: 'fa-whatsapp',
      hover: 'hover:bg-[#25D366] hover:border-[#25D366]',
      brand: true,
    },
  ].filter(Boolean)

  if (socials.length === 0) return null

  return (
    <div
      className="fixed left-4 bottom-24 sm:bottom-1/2 sm:translate-y-1/2 z-40 flex flex-col gap-2"
      aria-label="Réseaux sociaux"
    >
      {socials.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          title={s.label}
          className={`w-11 h-11 rounded-xl bg-navy-900/90 backdrop-blur-md border border-slate-700 text-white flex items-center justify-center shadow-lg shadow-navy-950/30 transition-all duration-300 hover:text-white hover:scale-110 hover:shadow-xl ${s.hover}`}
        >
          <i className={`${s.brand ? 'fa-brands' : 'fa-brands'} fa-${s.icon}`} />
        </a>
      ))}
    </div>
  )
}
