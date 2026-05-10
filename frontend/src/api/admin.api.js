import { api } from './client'

export function getAllUsers() {
  return api.get('/api/admin/users')
}

export function getAdminFeedbacks(params) {
  return api.get('/api/admin/feedbacks', { params })
}

export function getAdminSelections(params) {
  return api.get('/api/admin/selections', { params })
}

export function getMessWiseUsers(messId, params) {
  return api.get(`/api/admin/mess/${messId}/users`, { params })
}

export function getMessWiseFeedbacks(params) {
  return api.get('/api/admin/messWiseFeedBacks', { params })
}

export function allocateAllMess() {
  return api.get('/api/admin/allocateAllMess')
}
