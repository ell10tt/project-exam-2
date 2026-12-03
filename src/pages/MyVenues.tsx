import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import Loader from '../components/ui/Loader'
import Modal from '../components/ui/Modal'
import { useAuth } from '../context/authContext'
import { profileService } from '../services/profileService'
import { venueService } from '../services/venueService'
import type { Venue } from '../types'

function MyVenues() {
  const { isAuthenticated, profile } = useAuth()
  const [venues, setVenues] = useState<Venue[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [venueToDelete, setVenueToDelete] = useState<Venue | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let isCurrent = true

    async function loadVenues() {
      if (!profile?.venueManager) return

      try {
        const data = await profileService.getProfileVenues(profile.name)

        if (isCurrent) {
          setVenues(data)
          setError('')
        }
      } catch {
        if (isCurrent) {
          setError('We could not load your venues. Please try again.')
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void loadVenues()

    return () => {
      isCurrent = false
    }
  }, [profile, reloadKey])

  function retryLoading() {
    setError('')
    setIsLoading(true)
    setReloadKey((currentKey) => currentKey + 1)
  }

  function openDeleteDialog(venue: Venue) {
    setVenueToDelete(venue)
    setDeleteError('')
  }

  function closeDeleteDialog() {
    if (isDeleting) return

    setVenueToDelete(null)
    setDeleteError('')
  }

  async function deleteVenue() {
    if (!venueToDelete) return

    setIsDeleting(true)
    setDeleteError('')

    try {
      await venueService.deleteVenue(venueToDelete.id)
      setSuccess(`${venueToDelete.name} has been deleted.`)
      setVenueToDelete(null)
      setIsLoading(true)
      setReloadKey((currentKey) => currentKey + 1)
    } catch (deleteRequestError) {
      setDeleteError(
        deleteRequestError instanceof Error
          ? deleteRequestError.message
          : 'We could not delete this venue. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  if (!isAuthenticated || !profile) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue manager
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          Sign in to manage venues.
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
        <p className="mt-4 text-text-secondary">
          You can enable the venue manager role from your profile.
        </p>
        <Link className="mt-7" to="/profile">
          <Button>Open profile</Button>
        </Link>
      </section>
    )
  }

  const bookingCount = venues.reduce(
    (total, venue) => total + (venue._count?.bookings || 0),
    0,
  )
  const capacity = venues.reduce((total, venue) => total + venue.maxGuests, 0)
  const averageRating = venues.length
    ? (
        venues.reduce((total, venue) => total + venue.rating, 0) / venues.length
      ).toFixed(1)
    : '—'

  return (
    <div className="py-10 sm:py-14">
      <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
        <div>
          <h1 className="font-display text-display-h1 text-text-primary">
            My venues
          </h1>
          <p className="mt-3 text-lg text-text-secondary">
            Manage your listings and keep guest details up to date.
          </p>
        </div>
        <Link className="w-full sm:w-auto" to="/manager/venues/new">
          <Button className="w-full min-w-52" variant="outline">
            Create venue
          </Button>
        </Link>
      </section>

      {success ? (
        <p
          className="mt-8 rounded-lg bg-[#edf4ef] px-5 py-4 text-sm font-medium text-action-primary"
          role="status"
        >
          {success}
        </p>
      ) : null}

      {!isLoading && !error ? (
        <section className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl border border-border-default bg-surface-card lg:grid-cols-4">
          {[
            [venues.length, 'Active venues'],
            [capacity, 'Guest capacity'],
            [bookingCount, 'Booking records'],
            [averageRating, 'Average rating'],
          ].map(([value, label]) => (
            <div
              className="border-b border-border-default px-5 py-6 last:border-b-0 nth-[2n]:border-l lg:border-r lg:border-b-0 lg:last:border-r-0"
              key={label}
            >
              <p className="font-display text-display-h2 text-action-primary">
                {value}
              </p>
              <p className="mt-2 text-sm text-text-secondary">{label}</p>
            </div>
          ))}
        </section>
      ) : null}

      {isLoading ? (
        <div className="flex min-h-80 items-center justify-center text-action-primary">
          <Loader label="Loading your venues" size="lg" />
        </div>
      ) : null}

      {error ? (
        <section className="mt-8 rounded-xl border border-feedback-error/30 bg-surface-card p-7 text-center">
          <p className="text-sm text-feedback-error">{error}</p>
          <Button className="mt-4" onClick={retryLoading}>
            Try again
          </Button>
        </section>
      ) : null}

      {!isLoading && !error && venues.length ? (
        <section className="mt-12 grid gap-8 lg:grid-cols-2">
          {venues.map((venue) => {
            const image = venue.media[0]
            const location = [venue.location.city, venue.location.country]
              .filter(Boolean)
              .join(', ')

            return (
              <article key={venue.id}>
                <div className="overflow-hidden rounded-xl border border-border-default bg-surface-card">
                  {image?.url ? (
                    <img
                      alt={image.alt || venue.name}
                      className="h-44 w-full object-cover"
                      src={image.url}
                    />
                  ) : (
                    <div className="h-44 bg-sage" />
                  )}
                  <p className="bg-action-primary px-5 py-2 text-xs font-medium tracking-wide text-white uppercase">
                    {location || 'Location unavailable'}
                  </p>
                  <div className="p-5">
                    <h2 className="text-heading-h4 font-semibold text-text-primary">
                      {venue.name}
                    </h2>
                    <p className="mt-4 text-sm text-text-secondary">
                      ★ {venue.rating.toFixed(1)}&nbsp; · &nbsp;
                      {venue.maxGuests}{' '}
                      {venue.maxGuests === 1 ? 'guest' : 'guests'}
                    </p>
                    <div className="mt-8 flex items-center justify-between gap-4">
                      <p className="font-semibold text-action-primary">
                        ${venue.price} / night
                      </p>
                      <Link to={`/venues/${venue.id}`}>
                        <Button variant="outline">View</Button>
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="mt-4 px-1">
                  <p className="text-sm text-text-secondary">
                    {venue._count?.bookings || 0} booking records
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Link to={`/manager/venues/${venue.id}/edit`}>
                      <Button className="w-full" variant="outline">
                        Edit venue
                      </Button>
                    </Link>
                    <Button
                      className="w-full border-feedback-error text-feedback-error hover:bg-[#fff1f1] active:bg-[#ffe2e2]"
                      onClick={() => openDeleteDialog(venue)}
                      variant="outline"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      ) : null}

      {!isLoading && !error && !venues.length ? (
        <section className="mt-10 rounded-xl border border-border-default bg-surface-card p-8 text-center">
          <h2 className="font-display text-display-h2 text-text-primary">
            No venues yet
          </h2>
          <p className="mt-3 text-text-secondary">
            Create your first listing to start welcoming guests.
          </p>
          <Link className="mt-6 inline-block" to="/manager/venues/new">
            <Button>Create your first venue</Button>
          </Link>
        </section>
      ) : null}

      <Modal
        isOpen={Boolean(venueToDelete)}
        onClose={closeDeleteDialog}
        title="Delete venue?"
      >
        <p className="text-sm leading-6 text-text-secondary">
          Delete{' '}
          <span className="font-semibold text-text-primary">
            {venueToDelete?.name}
          </span>{' '}
          permanently? This cannot be undone.
        </p>
        {deleteError ? (
          <p
            className="mt-4 rounded-md bg-[#fff1f1] px-4 py-3 text-sm text-feedback-error"
            role="alert"
          >
            {deleteError}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            disabled={isDeleting}
            onClick={closeDeleteDialog}
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            className="border-feedback-error bg-feedback-error text-white hover:bg-[#d93636] active:bg-[#c72626]"
            loading={isDeleting}
            onClick={() => void deleteVenue()}
          >
            Delete venue
          </Button>
        </div>
      </Modal>
    </div>
  )
}

export default MyVenues
