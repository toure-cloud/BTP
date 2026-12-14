import api from './axios'

export const postMessage = (data) => api.post('/contact/', data)
