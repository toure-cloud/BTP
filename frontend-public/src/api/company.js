import api from './axios'

export const getCompanyInfo = () => api.get('/company/info/')
export const getKeyStats = () => api.get('/company/stats/')
export const getQsePillars = () => api.get('/company/qse/')

export const getHeroImages = () => api.get('/company/hero/')
