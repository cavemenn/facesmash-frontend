import { createContext, useContext, useState, useEffect } from 'react'
import { ENDPOINTS } from '../App'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [userLoading, setUserLoading] = useState(true)

  function logout() {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
    const body = await res.json().catch(() => ({}))

    if (res.status === 401 && token) logout()
    if (!res.ok) {
      const err = body.error?.detail || body.error?.message || body.message
      throw new Error(err || `Request failed (${res.status})`)
    }
    return body.data ?? body
  }

  useEffect(() => {
    async function loadUser() {
      if(!token){
        setUser(null)
        setUserLoading(false)
        return
      }

      setUserLoading(true)

      try{
        const data = await apiFetch(ENDPOINTS.whoami)
        setUser(data.user)
      } catch(err){
        setUser(null)
        console.error(err)
      } finally{
        setUserLoading(false)
      }
    }

    loadUser()
  },[token])

  async function login(email, password) {
    const data = await apiFetch(ENDPOINTS.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    const newToken = data.accessToken
    if (!newToken) throw new Error('No token returned from /login')
    localStorage.setItem('token', newToken)
    setToken(newToken)
  }

  async function signup(email, password, username) {
    return apiFetch(ENDPOINTS.signup, {
      method: 'POST',
      body: JSON.stringify({ email, password, username }),
    })
  }

  return (
    <AuthContext.Provider value={{ token, user, userLoading, login, signup, logout, apiFetch }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
