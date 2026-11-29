import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Loader from '../components/ui/Loader'
import { useAuth } from '../context/authContext'
import { venueService } from '../services/venueService'
import type { Media, Venue } from '../types'

type ImageFields = {
  alt: string
  url: string
}

type VenueForm = {
  address: string
  amenities: {
    breakfast: boolean
    parking: boolean
    pets: boolean
    wifi: boolean
  }
  city: string
  continent: string
  country: string
  description: string
  latitude: string
  longitude: string
  maxGuests: string
  name: string
  price: string
  zip: string
}

type FormErrors = Record<string, string>

function getFormValues(venue: Venue): VenueForm {
  return {
    address: venue.location.address || '',
    amenities: {
      breakfast: venue.meta.breakfast,
      parking: venue.meta.parking,
      pets: venue.meta.pets,
      wifi: venue.meta.wifi,
    },
    city: venue.location.city || '',
    continent: venue.location.continent || '',
    country: venue.location.country || '',
    description: venue.description,
    latitude: venue.location.lat ? String(venue.location.lat) : '',
    longitude: venue.location.lng ? String(venue.location.lng) : '',
    maxGuests: String(venue.maxGuests),
    name: venue.name,
    price: String(venue.price),
    zip: venue.location.zip || '',
  }
}

function isValidImageUrl(value: string) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol)
  } catch {
    return false
  }
}

function EditVenue() {
  const { id } = useParams()
  const { isAuthenticated, profile } = useAuth()
  const [venue, setVenue] = useState<Venue | null>(null)
  const [form, setForm] = useState<VenueForm | null>(null)
  const [images, setImages] = useState<ImageFields[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [loadError, setLoadError] = useState('')
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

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
        setForm(getFormValues(data))
        setImages(
          data.media.map((image) => ({ alt: image.alt || '', url: image.url })),
        )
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

  function updateField<Key extends Exclude<keyof VenueForm, 'amenities'>>(
    key: Key,
    value: VenueForm[Key],
  ) {
    setForm((currentForm) =>
      currentForm ? { ...currentForm, [key]: value } : currentForm,
    )
    setErrors((currentErrors) => ({ ...currentErrors, [key]: '' }))
  }

  function updateAmenity(key: keyof VenueForm['amenities'], value: boolean) {
    setForm((currentForm) =>
      currentForm
        ? {
            ...currentForm,
            amenities: { ...currentForm.amenities, [key]: value },
          }
        : currentForm,
    )
  }

  function updateImage(index: number, key: keyof ImageFields, value: string) {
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

  function validateForm() {
    if (!form) return { form: 'Venue details are unavailable.' }

    const nextErrors: FormErrors = {}
    const price = Number(form.price)
    const maxGuests = Number(form.maxGuests)
    const latitude = form.latitude.trim() ? Number(form.latitude) : null
    const longitude = form.longitude.trim() ? Number(form.longitude) : null

    if (!form.name.trim()) nextErrors.name = 'Enter a venue name.'
    if (!form.description.trim()) nextErrors.description = 'Add a description.'
    if (!Number.isFinite(price) || price <= 0)
      nextErrors.price = 'Enter a price greater than 0.'
    if (!Number.isInteger(maxGuests) || maxGuests < 1)
      nextErrors.maxGuests = 'Enter at least one guest.'
    if (
      latitude !== null &&
      (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)
    )
      nextErrors.latitude = 'Use a latitude from -90 to 90.'
    if (
      longitude !== null &&
      (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)
    )
      nextErrors.longitude = 'Use a longitude from -180 to 180.'

    images.forEach((image, index) => {
      if (!image.url.trim()) return

      if (!isValidImageUrl(image.url.trim()))
        nextErrors[`image-${index}-url`] =
          'Use a valid http or https image URL.'
      if (!image.alt.trim())
        nextErrors[`image-${index}-alt`] = 'Add a short image description.'
    })

    return nextErrors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateForm()
    setErrors(nextErrors)
    setApiError('')
    setSuccess('')

    if (Object.keys(nextErrors).length || !venue || !form) return

    const venueImages: Media[] = images
      .filter((image) => image.url.trim())
      .map((image) => ({ alt: image.alt.trim(), url: image.url.trim() }))

    setIsSaving(true)

    try {
      const updatedVenue = await venueService.updateVenue(venue.id, {
        description: form.description.trim(),
        location: {
          address: form.address.trim() || null,
          city: form.city.trim() || null,
          continent: form.continent.trim() || null,
          country: form.country.trim() || null,
          lat: form.latitude.trim() ? Number(form.latitude) : undefined,
          lng: form.longitude.trim() ? Number(form.longitude) : undefined,
          zip: form.zip.trim() || null,
        },
        maxGuests: Number(form.maxGuests),
        media: venueImages,
        meta: form.amenities,
        name: form.name.trim(),
        price: Number(form.price),
      })
      setVenue(updatedVenue)
      setForm(getFormValues(updatedVenue))
      setImages(
        updatedVenue.media.map((image) => ({
          alt: image.alt || '',
          url: image.url,
        })),
      )
      setSuccess('Changes saved. The venue information is up to date.')
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'We could not save your changes. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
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

  if (loadError || !venue || !form) {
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
      {apiError ? (
        <p
          className="mt-8 rounded-lg bg-[#fff1f1] px-5 py-4 text-sm text-feedback-error"
          role="alert"
        >
          {apiError}
        </p>
      ) : null}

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
                value={form.name}
              />
              <div className="grid gap-6 sm:grid-cols-2">
                <Input
                  error={errors.price}
                  label="Price per night"
                  min="0"
                  name="price"
                  onChange={(event) => updateField('price', event.target.value)}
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
                  type="number"
                  value={form.maxGuests}
                />
              </div>
              <label className="block text-sm font-medium text-text-primary">
                Description
                <textarea
                  aria-invalid={errors.description ? true : undefined}
                  className={`mt-1 min-h-32 w-full resize-y rounded-md border bg-surface-card px-3 py-3 text-sm outline-none focus:ring-2 ${errors.description ? 'border-feedback-error focus:border-feedback-error focus:ring-feedback-error/20' : 'border-border-default focus:border-action-secondary focus:ring-action-secondary/20'}`}
                  name="description"
                  onChange={(event) =>
                    updateField('description', event.target.value)
                  }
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
                value={form.address}
              />
              <Input
                label="City"
                name="city"
                onChange={(event) => updateField('city', event.target.value)}
                value={form.city}
              />
              <Input
                label="Postcode"
                name="zip"
                onChange={(event) => updateField('zip', event.target.value)}
                value={form.zip}
              />
              <Input
                label="Country"
                name="country"
                onChange={(event) => updateField('country', event.target.value)}
                value={form.country}
              />
              <Input
                label="Continent"
                name="continent"
                onChange={(event) =>
                  updateField('continent', event.target.value)
                }
                value={form.continent}
              />
              <div className="hidden sm:block" />
              <Input
                error={errors.latitude}
                label="Latitude"
                name="latitude"
                onChange={(event) =>
                  updateField('latitude', event.target.value)
                }
                type="number"
                value={form.latitude}
              />
              <Input
                error={errors.longitude}
                label="Longitude"
                name="longitude"
                onChange={(event) =>
                  updateField('longitude', event.target.value)
                }
                type="number"
                value={form.longitude}
              />
            </div>
          </section>

          <section className="rounded-xl border border-border-default bg-surface-card p-6 sm:p-9">
            <h2 className="font-display text-display-h3 text-text-primary">
              Amenities
            </h2>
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
                      form.amenities[key as keyof VenueForm['amenities']]
                    }
                    className="size-4 accent-action-primary"
                    onChange={(event) =>
                      updateAmenity(
                        key as keyof VenueForm['amenities'],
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
          <div className="mt-12 flex justify-end">
            <Button loading={isSaving} type="submit">
              Save changes
            </Button>
          </div>
        </aside>
      </form>
    </div>
  )
}

export default EditVenue
