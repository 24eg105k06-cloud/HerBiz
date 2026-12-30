import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api, { tokenStorage } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = tokenStorage.getAccess()
    if (!token) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const res = await api.get('/auth/me/')
      setUser(res.data)
      return res.data
    } catch {
      tokenStorage.clear()
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = async (identifier, password) => {
    const res = await api.post('/auth/login/', { identifier, password })
    tokenStorage.setTokens(res.data.tokens)
    setUser(res.data.user)
    return res.data.user
  }

  const register = async (payload) => {
    const res = await api.post('/auth/register/', payload)
    tokenStorage.setTokens(res.data.tokens)
    setUser(res.data.user)
    return res.data.user
  }

  const logout = async () => {
    try {
      const refresh = tokenStorage.getRefresh()
      if (refresh) {
        await api.post('/auth/logout/', { refresh })
      }
    } catch {
      // Ignore logout network failures
    } finally {
      tokenStorage.clear()
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isEntrepreneur: user?.role === 'entrepreneur',
        isCustomer: user?.role === 'customer',
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
