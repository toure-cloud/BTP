import api from './axios'

// Offres
export const getJobs = () => api.get('/careers/')
export const createJob = (data) => api.post('/careers/', data)
export const updateJob = (id, data) => api.put(`/careers/${id}/`, data)
export const deleteJob = (id) => api.delete(`/careers/${id}/`)

// Candidatures
export const getApplications = () => api.get('/careers/applications/')
export const setApplicationStatus = (id, status) =>
  api.patch(`/careers/applications/${id}/set_status/`, { status })
export const deleteApplication = (id) => api.delete(`/careers/applications/${id}/`)
