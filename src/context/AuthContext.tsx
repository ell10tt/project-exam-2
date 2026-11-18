import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authService } from '../services/authService'
import type { LoginInput, Profile } from '../types'

type AuthContextValue = {
  isAuthenticated: boolean
  login: (input: LoginInput) => Promise<void>
  logout: () => void
  profile: Profile | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: Boolean(profile),
      async login(input) {
        const authenticatedProfile = await authService.login(input)
        setProfile({
          avatar: authenticatedProfile.avatar,
          banner: authenticatedProfile.banner,
          bio: authenticatedProfile.bio,
          email: authenticatedProfile.email,
          name: authenticatedProfile.name,
          venueManager: authenticatedProfile.venueManager,
        })
      },
      logout() {
        authService.logout()
        setProfile(null)
      },
      profile,
    }),
    [profile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }

  return context
}

export { AuthProvider, useAuth }
