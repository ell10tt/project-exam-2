import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import Loader from '../components/ui/Loader'
import { useAuth } from '../context/authContext'
import { profileService } from '../services/profileService'
import type { Booking } from '../types'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getNights(booking: Booking) {
  const start = new Date(booking.dateFrom).getTime()
  const end = new Date(booking.dateTo).getTime()

  return Math.max(1, Math.round((end - start) / 86_400_000))
}

function BookingCard({ booking }: { booking: Booking }) {
  const venue = booking.venue
  const image = venue?.media?.[0]
  const location = [venue?.location?.city, venue?.location?.country]
    .filter(Boolean)
    .join(', ')
  const nights = getNights(booking)
  const total = venue ? venue.price * nights : null

  const content = (
    <article className="grid overflow-hidden rounded-xl border border-border-default bg-surface-card transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:grid-cols-[180px_minmax(0,1.35fr)_minmax(220px,1fr)]">
      {image?.url ? (
        <img
          alt={image.alt || venue?.name || ''}
          className="h-44 w-full object-cover sm:h-full"
          src={image.url}
        />
      ) : (
        <div className="h-44 bg-sage sm:h-full" />
      )}
      <div className="flex min-h-48 flex-col p-5 sm:p-6">
        <h2 className="font-display text-display-h3 text-text-primary">
          {venue?.name || 'Venue details unavailable'}
        </h2>
        <p className="mt-2 text-sm text-text-secondary">
          {location || 'Location unavailable'}
        </p>
        <span className="mt-auto w-fit rounded-full bg-action-primary px-3 py-1.5 text-xs font-medium tracking-wide text-white uppercase">
          Confirmed
        </span>
      </div>
      <div className="flex min-h-48 flex-col border-t border-border-default p-5 sm:border-t-0 sm:border-l sm:p-6">
        <p className="text-xl font-semibold text-text-primary">
          {formatDate(booking.dateFrom)} — {formatDate(booking.dateTo)}
        </p>
        <p className="mt-4 text-sm text-text-secondary">
          {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'} ·{' '}
          {nights} {nights === 1 ? 'night' : 'nights'}
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          {total ? (
            <p className="font-semibold text-action-primary">${total} total</p>
          ) : (
            <span />
          )}
          {venue ? (
            <span className="rounded-md border border-action-primary px-4 py-2 text-sm font-semibold text-action-primary">
              View details
            </span>
          ) : null}
        </div>
      </div>
    </article>
  )

  return venue ? <Link to={`/venues/${venue.id}`}>{content}</Link> : content
}

function MyBookings() {
  const { isAuthenticated, profile } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  useEffect(() => {
    let isCurrent = true

    async function loadBookings() {
      if (!profile) return

      try {
        const data = await profileService.getProfileBookings(profile.name, {
          _venue: true,
        })

        if (isCurrent) setBookings(data)
      } catch {
        if (isCurrent)
          setError('We could not load your bookings. Please try again.')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void loadBookings()

    return () => {
      isCurrent = false
    }
  }, [profile, reloadKey])

  if (!isAuthenticated || !profile) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Your stays
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          Sign in to view your bookings.
        </h1>
        <p className="mt-4 text-text-secondary">
          Your upcoming and past accommodation stays will appear here.
        </p>
        <Link className="mt-7" to="/login">
          <Button>Log in</Button>
        </Link>
      </section>
    )
  }

  const todayTime = new Date(`${today}T00:00:00`).getTime()
  const upcomingBookings = bookings
    .filter((booking) => new Date(booking.dateTo).getTime() >= todayTime)
    .sort(
      (first, second) =>
        new Date(first.dateFrom).getTime() -
        new Date(second.dateFrom).getTime(),
    )
  const pastBookings = bookings
    .filter((booking) => new Date(booking.dateTo).getTime() < todayTime)
    .sort(
      (first, second) =>
        new Date(second.dateFrom).getTime() -
        new Date(first.dateFrom).getTime(),
    )

  function retryLoading() {
    setError('')
    setIsLoading(true)
    setReloadKey((currentKey) => currentKey + 1)
  }

  return (
    <div className="py-10 sm:py-14">
      <section>
        <h1 className="font-display text-display-h1 text-text-primary">
          My bookings
        </h1>
        <p className="mt-3 max-w-xl text-lg leading-7 text-text-secondary">
          Everything coming up, in one calm place.
        </p>
        <div className="mt-8 flex gap-4 text-xs font-medium tracking-wide uppercase">
          <span className="rounded-full bg-action-primary px-3 py-1.5 text-white">
            Upcoming · {upcomingBookings.length}
          </span>
          <span className="px-1 py-1.5 text-action-primary">
            Past · {pastBookings.length}
          </span>
        </div>
      </section>

      {isLoading ? (
        <div className="flex min-h-72 items-center justify-center text-action-primary">
          <Loader label="Loading bookings" size="lg" />
        </div>
      ) : null}

      {error ? (
        <div className="mt-8 rounded-xl border border-feedback-error/30 bg-surface-card p-6 text-center">
          <p className="text-sm text-feedback-error">{error}</p>
          <Button className="mt-4" onClick={retryLoading}>
            Try again
          </Button>
        </div>
      ) : null}

      {!isLoading && !error ? (
        <div className="space-y-14 pt-10">
          <section>
            {upcomingBookings.length ? (
              <div className="grid gap-6">
                {upcomingBookings.map((booking) => (
                  <BookingCard booking={booking} key={booking.id} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border-default bg-surface-card p-7">
                <p className="text-text-secondary">No upcoming stays yet.</p>
                <Link
                  className="mt-4 inline-block font-semibold text-action-primary hover:underline"
                  to="/"
                >
                  Explore stays →
                </Link>
              </div>
            )}
          </section>

          {pastBookings.length ? (
            <section className="border-t border-border-default pt-10">
              <h2 className="font-display text-display-h2 text-text-primary">
                Past stays
              </h2>
              <div className="mt-6 grid gap-6">
                {pastBookings.map((booking) => (
                  <BookingCard booking={booking} key={booking.id} />
                ))}
              </div>
            </section>
          ) : null}

          <aside className="flex flex-col justify-between gap-5 rounded-xl bg-sand px-6 py-7 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-text-primary">
                Need to change a plan?
              </h2>
              <p className="mt-2 text-sm text-text-secondary">
                Contact the venue manager from the booking details page.
              </p>
            </div>
            <Button className="w-full shrink-0 sm:w-auto" variant="outline">
              Get help
            </Button>
          </aside>
        </div>
      ) : null}
    </div>
  )
}

export default MyBookings
