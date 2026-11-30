import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from './apiClient'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('apiRequest', () => {
  it('returns undefined for a successful no-content response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    )

    await expect(
      apiRequest<void>('/holidaze/venues/venue-id', {
        apiKey: false,
        method: 'DELETE',
        token: false,
      }),
    ).resolves.toBeUndefined()
  })
})
