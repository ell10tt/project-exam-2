import type {
  Booking,
  BookingQuery,
  CreateBookingInput,
  UpdateBookingInput,
} from '../types'
import { apiRequest } from './apiClient'

const bookingsPath = '/holidaze/bookings'

export const bookingService = {
  getBookings(query: BookingQuery = {}): Promise<Booking[]> {
    return apiRequest<Booking[]>(bookingsPath, { query })
  },

  getBooking(id: string, query: BookingQuery = {}): Promise<Booking> {
    return apiRequest<Booking>(`${bookingsPath}/${id}`, { query })
  },

  createBooking(input: CreateBookingInput): Promise<Booking> {
    return apiRequest<Booking>(bookingsPath, { method: 'POST', body: input })
  },

  updateBooking(id: string, input: UpdateBookingInput): Promise<Booking> {
    return apiRequest<Booking>(`${bookingsPath}/${id}`, {
      method: 'PUT',
      body: input,
    })
  },

  deleteBooking(id: string): Promise<void> {
    return apiRequest<void>(`${bookingsPath}/${id}`, { method: 'DELETE' })
  },
}
