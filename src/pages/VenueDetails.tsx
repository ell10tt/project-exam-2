import { StarIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import Loader from '../components/ui/Loader'
import { useAuth } from '../context/authContext'
import { bookingService } from '../services/bookingService'
import { venueService } from '../services/venueService'
import type { Venue, VenueLocation, VenueMeta } from '../types'

const amenityLabels: Array<[keyof VenueMeta, string]> = [
  ['wifi', 'Wi-Fi'],
  ['parking', 'Parking'],
  ['breakfast', 'Breakfast included'],
  ['pets', 'Pets welcome'],
]

function formatDateInput(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function formatShortDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  })
}

function getNights(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0

  const start = new Date(`${checkIn}T00:00:00`).getTime()
  const end = new Date(`${checkOut}T00:00:00`).getTime()

  return Math.max(0, Math.round((end - start) / 86_400_000))
}

function VenueDetails() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const [venue, setVenue] = useState<Venue | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [bookingError, setBookingError] = useState('')
  const [bookingConfirmation, setBookingConfirmation] = useState<{
    bookingId: string
    checkIn: string
    checkOut: string
    guests: number
    total: number
  } | null>(null)
  const [isBooking, setIsBooking] = useState(false)
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(`${today}T00:00:00`),
  )
  const [focusedDate, setFocusedDate] = useState('')

  useEffect(() => {
    let isCurrent = true

    async function loadVenue() {
      if (!id) return

      try {
        const venueData = await venueService.getVenue(id, {
          _bookings: true,
          _owner: true,
        })

        if (isCurrent) setVenue(venueData)
      } catch {
        if (isCurrent) setNotFound(true)
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void loadVenue()

    return () => {
      isCurrent = false
    }
  }, [id])

  useEffect(() => {
    if (!focusedDate) return

    document
      .querySelector<HTMLButtonElement>(`[data-calendar-date="${focusedDate}"]`)
      ?.focus()
  }, [calendarMonth, focusedDate])

  const calendarCells = useMemo(() => {
    const firstDay = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1,
    )
    const daysInMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      0,
    ).getDate()
    const startsOn = (firstDay.getDay() + 6) % 7

    return [
      ...Array.from({ length: startsOn }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ]
  }, [calendarMonth])

  const images = venue?.media?.filter((image) => image?.url) ?? []
  const location: Partial<VenueLocation> = venue?.location ?? {}
  const locationLabel = [location.city, location.country]
    .filter(Boolean)
    .join(', ')
  const amenities = venue
    ? amenityLabels
        .filter(([key]) => venue.meta?.[key])
        .map(([, label]) => label)
    : []
  const highlights = [`${venue?.maxGuests ?? 0} guests`, ...amenities].slice(
    0,
    4,
  )
  const nights = getNights(checkIn, checkOut)
  const hasValidDateRange = nights > 0

  const hasBookingConflict = useMemo(() => {
    if (!venue || !hasValidDateRange) return false

    const requestedStart = new Date(`${checkIn}T00:00:00`).getTime()
    const requestedEnd = new Date(`${checkOut}T00:00:00`).getTime()

    return (venue?.bookings ?? []).some((booking) => {
      const bookingStart = new Date(booking.dateFrom).getTime()
      const bookingEnd = new Date(booking.dateTo).getTime()

      return requestedStart < bookingEnd && requestedEnd > bookingStart
    })
  }, [checkIn, checkOut, hasValidDateRange, venue])

  if (isLoading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center text-action-primary">
        <Loader label="Loading venue" size="lg" />
      </div>
    )
  }

  if (!id || notFound || !venue) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue unavailable
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          We could not find this stay.
        </h1>
        <p className="mt-4 text-text-secondary">
          The venue link may be incorrect or the listing is no longer available.
        </p>
        <Link className="mt-7" to="/">
          <Button>Back to stays</Button>
        </Link>
      </section>
    )
  }

  const dateRangeText =
    checkIn && checkOut
      ? `${formatShortDate(checkIn)} – ${formatShortDate(checkOut)}`
      : 'Select dates'
  const availabilityMessage =
    !checkIn || !checkOut
      ? 'Select dates to check availability.'
      : !hasValidDateRange
        ? 'Check-out must be after check-in.'
        : hasBookingConflict
          ? 'These dates are already booked.'
          : 'Available for your selected dates.'
  const monthLabel = calendarMonth.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  })
  const firstAvailableMonth = new Date(`${today}T00:00:00`)
  firstAvailableMonth.setDate(1)
  const canShowPreviousMonth = calendarMonth > firstAvailableMonth

  function getCalendarDate(day: number) {
    return formatDateInput(
      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day),
    )
  }

  function isBookedDate(date: string) {
    const dateTime = new Date(`${date}T00:00:00`).getTime()

    return (venue?.bookings ?? []).some((booking) => {
      const start = new Date(booking.dateFrom).getTime()
      const end = new Date(booking.dateTo).getTime()

      return dateTime >= start && dateTime < end
    })
  }

  function isUnavailableDate(date: string) {
    return date < today || isBookedDate(date)
  }

  function hasBookedDateInRange(startDate: string, endDate: string) {
    const start = new Date(`${startDate}T00:00:00`).getTime()
    const end = new Date(`${endDate}T00:00:00`).getTime()

    return (venue?.bookings ?? []).some((booking) => {
      const bookingStart = new Date(booking.dateFrom).getTime()
      const bookingEnd = new Date(booking.dateTo).getTime()

      return start < bookingEnd && end > bookingStart
    })
  }

  function selectDate(date: string) {
    if (isUnavailableDate(date)) return

    setBookingError('')
    setBookingConfirmation(null)
    if (!checkIn || checkOut || date <= checkIn) {
      setCheckIn(date)
      setCheckOut('')
      return
    }

    if (hasBookedDateInRange(checkIn, date)) {
      setBookingError('That date range includes a booked night.')
      return
    }

    setCheckOut(date)
  }

  async function refreshAvailability() {
    if (!id) return

    const updatedVenue = await venueService.getVenue(id, {
      _bookings: true,
      _owner: true,
    })
    setVenue(updatedVenue)
  }

  async function reserveStay() {
    if (!venue) return

    if (!isAuthenticated) {
      setBookingError('Log in before reserving this stay.')
      return
    }
    if (!checkIn || !checkOut || !hasValidDateRange || hasBookingConflict) {
      setBookingError('Choose an available check-in and check-out date.')
      return
    }
    if (guests < 1 || guests > venue.maxGuests) {
      setBookingError(`This stay accepts up to ${venue.maxGuests} guests.`)
      return
    }

    setIsBooking(true)
    setBookingError('')

    try {
      const booking = await bookingService.createBooking({
        dateFrom: new Date(`${checkIn}T00:00:00`).toISOString(),
        dateTo: new Date(`${checkOut}T00:00:00`).toISOString(),
        guests,
        venueId: venue.id,
      })

      setBookingConfirmation({
        bookingId: booking.id,
        checkIn,
        checkOut,
        guests,
        total: venue.price * nights,
      })
      setCheckIn('')
      setCheckOut('')

      try {
        await refreshAvailability()
      } catch {
        setBookingError(
          'Booking confirmed, but availability could not refresh.',
        )
      }
    } catch (error) {
      setBookingError(
        error instanceof Error
          ? error.message
          : 'Unable to reserve these dates. Please try again.',
      )
    } finally {
      setIsBooking(false)
    }
  }

  function moveFocus(date: string, offset: number) {
    const nextDate = new Date(`${date}T00:00:00`)

    for (let index = 0; index < 366; index += 1) {
      nextDate.setDate(nextDate.getDate() + offset)
      const candidate = formatDateInput(nextDate)

      if (!isUnavailableDate(candidate)) {
        setCalendarMonth(
          new Date(nextDate.getFullYear(), nextDate.getMonth(), 1),
        )
        setFocusedDate(candidate)
        return
      }
    }
  }

  function handleDateKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    date: string,
  ) {
    const keyboardOffsets: Record<string, number> = {
      ArrowDown: 7,
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
    }
    const offset = keyboardOffsets[event.key]

    if (offset) {
      event.preventDefault()
      moveFocus(date, offset)
    }
  }

  function renderGalleryTile(index: number, className: string) {
    const image = images[index]
    const fallbackClasses = [
      'bg-sage',
      'bg-sand',
      'bg-action-primary',
      'bg-sand',
    ]

    return (
      <button
        aria-label={image ? `Show image ${index + 1}` : undefined}
        className={`overflow-hidden rounded-xl ${className} ${!image ? fallbackClasses[index % fallbackClasses.length] : ''}`}
        key={image?.url ?? `placeholder-${index}`}
        onClick={() => image && setSelectedImage(index)}
        type="button"
      >
        {image ? (
          <img
            alt={image.alt || venue?.name || ''}
            className={`h-full w-full object-cover transition duration-300 hover:scale-105 ${selectedImage === index ? 'opacity-100' : 'opacity-90'}`}
            src={image.url}
          />
        ) : null}
      </button>
    )
  }

  return (
    <div className="py-8 sm:py-12">
      <nav
        aria-label="Breadcrumb"
        className="text-sm text-text-secondary sm:text-base"
      >
        <Link className="hover:text-action-primary hover:underline" to="/">
          Explore
        </Link>
        <span className="mx-2">/</span>
        <span>{location.city || 'Venue'}</span>
        <span className="mx-2">/</span>
        <span className="text-text-primary">
          {venue.name || 'Stay details'}
        </span>
      </nav>

      <section className="mt-7">
        <h1 className="max-w-4xl font-display text-5xl leading-[1.04] text-text-primary sm:text-6xl">
          {venue.name || 'Unnamed stay'}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-base text-text-secondary">
          <span className="rounded-full bg-action-primary px-3 py-1 text-sm font-medium text-white uppercase">
            {venue.owner?.venueManager ? 'Superhost' : 'Hosted stay'}
          </span>
          <span className="flex items-center gap-1.5">
            <HugeiconsIcon
              aria-hidden="true"
              icon={StarIcon}
              size={18}
              strokeWidth={1.75}
            />
            {venue.rating.toFixed(1)} rating
          </span>
          <span>{locationLabel || 'Location unavailable'}</span>
        </div>
      </section>

      <section className="mt-9 grid grid-cols-2 grid-rows-3 gap-3 sm:h-[475px] sm:grid-cols-4 sm:grid-rows-2">
        {renderGalleryTile(0, 'col-span-2 row-span-2 min-h-64 sm:min-h-0')}
        {renderGalleryTile(1, 'min-h-32 sm:min-h-0')}
        {renderGalleryTile(2, 'min-h-32 sm:min-h-0')}
        {renderGalleryTile(3, 'min-h-32 sm:min-h-0')}
        {renderGalleryTile(4, 'min-h-32 sm:min-h-0')}
      </section>

      <section className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.85fr)]">
        <div>
          <h2 className="max-w-xl font-display text-display-h2 text-text-primary sm:text-display-h1">
            A quiet base for your next escape.
          </h2>
          <p className="mt-5 max-w-2xl whitespace-pre-line text-lg leading-8 text-text-secondary">
            {venue.description || 'The host has not added a description yet.'}
          </p>

          <ul className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-sm font-medium text-action-primary sm:text-base">
            {highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <section className="mt-14 rounded-xl border border-border-default bg-surface-card p-5 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold text-text-primary">
                {monthLabel}
              </h2>
              <div className="flex gap-3 text-2xl text-action-primary">
                <button
                  aria-label="Previous month"
                  disabled={!canShowPreviousMonth}
                  onClick={() =>
                    canShowPreviousMonth &&
                    setCalendarMonth(
                      (currentMonth) =>
                        new Date(
                          currentMonth.getFullYear(),
                          currentMonth.getMonth() - 1,
                          1,
                        ),
                    )
                  }
                  className="rounded p-1 transition-colors hover:bg-[#edf4ef] disabled:cursor-not-allowed disabled:opacity-30"
                  type="button"
                >
                  ‹
                </button>
                <button
                  aria-label="Next month"
                  className="rounded p-1 transition-colors hover:bg-[#edf4ef]"
                  onClick={() =>
                    setCalendarMonth(
                      (currentMonth) =>
                        new Date(
                          currentMonth.getFullYear(),
                          currentMonth.getMonth() + 1,
                          1,
                        ),
                    )
                  }
                  type="button"
                >
                  ›
                </button>
              </div>
            </div>
            <div className="mt-7 grid grid-cols-7 gap-y-3 text-center text-sm">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                <span className="text-text-secondary" key={`${day}-${index}`}>
                  {day}
                </span>
              ))}
              {calendarCells.map((day, index) => {
                if (!day) return <span key={`empty-${index}`} />

                const date = getCalendarDate(day)
                const isSelected = date === checkIn || date === checkOut
                const isBooked = isBookedDate(date)
                const isPast = date < today
                const isInSelectedRange =
                  checkIn && checkOut && date > checkIn && date < checkOut
                const isUnavailable = isPast || isBooked

                return (
                  <button
                    aria-label={`${date}${isBooked ? ', booked' : isPast ? ', unavailable' : ', available'}`}
                    className={`mx-auto flex size-10 items-center justify-center rounded-md text-sm transition-colors sm:size-11 ${isSelected ? 'bg-action-primary text-white' : isInSelectedRange ? 'bg-[#dfece4] text-action-primary' : isBooked ? 'cursor-not-allowed bg-sand text-text-secondary line-through' : isPast ? 'cursor-not-allowed text-text-secondary/40' : 'text-text-primary hover:bg-[#edf4ef] focus-visible:bg-[#edf4ef]'}`}
                    data-calendar-date={date}
                    disabled={isUnavailable}
                    key={date}
                    onClick={() => selectDate(date)}
                    onKeyDown={(event) => handleDateKeyDown(event, date)}
                    type="button"
                  >
                    {day}
                  </button>
                )
              })}
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-secondary">
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-sm bg-action-primary" />{' '}
                Selected
              </span>
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-sm bg-sand" /> Booked
              </span>
              <span>Use arrow keys to move between available dates.</span>
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-border-default bg-surface-card p-6 shadow-sm lg:sticky lg:top-6 sm:p-8">
          <p className="font-display text-5xl text-text-primary">
            ${venue.price}
            <span className="ml-3 font-sans text-xl font-normal text-text-secondary">
              per night
            </span>
          </p>

          <div className="mt-9">
            <p className="text-sm font-semibold text-text-primary">Dates</p>
            <p className="mt-2 rounded-lg border border-border-default px-4 py-4 text-text-secondary">
              {dateRangeText}
            </p>
          </div>

          <label className="mt-6 grid gap-2 text-sm font-semibold text-text-primary">
            Guests
            <select
              className="h-[54px] rounded-lg border border-border-default bg-surface-card px-4 text-base font-normal text-text-secondary outline-none focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20"
              onChange={(event) => setGuests(Number(event.target.value))}
              value={guests}
            >
              {Array.from(
                { length: Math.max(1, venue.maxGuests) },
                (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {index + 1} {index === 0 ? 'guest' : 'guests'}
                  </option>
                ),
              )}
            </select>
          </label>
          <p className="mt-2 text-xs text-text-secondary">
            Maximum {venue.maxGuests} guests
          </p>

          <div
            className={`mt-5 rounded-md px-4 py-3 text-sm ${hasBookingConflict || (checkIn && checkOut && !hasValidDateRange) ? 'bg-[#fff1f1] text-feedback-error' : hasValidDateRange ? 'bg-[#edf4ef] text-action-primary' : 'bg-sand/50 text-text-secondary'}`}
            role="status"
          >
            {availabilityMessage}
          </div>

          {hasValidDateRange && !hasBookingConflict ? (
            <section
              aria-label="Booking summary"
              className="mt-5 border-t border-border-default pt-5 text-sm text-text-secondary"
            >
              <h2 className="font-semibold text-text-primary">
                Booking summary
              </h2>
              <div className="flex justify-between">
                <span>
                  ${venue.price} × {nights} {nights === 1 ? 'night' : 'nights'}
                </span>
                <span>${venue.price * nights}</span>
              </div>
              <div className="mt-3 flex justify-between">
                <span>Guests</span>
                <span>{guests}</span>
              </div>
              <div className="mt-3 flex justify-between font-semibold text-text-primary">
                <span>Total</span>
                <span>${venue.price * nights}</span>
              </div>
            </section>
          ) : null}

          {bookingError ? (
            <p
              className="mt-5 rounded-md bg-[#fff1f1] px-4 py-3 text-sm text-feedback-error"
              role="alert"
            >
              {bookingError}
            </p>
          ) : null}

          {bookingConfirmation ? (
            <section
              aria-live="polite"
              className="mt-5 rounded-md bg-[#edf4ef] px-4 py-4 text-sm text-action-primary"
            >
              <h2 className="font-semibold">Booking confirmed</h2>
              <p className="mt-1">
                {formatShortDate(bookingConfirmation.checkIn)} –{' '}
                {formatShortDate(bookingConfirmation.checkOut)} for{' '}
                {bookingConfirmation.guests}{' '}
                {bookingConfirmation.guests === 1 ? 'guest' : 'guests'}.
              </p>
              <p className="mt-1">Total: ${bookingConfirmation.total}</p>
              <p className="mt-1 text-xs">
                Reference: {bookingConfirmation.bookingId}
              </p>
            </section>
          ) : null}

          {isAuthenticated ? (
            <Button
              className="mt-6 w-full"
              disabled={!hasValidDateRange || hasBookingConflict || isBooking}
              loading={isBooking}
              onClick={() => void reserveStay()}
            >
              Reserve
            </Button>
          ) : (
            <Link
              className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center rounded-md bg-action-primary px-4 py-[11px] text-[13px] leading-5 font-semibold text-white transition-colors hover:bg-[#1c3d36]"
              to="/login"
            >
              Log in to reserve
            </Link>
          )}
          <p className="mt-3 text-sm text-text-secondary">
            You will not be charged yet.
          </p>
        </aside>
      </section>
    </div>
  )
}

export default VenueDetails
