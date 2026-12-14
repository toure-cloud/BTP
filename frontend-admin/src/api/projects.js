import api from './axios'

export const getProjects = (params) => api.get('/projects/', { params })
export const getProject = (slug) => api.get(`/projects/${slug}/`)
export const createProject = (data) =>
  api.post('/projects/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const updateProject = (slug, data) =>
  api.put(`/projects/${slug}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const deleteProject = (slug) => api.delete(`/projects/${slug}/`)

export const getCategories = () => api.get('/projects/categories/')

export const addProjectImage = (slug, formData) =>
  api.post(`/projects/${slug}/add_image/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const deleteProjectImage = (slug, imageId) =>
  api.delete(`/projects/${slug}/images/${imageId}/`)
