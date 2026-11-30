import { API_KEY, API_URL } from '../config/noroff'
import type { ApiResponse } from '../types'

let accessToken = ''

export function setAccessToken(token = ''): void {
  accessToken = token
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  token?: boolean
  apiKey?: boolean
  query?: object
}

export async function apiRequestWithMeta<T, TMeta = object>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T, TMeta>> {
  const url = new URL(`${API_URL}${path}`)
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }

  Object.entries(options.query ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value))
  })

  if (options.token !== false) {
    if (!accessToken) throw new Error('Log in before making this request.')

    headers.Authorization = `Bearer ${accessToken}`
  }

  if (options.apiKey !== false) {
    if (!API_KEY) throw new Error('VITE_NOROFF_API_KEY is missing.')

    headers['X-Noroff-API-Key'] = API_KEY
  }

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (response.status === 204) {
    return {
      data: undefined as T,
      meta: {} as TMeta,
    }
  }

  const result = (await response.json().catch(() => null)) as
    | (ApiResponse<T, TMeta> & {
        errors?: { message?: string }[]
      })
    | null

  if (!response.ok) {
    throw new Error(result?.errors?.[0]?.message ?? 'Something went wrong.')
  }

  if (!result || !('data' in result) || !('meta' in result)) {
    throw new Error('The API response has an unexpected format.')
  }

  return result
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const result = await apiRequestWithMeta<T>(path, options)

  return result.data
}
