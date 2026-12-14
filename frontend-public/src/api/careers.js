import api from './axios'

export const getJobs = () => api.get('/careers/')

export const postApplication = (formData) =>
  api.post('/careers/applications/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
