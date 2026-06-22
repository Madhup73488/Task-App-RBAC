import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User } from '../types'
import { authService } from '../services/auth.service'

interface AuthContextValue {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  refreshUser: () => Promise<void>
  updateNotificationPreference: (notifyOnAssign: boolean) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const syncUser = async () => {
      const stored = localStorage.getItem('user')
      if (stored) {
        try { setUser(JSON.parse(stored)) } catch { /* ignore */ }
      }

      if (localStorage.getItem('token')) {
        try {
          const res = await authService.me()
          const freshUser = res.data.data
          localStorage.setItem('user', JSON.stringify(freshUser))
          setUser(freshUser)
          setToken(localStorage.getItem('token'))
        } catch {
          // The API interceptor handles invalid tokens by clearing auth state.
        }
      }

      setIsLoading(false)
    }

    void syncUser()
  }, [])

  const login = async (email: string, password: string) => {
    const res = await authService.login({ email, password })
    const { token: t, user: u } = res.data.data
    localStorage.setItem('token', t)
    localStorage.setItem('user', JSON.stringify(u))
    setToken(t)
    setUser(u)
  }

  const refreshUser = async () => {
    const res = await authService.me()
    const freshUser = res.data.data
    localStorage.setItem('user', JSON.stringify(freshUser))
    setUser(freshUser)
  }

  const updateNotificationPreference = async (notifyOnAssign: boolean) => {
    const res = await authService.updateNotificationPreference({ notify_on_assign: notifyOnAssign })
    const updatedUser = res.data.data
    localStorage.setItem('user', JSON.stringify(updatedUser))
    setUser(updatedUser)
    return updatedUser
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, refreshUser, updateNotificationPreference, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
