import { useCompany } from '../../context/CompanyContext'

export default function SocialFloat() {
  const { company } = useCompany()
  if (!company) return null

  const whatsappDigits = company.whatsapp?.replace(/\D/g, '')

  const socials = [
    company.facebook && {
      href: company.facebook,
      label: 'Facebook',
      iconClass: 'fa-brands fa-facebook-f',
      hover: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white',
    },
    company.linkedin && {
      href: company.linkedin,
      label: 'LinkedIn',
      iconClass: 'fa-brands fa-linkedin-in',
      hover: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white',
    },
    company.instagram && {
      href: company.instagram,
      label: 'Instagram',
      iconClass: 'fa-brands fa-instagram',
      hover: 'hover:bg-gradient-to-br hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-pink-500 hover:text-white',
    },
    whatsappDigits && {
      href: `https://wa.me/${whatsappDigits}`,
      label: 'WhatsApp',
      iconClass: 'fa-brands fa-whatsapp',
      hover: 'hover:bg-[#25D366] hover:border-[#25D366] hover:text-white',
    },
  ].filter(Boolean)

  if (socials.length === 0) return null

  return (
    <div
      className="fixed flex flex-col gap-2 z-50"
      style={{
        right: '16px',
        top: '50%',
        transform: 'translateY(-50%)',
      }}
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
          className={`w-11 h-11 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center shadow-md shadow-slate-900/5 transition-all duration-300 hover:scale-110 hover:shadow-xl ${s.hover}`}
        >
          <i className={s.iconClass} />
        </a>
      ))}
    </div>
  )
}
