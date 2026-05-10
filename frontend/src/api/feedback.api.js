import { api } from './client'

export function addFeedback(body) {
  return api.post('/api/feedback/add', body)
}

export function updateFeedback(feedbackId, body) {
  return api.post(`/api/feedback/update/${feedbackId}`, body)
}

export function deleteFeedback(feedbackId) {
  return api.delete(`/api/feedback/delete-one/${feedbackId}`)
}

export function deleteOldFeedback() {
  return api.delete('/api/feedback/delete-old')
}

export function getMyFeedback() {
  return api.get('/api/feedback/my')
}
