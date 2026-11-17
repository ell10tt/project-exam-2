import type { PaginationMeta, Venue, VenueInput, VenueQuery } from '../types'
import { apiRequest, apiRequestWithMeta } from './apiClient'

const venuesPath = '/holidaze/venues'

export const venueService = {
  getVenues(query: VenueQuery = {}): Promise<Venue[]> {
    return apiRequest<Venue[]>(venuesPath, { query, token: false })
  },

  getVenuePage(query: VenueQuery = {}) {
    return apiRequestWithMeta<Venue[], PaginationMeta>(venuesPath, {
      query,
      token: false,
    })
  },

  searchVenuePage(search: string, query: VenueQuery = {}) {
    return apiRequestWithMeta<Venue[], PaginationMeta>(`${venuesPath}/search`, {
      query: { ...query, q: search },
      token: false,
    })
  },

  getVenue(id: string, query: VenueQuery = {}): Promise<Venue> {
    return apiRequest<Venue>(`${venuesPath}/${id}`, { query, token: false })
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
