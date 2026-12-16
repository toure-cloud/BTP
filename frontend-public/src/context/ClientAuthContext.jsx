import { createContext, useContext, useEffect, useState } from 'react'
import { login as loginApi, register as registerApi, getMe } from '../api/auth'

const ClientAuthContext = createContext(null)

export function ClientAuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('client_user')
    const token = localStorage.getItem('client_access_token')
    if (stored && token) {
      setUser(JSON.parse(stored))
      getMe()
        .then((res) => {
          setUser(res.data)
          localStorage.setItem('client_user', JSON.stringify(res.data))
        })
        .catch(() => {
          localStorage.removeItem('client_access_token')
          localStorage.removeItem('client_refresh_token')
          localStorage.removeItem('client_user')
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username, password) => {
    const { data } = await loginApi(username, password)
    localStorage.setItem('client_access_token', data.access)
    localStorage.setItem('client_refresh_token', data.refresh)
    localStorage.setItem('client_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const register = async (payload) => {
    const { data } = await registerApi(payload)
    localStorage.setItem('client_access_token', data.access)
    localStorage.setItem('client_refresh_token', data.refresh)
    localStorage.setItem('client_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('client_access_token')
    localStorage.removeItem('client_refresh_token')
    localStorage.removeItem('client_user')
    setUser(null)
  }

  return (
    <ClientAuthContext.Provider
      value={{ user, loading, login, register, logout, isAuthenticated: !!user }}
    >
      {children}
    </ClientAuthContext.Provider>
  )
}

export function useClientAuth() {
  const ctx = useContext(ClientAuthContext)
  if (!ctx) throw new Error('useClientAuth doit être utilisé dans ClientAuthProvider')
  return ctx
}
