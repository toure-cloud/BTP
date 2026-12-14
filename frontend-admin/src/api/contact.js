import api from './axios'

export const getMessages = () => api.get('/contact/')
export const deleteMessage = (id) => api.delete(`/contact/${id}/`)
export const updateMessage = (id, data) => api.patch(`/contact/${id}/`, data)
