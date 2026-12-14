import { useCompany } from '../../context/CompanyContext'

export default function WhatsAppButton() {
  const { company } = useCompany()
  const phone = company?.whatsapp?.replace(/\D/g, '') || '2250700000000'
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(
    'Bonjour, je souhaite obtenir des informations pour un projet BTP.'
  )}`

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener"
      aria-label="Discuter sur WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex items-center gap-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-3.5 rounded-full shadow-2xl shadow-emerald-900/40 transition transform hover:scale-105"
    >
      <i className="fa-brands fa-whatsapp text-2xl" />
      <span className="hidden sm:inline text-sm">WhatsApp Direct</span>
    </a>
  )
}
