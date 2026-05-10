import { api } from './client'

export function createLateFeeOrder(body) {
  return api.post('/api/payment/create-order', body)
}

export function verifyAndAllocate(body) {
  return api.post('/api/payment/verify-and-allocate', body)
}
