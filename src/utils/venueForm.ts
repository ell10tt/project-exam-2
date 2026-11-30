import type { Media, Venue, VenueInput } from '../types'

export type VenueImageFields = {
  alt: string
  url: string
}

export type VenueFormValues = {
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

export type VenueFormErrors = Record<string, string>

export const emptyVenueForm: VenueFormValues = {
  address: '',
  amenities: {
    breakfast: false,
    parking: false,
    pets: false,
    wifi: false,
  },
  city: '',
  continent: '',
  country: '',
  description: '',
  latitude: '',
  longitude: '',
  maxGuests: '',
  name: '',
  price: '',
  zip: '',
}

export function venueToFormValues(venue: Venue): VenueFormValues {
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

export function venueToImages(venue: Venue): VenueImageFields[] {
  return venue.media.map((image) => ({ alt: image.alt || '', url: image.url }))
}

export function isValidImageUrl(value: string) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol)
  } catch {
    return false
  }
}

export function validateVenueForm(
  form: VenueFormValues,
  images: VenueImageFields[],
  requireImage: boolean,
): VenueFormErrors {
  const errors: VenueFormErrors = {}
  const price = Number(form.price)
  const maxGuests = Number(form.maxGuests)
  const latitude = form.latitude.trim() ? Number(form.latitude) : null
  const longitude = form.longitude.trim() ? Number(form.longitude) : null
  const selectedImages = images.filter((image) => image.url.trim())

  if (!form.name.trim()) errors.name = 'Enter a venue name.'
  if (!form.description.trim()) errors.description = 'Add a description.'
  if (!Number.isFinite(price) || price <= 0) {
    errors.price = 'Enter a price greater than 0.'
  }
  if (!Number.isInteger(maxGuests) || maxGuests < 1) {
    errors.maxGuests = 'Enter at least one guest.'
  }
  if (!form.city.trim()) errors.city = 'Enter the city.'
  if (!form.country.trim()) errors.country = 'Enter the country.'
  if (requireImage && !selectedImages.length) {
    errors.images = 'Add at least one venue image.'
  }
  if (
    latitude !== null &&
    (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)
  ) {
    errors.latitude = 'Use a latitude from -90 to 90.'
  }
  if (
    longitude !== null &&
    (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)
  ) {
    errors.longitude = 'Use a longitude from -180 to 180.'
  }

  images.forEach((image, index) => {
    if (!image.url.trim()) return

    if (!isValidImageUrl(image.url.trim())) {
      errors[`image-${index}-url`] = 'Use a valid http or https image URL.'
    }
    if (!image.alt.trim()) {
      errors[`image-${index}-alt`] = 'Add a short image description.'
    }
  })

  return errors
}

export function formToVenueInput(
  form: VenueFormValues,
  images: VenueImageFields[],
): VenueInput {
  const media: Media[] = images
    .filter((image) => image.url.trim())
    .map((image) => ({ alt: image.alt.trim(), url: image.url.trim() }))

  return {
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
    media,
    meta: form.amenities,
    name: form.name.trim(),
    price: Number(form.price),
  }
}
