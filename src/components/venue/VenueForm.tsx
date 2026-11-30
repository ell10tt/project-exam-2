import { useState, type FormEvent } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import type { Venue, VenueInput } from '../../types'
import {
  emptyVenueForm,
  formToVenueInput,
  validateVenueForm,
  venueToFormValues,
  venueToImages,
  type VenueFormErrors,
  type VenueFormValues,
  type VenueImageFields,
} from '../../utils/venueForm'

type VenueFormProps = {
  initialVenue?: Venue
  onSuccess: (venue: Venue) => void
  onSubmit: (input: VenueInput) => Promise<Venue>
  requireImage?: boolean
  submitLabel: string
}

function VenueForm({
  initialVenue,
  onSuccess,
  onSubmit,
  requireImage = true,
  submitLabel,
}: VenueFormProps) {
  const [form, setForm] = useState<VenueFormValues>(() =>
    initialVenue ? venueToFormValues(initialVenue) : emptyVenueForm,
  )
  const [images, setImages] = useState<VenueImageFields[]>(() =>
    initialVenue ? venueToImages(initialVenue) : [{ alt: '', url: '' }],
  )
  const [errors, setErrors] = useState<VenueFormErrors>({})
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField<Key extends Exclude<keyof VenueFormValues, 'amenities'>>(
    key: Key,
    value: VenueFormValues[Key],
  ) {
    setForm((currentForm) => ({ ...currentForm, [key]: value }))
    setErrors((currentErrors) => ({ ...currentErrors, [key]: '' }))
  }

  function updateAmenity(
    key: keyof VenueFormValues['amenities'],
    value: boolean,
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      amenities: { ...currentForm.amenities, [key]: value },
    }))
  }

  function updateImage(
    index: number,
    key: keyof VenueImageFields,
    value: string,
  ) {
    setImages((currentImages) =>
      currentImages.map((image, imageIndex) =>
        imageIndex === index ? { ...image, [key]: value } : image,
      ),
    )
    setErrors((currentErrors) => ({
      ...currentErrors,
      [`image-${index}-${key}`]: '',
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateVenueForm(form, images, requireImage)
    setErrors(nextErrors)
    setApiError('')

    if (Object.keys(nextErrors).length) return

    setIsSubmitting(true)

    try {
      const venue = await onSubmit(formToVenueInput(form, images))
      onSuccess(venue)
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'We could not save this venue. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className="mt-12 grid gap-8 xl:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.95fr)]"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="space-y-8">
        <section className="rounded-xl border border-border-default bg-surface-card p-6 sm:p-9">
          <h2 className="font-display text-display-h3 text-text-primary">
            Venue basics
          </h2>
          <div className="mt-7 space-y-6">
            <Input
              error={errors.name}
              label="Venue name"
              name="name"
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="e.g. Modern Cabin by the Fjord"
              value={form.name}
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <Input
                error={errors.price}
                label="Price per night"
                min="0"
                name="price"
                onChange={(event) => updateField('price', event.target.value)}
                placeholder="$ 0"
                type="number"
                value={form.price}
              />
              <Input
                error={errors.maxGuests}
                label="Max guests"
                min="1"
                name="maxGuests"
                onChange={(event) =>
                  updateField('maxGuests', event.target.value)
                }
                placeholder="2"
                type="number"
                value={form.maxGuests}
              />
            </div>
            <label className="block text-sm font-medium text-text-primary">
              Description
              <textarea
                aria-invalid={errors.description ? true : undefined}
                className={`mt-1 min-h-32 w-full resize-y rounded-md border bg-surface-card px-3 py-3 text-sm outline-none placeholder:text-text-secondary focus:ring-2 ${errors.description ? 'border-feedback-error focus:border-feedback-error focus:ring-feedback-error/20' : 'border-border-default focus:border-action-secondary focus:ring-action-secondary/20'}`}
                name="description"
                onChange={(event) =>
                  updateField('description', event.target.value)
                }
                placeholder="Tell guests what makes this place special..."
                value={form.description}
              />
              {errors.description ? (
                <span className="mt-1 block text-xs text-feedback-error">
                  {errors.description}
                </span>
              ) : null}
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-border-default bg-surface-card p-6 sm:p-9">
          <h2 className="font-display text-display-h3 text-text-primary">
            Location
          </h2>
          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <Input
              label="Address"
              name="address"
              onChange={(event) => updateField('address', event.target.value)}
              placeholder="Street and number"
              value={form.address}
            />
            <Input
              error={errors.city}
              label="City"
              name="city"
              onChange={(event) => updateField('city', event.target.value)}
              placeholder="Lofoten"
              value={form.city}
            />
            <Input
              label="Postcode"
              name="zip"
              onChange={(event) => updateField('zip', event.target.value)}
              placeholder="8312"
              value={form.zip}
            />
            <Input
              error={errors.country}
              label="Country"
              name="country"
              onChange={(event) => updateField('country', event.target.value)}
              placeholder="Norway"
              value={form.country}
            />
            <Input
              label="Continent"
              name="continent"
              onChange={(event) => updateField('continent', event.target.value)}
              placeholder="Europe"
              value={form.continent}
            />
            <div className="hidden sm:block" />
            <Input
              error={errors.latitude}
              label="Latitude"
              name="latitude"
              onChange={(event) => updateField('latitude', event.target.value)}
              placeholder="68.2081"
              type="number"
              value={form.latitude}
            />
            <Input
              error={errors.longitude}
              label="Longitude"
              name="longitude"
              onChange={(event) => updateField('longitude', event.target.value)}
              placeholder="13.6174"
              type="number"
              value={form.longitude}
            />
          </div>
        </section>

        <section className="rounded-xl border border-border-default bg-surface-card p-6 sm:p-9">
          <h2 className="font-display text-display-h3 text-text-primary">
            Amenities
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Select what guests can expect at your venue.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              ['wifi', 'Wifi'],
              ['parking', 'Parking'],
              ['breakfast', 'Breakfast'],
              ['pets', 'Pets allowed'],
            ].map(([key, label]) => (
              <label
                className="flex items-center gap-3 rounded-md border border-border-default px-4 py-3 text-sm text-text-primary"
                key={key}
              >
                <input
                  checked={
                    form.amenities[key as keyof VenueFormValues['amenities']]
                  }
                  className="size-4 accent-action-primary"
                  onChange={(event) =>
                    updateAmenity(
                      key as keyof VenueFormValues['amenities'],
                      event.target.checked,
                    )
                  }
                  type="checkbox"
                />
                {label}
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-xl border border-border-default bg-surface-card p-6 sm:p-9 xl:sticky xl:top-6">
        <h2 className="font-display text-display-h3 text-text-primary">
          Photos
        </h2>
        <p className="mt-3 text-text-secondary">
          Use direct public URLs so guests can see your venue.
        </p>
        {errors.images ? (
          <p className="mt-3 text-sm text-feedback-error">{errors.images}</p>
        ) : null}
        <div className="mt-7 space-y-5">
          {images.map((image, index) => (
            <div
              className="border-b border-border-default pb-5 last:border-b-0 last:pb-0"
              key={`${image.url}-${index}`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-text-primary">
                  Photo {index + 1}
                </p>
                <button
                  className="text-sm font-medium text-action-primary hover:underline"
                  onClick={() =>
                    setImages((currentImages) =>
                      currentImages.filter(
                        (_, imageIndex) => imageIndex !== index,
                      ),
                    )
                  }
                  type="button"
                >
                  Remove
                </button>
              </div>
              <div className="mt-4 space-y-4">
                <Input
                  error={errors[`image-${index}-url`]}
                  label="Image URL"
                  name={`image-${index}-url`}
                  onChange={(event) =>
                    updateImage(index, 'url', event.target.value)
                  }
                  placeholder="https://example.com/venue.jpg"
                  type="url"
                  value={image.url}
                />
                <Input
                  error={errors[`image-${index}-alt`]}
                  label="Image description"
                  name={`image-${index}-alt`}
                  onChange={(event) =>
                    updateImage(index, 'alt', event.target.value)
                  }
                  placeholder="A view of the venue"
                  value={image.alt}
                />
              </div>
            </div>
          ))}
        </div>
        <button
          className="mt-6 text-sm font-semibold text-action-primary hover:underline"
          onClick={() =>
            setImages((currentImages) => [
              ...currentImages,
              { alt: '', url: '' },
            ])
          }
          type="button"
        >
          + Add another photo
        </button>
        {apiError ? (
          <p
            className="mt-6 rounded-md bg-[#fff1f1] px-4 py-3 text-sm text-feedback-error"
            role="alert"
          >
            {apiError}
          </p>
        ) : null}
        <Button className="mt-12 w-full" loading={isSubmitting} type="submit">
          {submitLabel}
        </Button>
      </aside>
    </form>
  )
}

export default VenueForm
export type { VenueFormProps }
