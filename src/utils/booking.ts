import type { Booking } from '../types'

function getCalendarTime(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)

  return Date.UTC(year, month - 1, day)
}

export function getNights(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0

  const start = getCalendarTime(checkIn)
  const end = getCalendarTime(checkOut)

  return Math.max(0, Math.round((end - start) / 86_400_000))
}

export function hasBookingConflict(
  bookings: Booking[],
  checkIn: string,
  checkOut: string,
) {
  if (getNights(checkIn, checkOut) < 1) return false

  const requestedStart = getCalendarTime(checkIn)
  const requestedEnd = getCalendarTime(checkOut)

  return bookings.some((booking) => {
    const bookingStart = getCalendarTime(booking.dateFrom)
    const bookingEnd = getCalendarTime(booking.dateTo)

    return requestedStart < bookingEnd && requestedEnd > bookingStart
  })
}
