import { ArrowDown01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Loader from '../components/ui/Loader'
import { venueService } from '../services/venueService'
import type { Venue } from '../types'

const venuesPerPage = 6

function Home() {
  const [venues, setVenues] = useState<Venue[]>([])
  const [search, setSearch] = useState('')
  const [guests, setGuests] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const loadVenuePage = useCallback(
    async (pageToLoad: number, replace = false, searchTerm = '') => {
      if (!replace) {
        setIsLoadingMore(true)
      }

      try {
        const query = {
          _owner: true,
          limit: venuesPerPage,
          page: pageToLoad,
          sort: 'created' as const,
          sortOrder: 'desc' as const,
        }
        const response = searchTerm
          ? await venueService.searchVenuePage(searchTerm, query)
          : await venueService.getVenuePage(query)

        setVenues((currentVenues) =>
          replace ? response.data : [...currentVenues, ...response.data],
        )
        setError('')
        setPage(pageToLoad)
        setHasMore(!response.meta.isLastPage)
      } catch {
        setError('We could not load venues right now. Please try again.')
      } finally {
        setIsLoading(false)
        setIsLoadingMore(false)
      }
    },
    [],
  )

  useEffect(() => {
    let isCurrent = true

    async function loadInitialVenues() {
      try {
        const response = await venueService.getVenuePage({
          _owner: true,
          limit: venuesPerPage,
          page: 1,
          sort: 'created',
          sortOrder: 'desc',
        })

        if (!isCurrent) return

        setVenues(response.data)
        setPage(1)
        setHasMore(!response.meta.isLastPage)
      } catch {
        if (isCurrent) {
          setError('We could not load venues right now. Please try again.')
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void loadInitialVenues()

    return () => {
      isCurrent = false
    }
  }, [])

  const filteredVenues = venues.filter(
    (venue) => !guests || venue.maxGuests >= Number(guests),
  )

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const searchTerm = search.trim()
    setActiveSearch(searchTerm)
    setIsLoading(true)
    void loadVenuePage(1, true, searchTerm)
    document
      .querySelector('#venue-list')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="pb-10">
      <section className="py-16 sm:py-24">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Discover · Stay · Belong
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[1.04] text-text-primary sm:text-7xl">
          Find a stay that feels like a story.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-text-secondary">
          Memorable places to stay, handpicked for weekends away and longer
          escapes.
        </p>

        <form
          className="mt-9 grid gap-4 rounded-xl border border-border-default bg-surface-card p-5 shadow-sm lg:grid-cols-[1.45fr_1fr_1fr_0.9fr_auto] lg:items-end"
          onSubmit={handleSearch}
        >
          <label className="grid gap-2 text-sm font-semibold text-text-primary">
            Destination
            <Input
              aria-label="Destination"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Where are you going?"
              value={search}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-text-primary">
            Check in
            <input
              aria-label="Check in date"
              className="h-[46px] rounded-md border border-border-default bg-surface-card px-3 text-sm font-normal text-text-primary outline-none focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20"
              onChange={(event) => setCheckIn(event.target.value)}
              type="date"
              value={checkIn}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-text-primary">
            Check out
            <input
              aria-label="Check out date"
              className="h-[46px] rounded-md border border-border-default bg-surface-card px-3 text-sm font-normal text-text-primary outline-none focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20"
              min={checkIn || undefined}
              onChange={(event) => setCheckOut(event.target.value)}
              type="date"
              value={checkOut}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-text-primary">
            Guests
            <select
              aria-label="Number of guests"
              className="h-[46px] rounded-md border border-border-default bg-surface-card px-3 text-sm font-normal text-text-primary outline-none focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20"
              onChange={(event) => setGuests(event.target.value)}
              value={guests}
            >
              <option value="">Any guests</option>
              <option value="1">1 guest</option>
              <option value="2">2 guests</option>
              <option value="4">4 guests</option>
              <option value="6">6 guests</option>
            </select>
          </label>
          <Button
            className="w-full lg:w-auto"
            icon={Search01Icon}
            type="submit"
          >
            Search stays
          </Button>
        </form>
      </section>

      <section id="venue-list">
        <div className="flex flex-col gap-4 border-t border-border-default pt-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-display-h2 text-text-primary">
              Featured stays
            </h2>
            <p className="mt-2 text-base text-text-secondary">
              A few places our guests keep coming back to.
            </p>
          </div>
          <p className="text-sm text-text-secondary" role="status">
            {filteredVenues.length}{' '}
            {filteredVenues.length === 1 ? 'stay' : 'stays'} shown
          </p>
        </div>

        {isLoading ? (
          <div className="flex min-h-80 items-center justify-center text-action-primary">
            <Loader label="Loading stays" size="lg" />
          </div>
        ) : null}

        {error ? (
          <div className="mt-8 rounded-xl border border-feedback-error/30 bg-white p-6 text-center">
            <p className="text-sm text-feedback-error">{error}</p>
            <Button
              className="mt-4"
              onClick={() => void loadVenuePage(1, true, activeSearch)}
            >
              Try again
            </Button>
          </div>
        ) : null}

        {!isLoading && !error && filteredVenues.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVenues.map((venue) => (
              <Link
                aria-label={`View ${venue.name}`}
                className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action-secondary"
                key={venue.id}
                to={`/venues/${venue.id}`}
              >
                <Card
                  image={venue.media[0]?.url}
                  imageAlt={venue.media[0]?.alt || venue.name}
                  location={
                    [venue.location.city, venue.location.country]
                      .filter(Boolean)
                      .join(' · ') || 'Location unavailable'
                  }
                  maxGuests={venue.maxGuests}
                  name={venue.name}
                  price={venue.price}
                  rating={venue.rating}
                />
              </Link>
            ))}
          </div>
        ) : null}

        {!isLoading && !error && filteredVenues.length === 0 ? (
          <div className="mt-8 rounded-xl border border-border-default bg-surface-card p-8 text-center">
            <h3 className="font-display text-heading-h4">No stays found</h3>
            <p className="mt-2 text-sm text-text-secondary">
              Try another destination or reduce the number of guests.
            </p>
          </div>
        ) : null}

        {!isLoading && !error && filteredVenues.length > 0 && hasMore ? (
          <div className="mt-10 flex justify-center">
            <Button
              icon={ArrowDown01Icon}
              iconPosition="right"
              loading={isLoadingMore}
              onClick={() => void loadVenuePage(page + 1, false, activeSearch)}
              variant="outline"
            >
              Load more stays
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  )
}

export default Home
