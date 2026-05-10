import { api } from './client'

export function register(body) {
  return api.post('/api/auth/register', body)
}

export function login(body) {
  return api.post('/api/auth/login', body)
}

export function logout() {
  return api.post('/api/auth/logout')
}

export function getMyDetails() {
  return api.get('/api/auth/details')
}

export function changePassword(body) {
  return api.post('/api/auth/changePassword', body)
}
