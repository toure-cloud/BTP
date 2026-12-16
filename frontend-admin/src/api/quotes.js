import api from './axios'

// Liste des demandes (filtrable par statut)
export const getQuotes = (params) => api.get('/quotes/', { params })

// Détail d'une demande (inclut les messages)
export const getQuote = (id) => api.get(`/quotes/${id}/`)

// Mise à jour partielle (notes internes, etc.)
export const updateQuote = (id, data) => api.patch(`/quotes/${id}/`, data)

// Changer le statut (endpoint dédié)
export const setQuoteStatus = (id, status) =>
  api.patch(`/quotes/${id}/set_status/`, { status })

// Envoyer un message au client (admin → client)
export const sendQuoteMessage = (id, content) =>
  api.post(`/quotes/${id}/send_message/`, { content })

// Marquer les messages du client comme lus (côté admin)
export const markQuoteRead = (id) => api.post(`/quotes/${id}/mark_read/`)

// Supprimer une demande
export const deleteQuote = (id) => api.delete(`/quotes/${id}/`)
