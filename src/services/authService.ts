import type {
  ApiKey,
  AuthenticatedProfile,
  CreateApiKeyInput,
  LoginInput,
  Profile,
  RegisterInput,
} from '../types'
import { apiRequest, setAccessToken } from './apiClient'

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
    return profile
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
  },
}
