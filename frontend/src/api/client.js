import axios from 'axios'
import { API_BASE } from '../constants'

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const status = err.response?.status
    const url = err.config?.url || ''
    if (
      status === 401 &&
      !url.includes('/api/auth/login') &&
      !url.includes('/api/auth/register')
    ) {
      const { useAuthStore } = await import('../stores/authStore')
      useAuthStore.getState().clearSession()
    }
    return Promise.reject(err)
  }
)
