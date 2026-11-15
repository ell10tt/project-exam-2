import type { Venue, VenueInput, VenueQuery } from '../types'
import { apiRequest } from './apiClient'

const venuesPath = '/holidaze/venues'

export const venueService = {
  getVenues(query: VenueQuery = {}): Promise<Venue[]> {
    return apiRequest<Venue[]>(venuesPath, { query })
  },

  getVenue(id: string, query: VenueQuery = {}): Promise<Venue> {
    return apiRequest<Venue>(`${venuesPath}/${id}`, { query })
  },

  createVenue(input: VenueInput): Promise<Venue> {
    return apiRequest<Venue>(venuesPath, { method: 'POST', body: input })
  },

  updateVenue(id: string, input: VenueInput): Promise<Venue> {
    return apiRequest<Venue>(`${venuesPath}/${id}`, {
      method: 'PUT',
      body: input,
    })
  },

  deleteVenue(id: string): Promise<void> {
    return apiRequest<void>(`${venuesPath}/${id}`, { method: 'DELETE' })
  },
}
