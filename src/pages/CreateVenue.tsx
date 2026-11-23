import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

function CreateVenue() {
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
          Complete the essentials now — you can keep refining after you publish.
        </p>
      </section>

      <div className="mt-12 grid gap-8 xl:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.95fr)]">
        <section className="rounded-xl border border-border-default bg-surface-card p-6 sm:p-9">
          <h2 className="font-display text-display-h3 text-text-primary">
            Venue basics
          </h2>
          <div className="mt-7 space-y-6">
            <Input
              label="Venue name"
              placeholder="e.g. Modern Cabin by the Fjord"
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <Input label="Location" placeholder="City, country" />
              <Input label="Price per night" placeholder="$ 0" type="number" />
              <Input label="Max guests" placeholder="2" type="number" />
              <Input label="Category" placeholder="Select a category" />
            </div>
            <label className="block text-sm font-medium text-text-primary">
              Description
              <textarea
                className="mt-1 min-h-28 w-full resize-y rounded-md border border-border-default bg-surface-card px-3 py-3 text-sm outline-none placeholder:text-text-secondary focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20"
                placeholder="Tell guests what makes this place special..."
              />
            </label>
          </div>
        </section>

        <aside className="rounded-xl border border-border-default bg-surface-card p-6 sm:p-9">
          <h2 className="font-display text-display-h3 text-text-primary">
            Photos
          </h2>
          <p className="mt-3 text-text-secondary">
            Add at least 3 landscape images to help guests understand the space.
          </p>
          <div className="mt-7 flex min-h-60 flex-col items-center justify-center rounded-xl border border-border-default bg-surface-background px-5 text-center">
            <span className="text-5xl font-light text-sage">+</span>
            <p className="mt-5 font-semibold text-action-primary">
              Drop images here or browse
            </p>
            <p className="mt-2 text-sm text-text-secondary">
              JPG or PNG · landscape works best
            </p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3" aria-hidden="true">
            <div className="aspect-square rounded-lg bg-sage" />
            <div className="aspect-square rounded-lg bg-sand" />
            <div className="aspect-square rounded-lg bg-action-primary" />
          </div>
          <div className="mt-12 grid gap-3 sm:grid-cols-2">
            <Button variant="outline">Save draft</Button>
            <Button>Publish venue</Button>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default CreateVenue
