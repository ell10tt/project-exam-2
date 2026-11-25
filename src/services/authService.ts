import type {
  ApiKey,
  AuthenticatedProfile,
  CreateApiKeyInput,
  LoginInput,
  Profile,
  RegisterInput,
} from '../types'
import { apiRequest, setAccessToken } from './apiClient'

const sessionKey = 'holidaze-session'

type StoredSession = {
  accessToken: string
  profile: Profile
}

function saveSession(session: StoredSession) {
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify(session))
  } catch {
    return
  }
}

function removeSession() {
  try {
    sessionStorage.removeItem(sessionKey)
  } catch {
    return
  }
}

export const authService = {
  register(input: RegisterInput): Promise<Profile> {
    return apiRequest<Profile>('/auth/register', {
      method: 'POST',
      body: input,
      token: false,
      apiKey: false,
    })
  },

  async login(input: LoginInput): Promise<AuthenticatedProfile> {
    const profile = await apiRequest<AuthenticatedProfile>('/auth/login', {
      method: 'POST',
      body: input,
      query: { _holidaze: true },
      token: false,
      apiKey: false,
    })

    setAccessToken(profile.accessToken)
    saveSession({
      accessToken: profile.accessToken,
      profile: {
        avatar: profile.avatar,
        banner: profile.banner,
        bio: profile.bio,
        email: profile.email,
        name: profile.name,
        venueManager: profile.venueManager,
      },
    })
    return profile
  },

  getStoredProfile(): Profile | null {
    try {
      const savedSession = sessionStorage.getItem(sessionKey)

      if (!savedSession) return null

      const session = JSON.parse(savedSession) as StoredSession

      if (!session.accessToken || !session.profile?.name) {
        removeSession()
        return null
      }

      setAccessToken(session.accessToken)
      return session.profile
    } catch {
      removeSession()
      return null
    }
  },

  saveProfile(profile: Profile): void {
    try {
      const savedSession = sessionStorage.getItem(sessionKey)

      if (!savedSession) return

      const session = JSON.parse(savedSession) as StoredSession

      if (!session.accessToken) return

      saveSession({ accessToken: session.accessToken, profile })
    } catch {
      removeSession()
    }
  },

  createApiKey(input: CreateApiKeyInput = {}): Promise<ApiKey> {
    return apiRequest<ApiKey>('/auth/create-api-key', {
      method: 'POST',
      body: input,
      apiKey: false,
    })
  },

  logout(): void {
    setAccessToken()
    removeSession()
  },
}
