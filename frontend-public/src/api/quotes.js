import api from './axios'

export const postQuote = (formData) =>
  api.post('/quotes/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
