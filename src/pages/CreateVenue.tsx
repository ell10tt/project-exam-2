import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VenueForm from '../components/venue/VenueForm'
import Button from '../components/ui/Button'
import { useAuth } from '../context/authContext'
import { venueService } from '../services/venueService'
import type { Venue, VenueInput } from '../types'

function CreateVenue() {
  const navigate = useNavigate()
  const { isAuthenticated, profile } = useAuth()
  const [createdVenue, setCreatedVenue] = useState<Venue | null>(null)

  useEffect(() => {
    if (!createdVenue) return

    const redirectTimer = window.setTimeout(() => {
      navigate(`/venues/${createdVenue.id}`)
    }, 1400)

    return () => window.clearTimeout(redirectTimer)
  }, [createdVenue, navigate])

  async function createVenue(input: VenueInput) {
    return venueService.createVenue(input)
  }

  if (!isAuthenticated || !profile) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Venue manager
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          Sign in to create a venue.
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
          Your Profile page lets you enable the venue manager role.
        </p>
        <Link className="mt-7" to="/profile">
          <Button>Open profile</Button>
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
          Create a venue
        </h1>
        <p className="mt-3 text-lg text-text-secondary">
          Add the details guests need before publishing your listing.
        </p>
      </section>

      {createdVenue ? (
        <p
          className="mt-8 rounded-lg bg-[#edf4ef] px-5 py-4 text-sm font-medium text-action-primary"
          role="status"
        >
          {createdVenue.name} has been published. Opening the listing now.
        </p>
      ) : null}

      <VenueForm
        onSubmit={createVenue}
        onSuccess={setCreatedVenue}
        submitLabel="Publish venue"
      />
    </div>
  )
}

export default CreateVenue
