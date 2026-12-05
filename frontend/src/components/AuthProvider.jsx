import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, getToken, setToken } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))

  useEffect(() => {
    let active = true
    if (!getToken()) {
      setLoading(false)
      return () => { active = false }
    }
    authApi.me()
      .then((data) => active && setUser(data))
      .catch(() => {
        setToken('')
        if (active) setUser(null)
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    async login(credentials) {
      const data = await authApi.login(credentials)
      setToken(data.token)
      setUser(data.user)
      return data.user
    },
    async register(payload) {
      const data = await authApi.register(payload)
      setToken(data.token)
      setUser(data.user)
      return data.user
    },
    async logout() {
      try { await authApi.logout() } catch (_) {}
      setToken('')
      setUser(null)
    }
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
