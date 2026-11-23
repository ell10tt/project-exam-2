import Button from '../components/ui/Button'

const bookingPreviews = [
  {
    dates: '14–17 Sep 2026',
    guests: '2 guests',
    name: 'Mia Hansen',
    status: 'Confirmed',
    total: '$360',
  },
  {
    dates: '23–25 Sep 2026',
    guests: '1 guest',
    name: 'Jonas Berg',
    status: 'Confirmed',
    total: '$240',
  },
  {
    dates: '02–05 Oct 2026',
    guests: '2 guests',
    name: 'Ella Nguyen',
    status: 'Pending',
    total: '$360',
  },
]

function VenueBookings() {
  return (
    <div className="py-10 sm:py-14">
      <section>
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Modern Cabin by the Fjord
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
          <span className="rounded-full bg-action-primary px-4 py-1.5 text-xs font-medium tracking-wide text-white uppercase">
            Upcoming
          </span>
          <span className="rounded-full bg-surface-background px-4 py-1.5 text-xs font-medium tracking-wide text-action-primary uppercase">
            All statuses
          </span>
        </div>
        <input
          className="h-[46px] w-full rounded-md border border-border-default bg-surface-card px-3 text-sm text-text-primary outline-none placeholder:text-text-secondary focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20 lg:ml-auto lg:max-w-md"
          placeholder="Search guest or booking"
          type="search"
        />
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-border-default bg-surface-card">
        <div className="hidden grid-cols-[1.35fr_1.1fr_.65fr_.65fr_.9fr_auto] gap-5 border-b border-border-default px-6 py-5 text-sm font-medium text-text-secondary lg:grid">
          <span>Guest</span>
          <span>Stay dates</span>
          <span>Guests</span>
          <span>Total</span>
          <span>Status</span>
          <span className="sr-only">Action</span>
        </div>
        {bookingPreviews.map((booking) => (
          <article
            className="grid gap-5 border-b border-border-default px-6 py-6 last:border-b-0 lg:grid-cols-[1.35fr_1.1fr_.65fr_.65fr_.9fr_auto] lg:items-center"
            key={booking.name}
          >
            <div>
              <h2 className="text-xl font-semibold text-text-primary">
                {booking.name}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                guest@example.com
              </p>
            </div>
            <p className="text-sm font-medium text-text-primary">
              {booking.dates}
            </p>
            <p className="text-sm text-text-secondary">{booking.guests}</p>
            <p className="font-semibold text-action-primary">{booking.total}</p>
            <span
              className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium tracking-wide uppercase ${booking.status === 'Confirmed' ? 'bg-action-primary text-white' : 'bg-surface-background text-action-primary'}`}
            >
              {booking.status}
            </span>
            <Button variant="outline">View</Button>
          </article>
        ))}
      </section>

      <aside className="mt-16 flex flex-col justify-between gap-5 rounded-xl bg-sand px-6 py-7 sm:flex-row sm:items-center">
        <p className="text-text-primary">
          Availability is updated automatically when a booking is confirmed.
        </p>
        <Button className="shrink-0" variant="outline">
          Open calendar
        </Button>
      </aside>
    </div>
  )
}

export default VenueBookings
