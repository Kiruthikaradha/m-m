const SPOTIFY_API_BASE = 'https://api.spotify.com/v1'

export class SpotifyApiError extends Error {
  status: number
  retryAfter?: number
  reason?: string

  constructor(message: string, status: number, retryAfter?: number, reason?: string) {
    super(message)
    this.name = 'SpotifyApiError'
    this.status = status
    this.retryAfter = retryAfter
    this.reason = reason
  }
}

interface SpotifyRequestOptions extends RequestInit {
  retries?: number
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined
  const seconds = Number(value)
  return Number.isFinite(seconds) ? seconds : undefined
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

export async function spotifyRequest<T>(
  accessToken: string,
  endpoint: string,
  options: SpotifyRequestOptions = {}
): Promise<T> {
  const { retries = 2, ...requestInit } = options
  let attempt = 0

  while (attempt <= retries) {
    try {
      const response = await fetch(`${SPOTIFY_API_BASE}${endpoint}`, {
        ...requestInit,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          ...(requestInit.headers || {}),
        },
      })

      if (response.ok) {
        if (response.status === 204) return null as T
        return (await response.json()) as T
      }

      const retryAfter = parseRetryAfter(response.headers.get('retry-after'))
      const body = await response.text()
      const reason = body || undefined

      if (response.status === 429 && retryAfter && attempt < retries) {
        await sleep((retryAfter + Math.random()) * 1000)
        attempt++
        continue
      }

      if (response.status >= 500 && response.status < 600 && attempt < retries) {
        const backoffMs = 300 * 2 ** attempt + Math.round(Math.random() * 150)
        await sleep(backoffMs)
        attempt++
        continue
      }

      throw new SpotifyApiError('Spotify request failed', response.status, retryAfter, reason)
    } catch (error) {
      if (error instanceof SpotifyApiError) {
        throw error
      }

      if (attempt >= retries) {
        throw new SpotifyApiError('Network error while calling Spotify', 503)
      }
      const backoffMs = 300 * 2 ** attempt + Math.round(Math.random() * 150)
      await sleep(backoffMs)
      attempt++
    }
  }

  throw new SpotifyApiError('Unable to complete Spotify request', 500)
}

export function toApiErrorResponse(error: unknown) {
  if (error instanceof SpotifyApiError) {
    return {
      status: error.status,
      body: {
        error: error.message,
        reason: error.reason,
        retryAfter: error.retryAfter,
      },
    }
  }

  return {
    status: 500,
    body: { error: 'Unknown Spotify API error' },
  }
}
