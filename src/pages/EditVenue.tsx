import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import VenueForm from '../components/venue/VenueForm'
import Button from '../components/ui/Button'
import Loader from '../components/ui/Loader'
import { useAuth } from '../context/authContext'
import { venueService } from '../services/venueService'
import type { Venue, VenueInput } from '../types'

function EditVenue() {
  const { id } = useParams()
  const { isAuthenticated, profile } = useAuth()
  const [venue, setVenue] = useState<Venue | null>(null)
  const [loadError, setLoadError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isCurrent = true

    async function loadVenue() {
      if (!id || !profile?.venueManager) return

      try {
        const data = await venueService.getVenue(id, { _owner: true })

        if (!isCurrent) return

        if (data.owner?.name !== profile.name) {
          setLoadError('You can only edit venues that belong to your account.')
          return
        }

        setVenue(data)
      } catch {
        if (isCurrent)
          setLoadError('We could not load this venue. Please try again.')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void loadVenue()

    return () => {
      isCurrent = false
    }
  }, [id, profile])

  async function updateVenue(input: VenueInput) {
    if (!venue) throw new Error('Venue details are unavailable.')

    return venueService.updateVenue(venue.id, input)
  }

  function handleSuccess(updatedVenue: Venue) {
    setVenue(updatedVenue)
    setSuccess('Changes saved. The venue information is up to date.')
  }

  if (!isAuthenticated || !profile) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue manager
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          Sign in to edit a venue.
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
        <Loader label="Loading venue" size="lg" />
      </div>
    )
  }

  if (loadError || !venue) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue unavailable
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          {loadError || 'We could not find this venue.'}
        </h1>
        <Link className="mt-7" to="/manager/venues">
          <Button>Back to my venues</Button>
        </Link>
      </section>
    )
  }

  return (
    <div className="py-10 sm:py-14">
      <section>
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue manager
        </p>
        <h1 className="mt-3 font-display text-display-h1 text-text-primary">
          Edit venue
        </h1>
        <p className="mt-3 text-lg text-text-secondary">
          Update the details guests see before they make a booking.
        </p>
      </section>

      {success ? (
        <p
          className="mt-8 rounded-lg bg-[#edf4ef] px-5 py-4 text-sm font-medium text-action-primary"
          role="status"
        >
          {success}
        </p>
      ) : null}

      <VenueForm
        initialVenue={venue}
        key={`${venue.id}-${venue.updated}`}
        onSubmit={updateVenue}
        onSuccess={handleSuccess}
        requireImage={false}
        submitLabel="Save changes"
      />
    </div>
  )
}

export default EditVenue
