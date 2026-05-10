import { api } from './client'

export function addMess(body) {
  return api.post('/api/mess/addmess', body)
}

export function deleteMess(messId) {
  return api.delete(`/api/mess/deletemess/${messId}`)
}

export function registerMessPreferences(body) {
  return api.post('/api/mess/registerMess', body)
}

export function getCurrentMess() {
  return api.get('/api/mess/current')
}

export function getAllMesses() {
  return api.get('/api/mess/all')
}

export function getRankedMesses() {
  return api.get('/api/mess/getRankedMess')
}

export function getMessAvailable() {
  return api.get('/api/mess/mess-available')
}
