import { useCompany } from '../../context/CompanyContext'

export default function KeyStats() {
  const { stats } = useCompany()
  if (!stats || stats.length === 0) return null

  return (
    <section className="bg-navy-900 text-white border-b border-slate-800 relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div
              key={s.id}
              className="bg-slate-800/50 border border-slate-700/80 rounded-2xl p-6 flex items-start gap-4 hover:border-amber-500/50 transition"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <i className={`fa-solid ${s.icon} text-2xl`} />
              </div>
              <div>
                <div className="font-display font-extrabold text-3xl sm:text-4xl text-white">
                  {s.value}
                </div>
                <p className="text-slate-400 text-sm mt-1 font-medium">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
