import { useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import type { Profile } from '../types'
import { AuthContext, type AuthContextValue } from './authContext'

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

export default AuthProvider
