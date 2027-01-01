import React, { createContext, useCallback, useEffect, useState } from 'react'
import { getMeRequest, loginRequest } from '../api/api.js'

// Gives every component access to the signed-in user, login and logout.
export const AuthContext = createContext(null)

const STAY_SIGNED_IN_KEY = 'staySignedIn'

// Reads a previously saved session from localStorage or sessionStorage.
const readAuthFromStorage = () => {
  const localToken = localStorage.getItem('authToken')
  const localUser = localStorage.getItem('loggedInUser')
  if (localToken && localUser) {
    return { storage: localStorage, token: localToken, storedUser: localUser }
  }

  const sessionToken = sessionStorage.getItem('authToken')
  const sessionUser = sessionStorage.getItem('loggedInUser')
  if (sessionToken && sessionUser) {
    return { storage: sessionStorage, token: sessionToken, storedUser: sessionUser }
  }

  return null
}

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  // False until the saved session has been checked, so App knows when it can show a page.
  const [authChecked, setAuthChecked] = useState(false)
  const [loading, setLoading] = useState(false)

  // Persists token/user in the chosen storage and clears the other one.
  const persistSession = (token, userData, staySignedIn) => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('loggedInUser')
    sessionStorage.removeItem('authToken')
    sessionStorage.removeItem('loggedInUser')

    const storage = staySignedIn ? localStorage : sessionStorage
    storage.setItem('authToken', token)
    storage.setItem('loggedInUser', JSON.stringify(userData))
    localStorage.setItem(STAY_SIGNED_IN_KEY, staySignedIn ? '1' : '0')
    setUser(userData)
  }

  // Forgets the session on this device. Used for signing out and for expired tokens.
  const clearSession = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('loggedInUser')
    sessionStorage.removeItem('authToken')
    sessionStorage.removeItem('loggedInUser')
    setUser(null)
  }

  // On app load, validates any stored token with the backend.
  const restoreSession = useCallback(async () => {
    const session = readAuthFromStorage()

    if (!session) {
      setAuthChecked(true)
      return
    }

    try {
      const { user: freshUser } = await getMeRequest()
      setUser(freshUser)
      session.storage.setItem('loggedInUser', JSON.stringify(freshUser))
    } catch {
      clearSession()
    } finally {
      setAuthChecked(true)
    }
  }, [])

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  const login = async (email, password, staySignedIn = true) => {
    setLoading(true)
    try {
      const { token, user: loggedInUser } = await loginRequest(email, password)
      persistSession(token, loggedInUser, staySignedIn)
      return loggedInUser
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    clearSession()
  }

  // The checkbox starts ticked unless the user unticked it last time.
  const getStaySignedInDefault = () => localStorage.getItem(STAY_SIGNED_IN_KEY) !== '0'

  return (
    <AuthContext.Provider
      value={{ user, authChecked, loading, login, logout, setUser, getStaySignedInDefault }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
