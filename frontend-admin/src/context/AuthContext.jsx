import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { login as loginApi, getMe } from '../api/auth'
import api from '../api/axios'

const AuthContext = createContext(null)

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000   // 30 minutes
const ACTIVITY_PING_INTERVAL_MS = 60 * 1000    // 1 minute

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const lastActivityRef = useRef(Date.now())
  const pingIntervalRef = useRef(null)
  const timeoutRef = useRef(null)

  // ─── Effet de session : ping périodique + déconnexion auto ───
  useEffect(() => {
    if (!user) return

    // 1. Ping de l'API toutes les 60s (met à jour last_activity côté backend)
    pingIntervalRef.current = setInterval(() => {
      api.post('/auth/activity/').catch(() => {})
    }, ACTIVITY_PING_INTERVAL_MS)

    // 2. Vérifie côté client l'inactivité (évite d'attendre le backend)
    timeoutRef.current = setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current
      if (elapsed > INACTIVITY_TIMEOUT_MS) {
        // Déconnexion automatique
        localStorage.clear()
        window.location.href = '/login?reason=expired'
      }
    }, 30000) // vérifie toutes les 30s

    // 3. Détecter les interactions utilisateur
    const onActivity = () => {
      lastActivityRef.current = Date.now()
    }
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll', 'mousemove']
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))

    return () => {
      clearInterval(pingIntervalRef.current)
      clearInterval(timeoutRef.current)
      events.forEach((e) => window.removeEventListener(e, onActivity))
    }
  }, [user])

  // ─── Restaurer session au démarrage ───
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('access_token')

    if (storedUser && token) {
      setUser(JSON.parse(storedUser))
      getMe()
        .then((res) => {
          setUser(res.data)
          localStorage.setItem('user', JSON.stringify(res.data))
          lastActivityRef.current = Date.now()
        })
        .catch(() => {
          localStorage.clear()
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username, password) => {
    const { data } = await loginApi(username, password)
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    lastActivityRef.current = Date.now()
    return data.user
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
