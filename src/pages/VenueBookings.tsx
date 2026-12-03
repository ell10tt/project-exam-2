import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import Loader from '../components/ui/Loader'
import { useAuth } from '../context/authContext'
import { venueService } from '../services/venueService'
import type { Booking, Venue } from '../types'
import { getNights } from '../utils/booking'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function VenueBookings() {
  const { id } = useParams()
  const { isAuthenticated, profile } = useAuth()
  const [venue, setVenue] = useState<Venue | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  useEffect(() => {
    let isCurrent = true

    async function loadVenue() {
      if (!id || !profile?.venueManager) return

      try {
        const data = await venueService.getVenue(id, {
          _bookings: true,
          _owner: true,
        })

        if (!isCurrent) return

        if (data.owner?.name !== profile.name) {
          setError(
            'You can only view bookings for venues that belong to your account.',
          )
          return
        }

        setVenue(data)
      } catch {
        if (isCurrent)
          setError(
            'We could not load this venue bookings list. Please try again.',
          )
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void loadVenue()

    return () => {
      isCurrent = false
    }
  }, [id, profile, reloadKey])

  const bookings = useMemo(() => {
    const term = search.trim().toLowerCase()
    const todayTime = new Date(`${today}T00:00:00`).getTime()

    return (venue?.bookings ?? [])
      .filter((booking) =>
        showAll ? true : new Date(booking.dateTo).getTime() >= todayTime,
      )
      .filter((booking) => {
        if (!term) return true

        return [booking.customer?.name, booking.customer?.email]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(term))
      })
      .sort(
        (first, second) =>
          new Date(first.dateFrom).getTime() -
          new Date(second.dateFrom).getTime(),
      )
  }, [search, showAll, today, venue])

  function retryLoading() {
    setError('')
    setIsLoading(true)
    setReloadKey((currentKey) => currentKey + 1)
  }

  function isUpcoming(booking: Booking) {
    return (
      new Date(booking.dateTo).getTime() >=
      new Date(`${today}T00:00:00`).getTime()
    )
  }

  if (!isAuthenticated || !profile) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue manager
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          Sign in to view venue bookings.
        </h1>
        <Link className="mt-7" to="/login">
          <Button>Log in</Button>
        </Link>
      </section>
    )
  }

  if (!profile.venueManager) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue manager
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          Switch to a manager account first.
        </h1>
        <Link className="mt-7" to="/profile">
          <Button>Open profile</Button>
        </Link>
      </section>
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center text-action-primary">
        <Loader label="Loading venue bookings" size="lg" />
      </div>
    )
  }

  if (error || !venue) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue bookings
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          {error || 'We could not find this venue.'}
        </h1>
        <div className="mt-7 flex gap-3">
          {error ? <Button onClick={retryLoading}>Try again</Button> : null}
          <Link to="/manager/venues">
            <Button variant="outline">Back to my venues</Button>
          </Link>
        </div>
      </section>
    )
  }

  return (
    <div className="py-10 sm:py-14">
      <section>
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          {venue.name}
        </p>
        <h1 className="mt-3 font-display text-display-h1 text-text-primary">
          Venue bookings
        </h1>
        <p className="mt-3 text-lg text-text-secondary">
          See who is coming up and keep your calendar in shape.
        </p>
      </section>

      <section className="mt-8 flex flex-col gap-4 rounded-xl border border-border-default bg-surface-card p-5 lg:flex-row lg:items-center">
        <p className="text-sm text-text-secondary">Filter:</p>
        <div className="flex gap-3">
          <button
            aria-pressed={!showAll}
            className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide uppercase ${!showAll ? 'bg-action-primary text-white' : 'bg-surface-background text-action-primary'}`}
            onClick={() => setShowAll(false)}
            type="button"
          >
            Upcoming
          </button>
          <button
            aria-pressed={showAll}
            className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide uppercase ${showAll ? 'bg-action-primary text-white' : 'bg-surface-background text-action-primary'}`}
            onClick={() => setShowAll(true)}
            type="button"
          >
            All bookings
          </button>
        </div>
        <input
          className="h-[46px] w-full rounded-md border border-border-default bg-surface-card px-3 text-sm text-text-primary outline-none placeholder:text-text-secondary focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20 lg:ml-auto lg:max-w-md"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search guest"
          type="search"
          value={search}
        />
      </section>

      {bookings.length ? (
        <section className="mt-8 grid gap-5 lg:block lg:overflow-hidden lg:rounded-xl lg:border lg:border-border-default lg:bg-surface-card">
          <div className="hidden grid-cols-[1.35fr_1.1fr_.65fr_.65fr_.9fr] gap-5 border-b border-border-default px-6 py-5 text-sm font-medium text-text-secondary lg:grid">
            <span>Guest</span>
            <span>Stay dates</span>
            <span>Guests</span>
            <span>Total</span>
            <span>Status</span>
          </div>
          {bookings.map((booking) => {
            const nights = getNights(
              booking.dateFrom.slice(0, 10),
              booking.dateTo.slice(0, 10),
            )
            const upcoming = isUpcoming(booking)

            return (
              <article
                className="flex flex-col rounded-xl border border-border-default bg-surface-card p-5 lg:grid lg:grid-cols-[1.35fr_1.1fr_.65fr_.65fr_.9fr] lg:items-center lg:gap-5 lg:rounded-none lg:border-0 lg:border-b lg:px-6 lg:py-6 lg:last:border-b-0"
                key={booking.id}
              >
                <div>
                  <h2 className="text-xl font-semibold text-text-primary">
                    {booking.customer?.name || 'Guest details unavailable'}
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    {booking.customer?.email || 'Email unavailable'}
                  </p>
                </div>
                <span
                  className={`mt-4 w-fit rounded-full px-3 py-1.5 text-xs font-medium tracking-wide uppercase lg:col-start-5 lg:row-start-1 lg:mt-0 ${upcoming ? 'bg-action-primary text-white' : 'bg-surface-background text-action-primary'}`}
                >
                  {upcoming ? 'Upcoming' : 'Past'}
                </span>
                <p className="mt-5 text-sm font-medium text-text-primary lg:col-start-2 lg:row-start-1 lg:mt-0">
                  {formatDate(booking.dateFrom)} – {formatDate(booking.dateTo)}
                </p>
                <p className="mt-4 text-sm text-text-secondary lg:col-start-3 lg:row-start-1 lg:mt-0">
                  {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}
                </p>
                <div className="mt-6 flex items-center justify-between gap-4 lg:col-start-4 lg:row-start-1 lg:mt-0 lg:block">
                  <p className="font-semibold text-action-primary">
                    ${venue.price * nights}
                  </p>
                  <Link className="lg:hidden" to={`/venues/${venue.id}`}>
                    <Button variant="outline">View</Button>
                  </Link>
                </div>
              </article>
            )
          })}
        </section>
      ) : (
        <section className="mt-8 rounded-xl border border-border-default bg-surface-card p-8 text-center">
          <h2 className="font-display text-display-h2 text-text-primary">
            No bookings found
          </h2>
          <p className="mt-3 text-text-secondary">
            Try another filter or check back when guests reserve this venue.
          </p>
        </section>
      )}

      <aside className="mt-10 flex flex-col justify-between gap-5 rounded-xl bg-sand px-6 py-7 sm:mt-16 sm:flex-row sm:items-center">
        <p className="text-text-primary">
          Availability updates automatically when guests make a booking.
        </p>
        <Link className="w-full sm:w-auto" to={`/venues/${venue.id}`}>
          <Button className="w-full shrink-0" variant="outline">
            Open calendar
          </Button>
        </Link>
      </aside>
    </div>
  )
}

export default VenueBookings
