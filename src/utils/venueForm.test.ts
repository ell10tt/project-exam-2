import { describe, expect, it } from 'vitest'
import { emptyVenueForm, validateVenueForm } from './venueForm'

function getValidForm() {
  return {
    ...emptyVenueForm,
    amenities: { ...emptyVenueForm.amenities },
    city: 'Lofoten',
    country: 'Norway',
    description: 'A quiet cabin close to the water.',
    maxGuests: '4',
    name: 'Fjord cabin',
    price: '120',
  }
}

describe('venue form validation', () => {
  it('accepts valid required values and an image URL', () => {
    const errors = validateVenueForm(
      getValidForm(),
      [
        {
          alt: 'Cabin by the fjord',
          url: 'https://images.example.com/cabin.jpg',
        },
      ],
      true,
    )

    expect(errors).toEqual({})
  })

  it('requires the core fields for a new venue', () => {
    const errors = validateVenueForm(emptyVenueForm, [], true)

    expect(errors.name).toBeTruthy()
    expect(errors.description).toBeTruthy()
    expect(errors.price).toBeTruthy()
    expect(errors.maxGuests).toBeTruthy()
    expect(errors.images).toBeTruthy()
  })

  it('rejects invalid image URLs and missing image descriptions', () => {
    const errors = validateVenueForm(
      getValidForm(),
      [{ alt: '', url: 'not-an-image-url' }],
      true,
    )

    expect(errors['image-0-url']).toBeTruthy()
    expect(errors['image-0-alt']).toBeTruthy()
  })
})
