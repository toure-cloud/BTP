import api from './axios'

export const login = (username, password) =>
  api.post('/auth/login/', { username, password })

export const getMe = () => api.get('/auth/me/')

export const refreshToken = (refresh) =>
  api.post('/auth/refresh/', { refresh })

export const pingActivity = () => api.post('/auth/activity/')

export const logoutApi = (refresh) => api.post('/auth/logout/', { refresh })
