import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { useAuth } from '../context/authContext'

const venuePreviews = [
  {
    bookings: '4 bookings this month',
    city: 'Lofoten',
    guests: 2,
    id: 'cabin-preview',
    name: 'Modern Cabin by the Fjord',
    price: '$120 / night',
  },
  {
    bookings: '3 bookings this month',
    city: 'Oslo',
    guests: 2,
    id: 'studio-preview',
    name: 'Sunlit Studio in Grünerløkka',
    price: '$95 / night',
  },
]

function MyVenues() {
  const { isAuthenticated, profile } = useAuth()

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

  return (
    <div className="py-10 sm:py-14">
      <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
        <div>
          <h1 className="font-display text-display-h1 text-text-primary">
            My venues
          </h1>
          <p className="mt-3 text-lg text-text-secondary">
            Manage your listings, availability and guest experience.
          </p>
        </div>
        <Link to="/manager/venues/new">
          <Button className="min-w-52" variant="outline">
            Create venue
          </Button>
        </Link>
      </section>

      <section className="mt-8 grid overflow-hidden rounded-xl border border-border-default bg-surface-card sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['2', 'Active venues'],
          ['7', 'Upcoming bookings'],
          ['$1,840', 'Projected revenue'],
          ['4.8', 'Average rating'],
        ].map(([value, label]) => (
          <div
            className="border-b border-border-default px-6 py-6 last:border-b-0 sm:nth-[2n]:border-l lg:border-r lg:border-b-0 lg:last:border-r-0"
            key={label}
          >
            <p className="font-display text-display-h2 text-action-primary">
              {value}
            </p>
            <p className="mt-2 text-sm text-text-secondary">{label}</p>
          </div>
        ))}
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        {venuePreviews.map((venue, index) => (
          <article key={venue.id}>
            <div className="overflow-hidden rounded-xl border border-border-default bg-surface-card">
              <div
                className={`h-44 ${index === 0 ? 'bg-sage' : 'bg-[#82998b]'}`}
              />
              <p className="bg-action-primary px-5 py-2 text-xs font-medium tracking-wide text-white uppercase">
                {venue.city} · Norway
              </p>
              <div className="p-5">
                <h2 className="text-heading-h4 font-semibold text-text-primary">
                  {venue.name}
                </h2>
                <p className="mt-4 text-sm text-text-secondary">
                  ★ 4.8&nbsp; · &nbsp;{venue.guests} guests&nbsp; · &nbsp;Free
                  cancellation
                </p>
                <p className="mt-8 font-semibold text-action-primary">
                  {venue.price}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 px-1">
              <p className="text-sm text-text-secondary">
                Published&nbsp; · &nbsp;{venue.bookings}
              </p>
              <Link to={`/manager/venues/${venue.id}/edit`}>
                <Button variant="outline">Edit venue</Button>
              </Link>
            </div>
          </article>
        ))}
      </section>

      <aside className="mt-16 flex flex-col justify-between gap-5 rounded-xl bg-sand px-6 py-7 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">
            Listing tip
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Venues with 5+ photos and a clear availability calendar get more
            saves.
          </p>
        </div>
        <Button className="shrink-0" variant="outline">
          Improve listing
        </Button>
      </aside>
    </div>
  )
}

export default MyVenues
