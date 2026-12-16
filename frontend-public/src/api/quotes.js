import api from './axios'

export const getMyQuotes = () => api.get('/quotes/')
export const getQuote = (id) => api.get(`/quotes/${id}/`)
export const postQuote = (formData) =>
  api.post('/quotes/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const sendQuoteMessage = (id, content) =>
  api.post(`/quotes/${id}/send_message/`, { content })
export const editQuoteMessage = (quoteId, messageId, content) =>
  api.patch(`/quotes/${quoteId}/edit_message/${messageId}/`, { content })
export const deleteQuoteMessage = (quoteId, messageId) =>
  api.delete(`/quotes/${quoteId}/delete_message/${messageId}/`)
export const markQuoteRead = (id) => api.post(`/quotes/${id}/mark_read/`)
