import api from './axios'

export const getProjects = (params) => api.get('/projects/', { params })
export const getProject = (slug) => api.get(`/projects/${slug}/`)
export const getCategories = () => api.get('/projects/categories/')
