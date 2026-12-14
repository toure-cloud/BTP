import api from './axios'

export const getQuotes = (params) => api.get('/quotes/', { params })
export const getQuote = (id) => api.get(`/quotes/${id}/`)
export const updateQuote = (id, data) => api.patch(`/quotes/${id}/`, data)
export const setQuoteStatus = (id, status) =>
  api.patch(`/quotes/${id}/set_status/`, { status })
export const deleteQuote = (id) => api.delete(`/quotes/${id}/`)
