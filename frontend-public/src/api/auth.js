import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

// Instance axios dédiée à l'auth client (pas de token auto sur register/login)
const authApi = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const register = (data) => authApi.post('/auth/register/', data)
export const login = (username, password) => authApi.post('/auth/login/', { username, password })
export const getMe = () => {
  const token = localStorage.getItem('client_access_token')
  return authApi.get('/auth/me/', {
    headers: { Authorization: `Bearer ${token}` },
  })
}
export const refresh = (refreshToken) => authApi.post('/auth/refresh/', { refresh: refreshToken })
