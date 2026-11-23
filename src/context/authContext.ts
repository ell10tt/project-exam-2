import { createContext, useContext } from 'react'
import type { LoginInput, Profile, UpdateProfileInput } from '../types'

type AuthContextValue = {
  isAuthenticated: boolean
  login: (input: LoginInput) => Promise<void>
  logout: () => void
  profile: Profile | null
  updateProfile: (input: UpdateProfileInput) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }

  return context
}

export { AuthContext, useAuth }
export type { AuthContextValue }
