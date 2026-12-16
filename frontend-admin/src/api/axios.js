import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Request : ajouter le token JWT ───
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ─── Response : refresh + gestion des codes ───
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    const status = err.response?.status
    const data = err.response?.data || {}

    // 401 → essayer le refresh
    if (status === 401 && !original._retry) {
      // Cas special : session expirée par inactivité (déjà gérée par MeView)
      if (data.code === 'session_expired') {
        localStorage.clear()
        window.location.href = '/login?reason=expired'
        return Promise.reject(err)
      }

      original._retry = true
      try {
        const refresh = localStorage.getItem('refresh_token')
        if (!refresh) throw new Error('No refresh')
        const { data: refreshData } = await axios.post(`${API_URL}/auth/refresh/`, { refresh })
        localStorage.setItem('access_token', refreshData.access)
        original.headers.Authorization = `Bearer ${refreshData.access}`
        return api(original)
      } catch {
        localStorage.clear()
        window.location.href = '/login'
      }
    }

    return Promise.reject(err)
  }
)

export default api
