import type {
  Booking,
  BookingQuery,
  Profile,
  ProfileQuery,
  UpdateProfileInput,
  Venue,
} from '../types'
import { apiRequest } from './apiClient'

const profilesPath = '/holidaze/profiles'

export const profileService = {
  getProfile(name: string, query: ProfileQuery = {}): Promise<Profile> {
    return apiRequest<Profile>(`${profilesPath}/${name}`, { query })
  },

  updateProfile(name: string, input: UpdateProfileInput): Promise<Profile> {
    return apiRequest<Profile>(`${profilesPath}/${name}`, {
      method: 'PUT',
      body: input,
    })
  },

  getProfileVenues(name: string): Promise<Venue[]> {
    return apiRequest<Venue[]>(`${profilesPath}/${name}/venues`)
  },

  getProfileBookings(
    name: string,
    query: BookingQuery = {},
  ): Promise<Booking[]> {
    return apiRequest<Booking[]>(`${profilesPath}/${name}/bookings`, { query })
  },
}
