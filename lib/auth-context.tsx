"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface AuthState {
  isAuthenticated: boolean
  user: { email: string } | null
}

interface AuthContextType {
  state: AuthState
  login: (email: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const ADMIN_CREDENTIALS = {
  email: "admin@abaixodezero.com",
  password: "admin123",
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
  })

  useEffect(() => {
    const savedAuth = localStorage.getItem("admin_auth")
    if (savedAuth) {
      try {
        const authData = JSON.parse(savedAuth)
        setState({
          isAuthenticated: true,
          user: authData.user,
        })
      } catch (error) {
        localStorage.removeItem("admin_auth")
      }
    }
  }, [])

  const login = (email: string, password: string): boolean => {
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      const authData = {
        isAuthenticated: true,
        user: { email },
      }

      setState(authData)
      localStorage.setItem("admin_auth", JSON.stringify(authData))
      return true
    }
    return false
  }

  const logout = () => {
    setState({
      isAuthenticated: false,
      user: null,
    })
    localStorage.removeItem("admin_auth")
  }

  return <AuthContext.Provider value={{ state, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
