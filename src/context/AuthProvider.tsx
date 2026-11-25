import { useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import { profileService } from '../services/profileService'
import type { Profile, UpdateProfileInput } from '../types'
import { AuthContext, type AuthContextValue } from './authContext'

function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(() =>
    authService.getStoredProfile(),
  )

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
      async updateProfile(input: UpdateProfileInput) {
        if (!profile) {
          throw new Error('You need to log in before updating your profile.')
        }

        const updatedProfile = await profileService.updateProfile(
          profile.name,
          input,
        )
        authService.saveProfile(updatedProfile)
        setProfile(updatedProfile)
      },
    }),
    [profile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
