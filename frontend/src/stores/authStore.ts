import { create } from 'zustand'

type AuthState = {
  isAuthenticated: boolean
  user: { id: string; name: string; email: string } | null
  failedAttempts: number
  lockUntil: number | null
  login: (email: string, password: string, remember: boolean) => Promise<void>
  logout: () => void
}

const MAX_ATTEMPTS = 5
const LOCK_MS = 5 * 60 * 1000

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  failedAttempts: 0,
  lockUntil: null,
  async login(email, password, _remember) {
    const now = Date.now()
    const { lockUntil, failedAttempts } = get()
    if (lockUntil && now < lockUntil) {
      throw new Error('LOCKED')
    }
    await new Promise(r => setTimeout(r, 600))
    const ok = email === 'demo@demo.com' && password === 'demo123'
    if (!ok) {
      const newAttempts = failedAttempts + 1
      if (newAttempts >= MAX_ATTEMPTS) {
        set({ failedAttempts: newAttempts, lockUntil: now + LOCK_MS })
        throw new Error('LOCKED')
      }
      set({ failedAttempts: newAttempts })
      throw new Error('INVALID')
    }
    set({ isAuthenticated: true, user: { id: 'u1', name: 'Demo User', email }, failedAttempts: 0, lockUntil: null })
  },
  logout() { set({ isAuthenticated: false, user: null }) },
}))


