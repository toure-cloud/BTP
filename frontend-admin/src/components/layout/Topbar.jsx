import { useAuth } from '../../context/AuthContext'

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth()

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-700"
        >
          <i className="fa-solid fa-bars" />
        </button>
        <h1 className="font-display font-bold text-lg text-navy-900 uppercase tracking-wide hidden sm:block">
          Back-office
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <div className="text-sm font-bold text-navy-900">
            {user?.first_name || user?.username || 'Admin'}
          </div>
          <div className="text-xs text-slate-500 capitalize">
            {user?.role_display || user?.role || 'Administrateur'}
          </div>
        </div>

        <div className="w-10 h-10 rounded-full bg-amber-500 text-navy-900 flex items-center justify-center font-bold">
          {(user?.first_name?.[0] || user?.username?.[0] || 'A').toUpperCase()}
        </div>

        <button
          onClick={logout}
          className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
          title="Se déconnecter"
        >
          <i className="fa-solid fa-right-from-bracket" />
        </button>
      </div>
    </header>
  )
}
