import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { defaultUser, type UserProfile } from '../types/user'

type AuthContextValue = {
  user: UserProfile
  isAuthenticated: boolean
  pendingContact: string
  setPendingContact: (contact: string) => void
  login: () => void
  logout: () => void
  updateUser: (updates: Partial<UserProfile>) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(() => {
    const stored = localStorage.getItem('keeper-user')
    return stored ? (JSON.parse(stored) as UserProfile) : defaultUser
  })
  const [isAuthenticated, setAuthenticated] = useState(() => localStorage.getItem('keeper-auth') === 'true')
  const [pendingContact, setPendingContact] = useState('alexey@keeper.ru')

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated,
    pendingContact,
    setPendingContact,
    login: () => {
      localStorage.setItem('keeper-auth', 'true')
      setAuthenticated(true)
    },
    logout: () => {
      localStorage.removeItem('keeper-auth')
      setAuthenticated(false)
    },
    updateUser: (updates) => {
      setUser((current) => {
        const next = { ...current, ...updates }
        localStorage.setItem('keeper-user', JSON.stringify(next))
        return next
      })
    },
  }), [user, isAuthenticated, pendingContact])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth должен использоваться внутри AuthProvider')
  return context
}
