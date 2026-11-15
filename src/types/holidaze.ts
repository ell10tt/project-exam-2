import type { PaginationParams } from './api'

export interface Media {
  url: string
  alt: string
}

export interface VenueMeta {
  wifi: boolean
  parking: boolean
  breakfast: boolean
  pets: boolean
}

export interface VenueLocation {
  address: string | null
  city: string | null
  zip: string | null
  country: string | null
  continent: string | null
  lat: number
  lng: number
}

export interface Profile {
  name: string
  email: string
  bio: string | null
  avatar: Media | null
  banner: Media | null
  venueManager: boolean
  _count?: {
    venues: number
    bookings: number
  }
}

export interface AuthenticatedProfile extends Profile {
  accessToken: string
}

export interface Venue {
  id: string
  name: string
  description: string
  media: Media[]
  price: number
  maxGuests: number
  rating: number
  created: string
  updated: string
  meta: VenueMeta
  location: VenueLocation
  owner?: Profile
  bookings?: Booking[]
  _count?: {
    bookings: number
  }
}

export interface Booking {
  id: string
  dateFrom: string
  dateTo: string
  guests: number
  created: string
  updated: string
  venue?: Venue
  customer?: Profile
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  bio?: string
  avatar?: Media
  banner?: Media
  venueManager?: boolean
}

export interface LoginInput {
  email: string
  password: string
}

export interface CreateApiKeyInput {
  name?: string
}

export interface ApiKey {
  name: string
  status: string
  key: string
}

export interface UpdateProfileInput {
  bio?: string
  avatar?: Media
  banner?: Media
  venueManager?: boolean
}

export interface VenueInput {
  name: string
  description: string
  media?: Media[]
  price: number
  maxGuests: number
  rating?: number
  meta?: Partial<VenueMeta>
  location?: Partial<VenueLocation>
}

export interface CreateBookingInput {
  dateFrom: string
  dateTo: string
  guests: number
  venueId: string
}

export interface UpdateBookingInput {
  dateFrom?: string
  dateTo?: string
  guests?: number
}

export interface VenueQuery extends PaginationParams {
  _owner?: boolean
  _bookings?: boolean
}

export interface BookingQuery extends PaginationParams {
  _customer?: boolean
  _venue?: boolean
}

export interface ProfileQuery extends PaginationParams {
  _bookings?: boolean
  _venues?: boolean
}
