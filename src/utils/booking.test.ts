import { describe, expect, it } from 'vitest'
import type { Booking } from '../types'
import { getNights, hasBookingConflict } from './booking'

const bookings: Booking[] = [
  {
    created: '2026-01-01T00:00:00.000Z',
    dateFrom: '2026-06-10T00:00:00.000Z',
    dateTo: '2026-06-14T00:00:00.000Z',
    guests: 2,
    id: 'booking-1',
    updated: '2026-01-01T00:00:00.000Z',
  },
]

describe('booking dates', () => {
  it('calculates the number of nights between check-in and check-out', () => {
    expect(getNights('2026-06-10', '2026-06-14')).toBe(4)
  })

  it('returns zero for a same-day or backwards date range', () => {
    expect(getNights('2026-06-14', '2026-06-14')).toBe(0)
    expect(getNights('2026-06-14', '2026-06-10')).toBe(0)
  })

  it('detects a date range that overlaps an existing booking', () => {
    expect(hasBookingConflict(bookings, '2026-06-12', '2026-06-16')).toBe(true)
  })

  it('allows a stay that starts on an existing check-out date', () => {
    expect(hasBookingConflict(bookings, '2026-06-14', '2026-06-17')).toBe(false)
  })
})
