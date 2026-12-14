import api from './axios'

// Info entreprise (singleton)
export const getCompanyInfo = () => api.get('/company/info/')
export const updateCompanyInfo = (data) =>
  api.put('/company/info/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

// Chiffres clés
export const getKeyStats = () => api.get('/company/stats/')

// Piliers QSE
export const getQsePillars = () => api.get('/company/qse/')

// Hero images (carrousel accueil)
export const getHeroImages = () => api.get('/company/hero/')
export const createHeroImage = (formData) =>
  api.post('/company/hero/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const deleteHeroImage = (id) => api.delete(`/company/hero/${id}/`)
export const updateHeroImage = (id, data) => api.patch(`/company/hero/${id}/`, data)
