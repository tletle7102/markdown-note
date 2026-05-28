import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { authApi } from '../api/auth'

interface AuthContextValue {
  isAuthenticated: boolean
  username: string | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [username, setUsername] = useState<string | null>(() => localStorage.getItem('username'))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) localStorage.setItem('token', token)
    else localStorage.removeItem('token')
  }, [token])

  useEffect(() => {
    if (username) localStorage.setItem('username', username)
    else localStorage.removeItem('username')
  }, [username])

  const login = async (u: string, p: string) => {
    setLoading(true)
    try {
      const res = await authApi.login(u, p)
      setToken(res.token)
      setUsername(res.username)
    } finally {
      setLoading(false)
    }
  }

  const register = async (u: string, p: string) => {
    setLoading(true)
    try {
      const res = await authApi.register(u, p)
      setToken(res.token)
      setUsername(res.username)
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setToken(null)
    setUsername(null)
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticated: !!token, username, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
