import { create } from 'zustand'
import * as authApi from '../api/auth.api'

export const useAuthStore = create((set) => ({
  user: null,
  initialized: false,

  clearSession: () => set({ user: null }),

  init: async () => {
    try {
      const { data } = await authApi.getMyDetails()
      set({ user: data.details, initialized: true })
    } catch {
      set({ user: null, initialized: true })
    }
  },

  refreshProfile: async () => {
    const { data } = await authApi.getMyDetails()
    set({ user: data.details })
  },

  login: async (payload) => {
    await authApi.login(payload)
    const { data } = await authApi.getMyDetails()
    set({ user: data.details })
  },

  register: async (payload) => {
    await authApi.register(payload)
    const { data } = await authApi.getMyDetails()
    set({ user: data.details })
  },

  logout: async () => {
    try {
      await authApi.logout()
    } finally {
      set({ user: null })
    }
  },
}))
