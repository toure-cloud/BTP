import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const styles = {
    success: 'bg-emerald-500 text-white border-emerald-700',
    error: 'bg-red-600 text-white border-red-800',
    info: 'bg-navy-900 text-white border-amber-500',
  }

  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-exclamation',
    info: 'fa-circle-info',
  }

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] space-y-3 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-5 py-4 rounded-xl shadow-2xl border-l-4 flex items-center gap-3 text-sm font-medium animate-in slide-in-from-right ${styles[t.type]}`}
          >
            <i className={`fa-solid ${icons[t.type]} text-lg`} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast doit être utilisé dans ToastProvider')
  return ctx
}
