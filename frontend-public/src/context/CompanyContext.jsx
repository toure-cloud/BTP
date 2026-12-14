import { createContext, useContext, useEffect, useState } from 'react'
import { getCompanyInfo, getKeyStats, getQsePillars, getHeroImages } from '../api/company'

const CompanyContext = createContext(null)

export function CompanyProvider({ children }) {
  const [company, setCompany] = useState(null)
  const [stats, setStats] = useState([])
  const [qse, setQse] = useState([])
  const [heroImages, setHeroImages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([
      getCompanyInfo().then((r) => setCompany(r.data)).catch(() => {}),
      getKeyStats().then((r) => setStats(r.data || [])).catch(() => {}),
      getQsePillars().then((r) => setQse(r.data || [])).catch(() => {}),
      getHeroImages().then((r) => setHeroImages(r.data || [])).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  return (
    <CompanyContext.Provider
      value={{ company, stats, qse, heroImages, loading }}
    >
      {children}
    </CompanyContext.Provider>
  )
}

export function useCompany() {
  const ctx = useContext(CompanyContext)
  if (!ctx) throw new Error('useCompany doit être utilisé dans CompanyProvider')
  return ctx
}
