import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, clearTokens, getErrorMessage, hasRefreshToken } from '../lib/api'
import type { UserProfile } from '../types/user'

type RegisterInput = { firstName: string; lastName: string; contact: string; password: string }

type AuthContextValue = {
  user: UserProfile | null
  isAuthenticated: boolean
  isInitializing: boolean
  pendingContact: string
  verificationCode: string
  register: (input: RegisterInput) => Promise<void>
  verify: (code: string) => Promise<void>
  resendCode: () => Promise<string>
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateUser: (updates: Partial<UserProfile>) => Promise<void>
  setUser: (user: UserProfile) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isInitializing, setInitializing] = useState(() => hasRefreshToken())
  const [pendingContact, setPendingContact] = useState(() => sessionStorage.getItem('keeper-pending-contact') ?? '')
  const [verificationCode, setVerificationCode] = useState(() => sessionStorage.getItem('keeper-verification-code') ?? '')

  const resetAuth = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true
    if (!hasRefreshToken()) return () => { active = false }

    api.getProfile()
      .then(({ user: profile }) => { if (active) setUser(profile) })
      .catch(() => { if (active) resetAuth() })
      .finally(() => { if (active) setInitializing(false) })

    return () => { active = false }
  }, [resetAuth])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: Boolean(user),
    isInitializing,
    pendingContact,
    verificationCode,
    register: async (input) => {
      const result = await api.register(input)
      setPendingContact(input.contact)
      setVerificationCode(result.verificationCode ?? '')
      sessionStorage.setItem('keeper-pending-contact', input.contact)
      if (result.verificationCode) sessionStorage.setItem('keeper-verification-code', result.verificationCode)
      else sessionStorage.removeItem('keeper-verification-code')
    },
    verify: async (code) => {
      if (!pendingContact) throw new Error('Контакт для подтверждения не найден')
      const profile = await api.verify(pendingContact, code)
      setUser(profile)
      setVerificationCode('')
      sessionStorage.removeItem('keeper-pending-contact')
      sessionStorage.removeItem('keeper-verification-code')
    },
    resendCode: async () => {
      if (!pendingContact) throw new Error('Контакт для подтверждения не найден')
      const result = await api.resendCode(pendingContact)
      const code = result.verificationCode ?? ''
      setVerificationCode(code)
      if (code) sessionStorage.setItem('keeper-verification-code', code)
      else sessionStorage.removeItem('keeper-verification-code')
      return code
    },
    login: async (email, password) => {
      setUser(await api.login(email, password))
    },
    logout: async () => {
      try {
        await api.logout()
      } finally {
        resetAuth()
      }
    },
    updateUser: async (updates) => {
      const editable = {
        ...(updates.firstName === undefined ? {} : { firstName: updates.firstName }),
        ...(updates.lastName === undefined ? {} : { lastName: updates.lastName }),
        ...(updates.email === undefined ? {} : { email: updates.email }),
        ...(updates.phone === undefined ? {} : { phone: updates.phone }),
        ...(updates.role === undefined ? {} : { role: updates.role }),
        ...(updates.company === undefined ? {} : { company: updates.company }),
        ...(updates.city === undefined ? {} : { city: updates.city }),
        ...(updates.bio === undefined ? {} : { bio: updates.bio }),
      }
      const result = await api.updateProfile(editable)
      setUser(result.user)
    },
    setUser,
  }), [isInitializing, pendingContact, resetAuth, user, verificationCode])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth должен использоваться внутри AuthProvider')
  return context
}

// eslint-disable-next-line react-refresh/only-export-components
export { getErrorMessage }
