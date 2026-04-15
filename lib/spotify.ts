export interface SpotifyTrack {
  id: string
  name: string
  artists: { name: string }[]
  album: {
    name: string
    images: { url: string; width: number; height: number }[]
  }
  duration_ms: number
  uri: string
  preview_url: string | null
  external_urls: { spotify: string }
}

export interface SpotifyPlaylist {
  id: string
  name: string
  description: string
  images: { url: string }[]
  tracks: {
    items: { track: SpotifyTrack }[]
    total: number
  }
}

export interface SpotifySearchResult {
  tracks: {
    items: SpotifyTrack[]
    total: number
  }
}

export class SpotifyClientError extends Error {
  status: number
  retryAfter?: number
  reason?: string

  constructor(message: string, status = 500, retryAfter?: number, reason?: string) {
    super(message)
    this.name = 'SpotifyClientError'
    this.status = status
    this.retryAfter = retryAfter
    this.reason = reason
  }
}

// Map our moods to Spotify genre seeds and audio features
export const moodToSpotifyParams: Record<
  string,
  { genres: string[]; valence?: [number, number]; energy?: [number, number]; tempo?: [number, number] }
> = {
  happy: {
    genres: ['pop', 'dance', 'happy'],
    valence: [0.6, 1.0],
    energy: [0.6, 1.0],
  },
  sad: {
    genres: ['sad', 'acoustic', 'piano'],
    valence: [0.0, 0.4],
    energy: [0.0, 0.5],
  },
  energetic: {
    genres: ['edm', 'dance', 'workout'],
    energy: [0.7, 1.0],
    tempo: [120, 180],
  },
  relax: {
    genres: ['chill', 'ambient', 'acoustic'],
    energy: [0.0, 0.4],
    valence: [0.3, 0.7],
  },
  mixed: {
    genres: ['pop', 'indie', 'alternative'],
    valence: [0.4, 0.7],
    energy: [0.4, 0.7],
  },
}

// Map languages to market codes
export const languageToMarket: Record<string, string> = {
  tamil: 'IN',
  malayalam: 'IN',
  kannada: 'IN',
  hindi: 'IN',
}

// Language to search term modifiers
export const languageSearchTerms: Record<string, string> = {
  tamil: 'tamil',
  malayalam: 'malayalam',
  kannada: 'kannada',
  hindi: 'hindi bollywood',
}

async function callInternalSpotifyApi<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  const text = await response.text()
  const json = text ? (JSON.parse(text) as Record<string, unknown>) : {}

  if (!response.ok) {
    throw new SpotifyClientError(
      String(json.error || 'Spotify API request failed'),
      response.status,
      typeof json.retryAfter === 'number' ? json.retryAfter : undefined,
      typeof json.reason === 'string' ? json.reason : undefined
    )
  }

  return json as T
}

export async function searchTracks(
  _accessToken: string,
  query: string,
  limit = 20
): Promise<SpotifyTrack[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
  })
  const data = await callInternalSpotifyApi<{ items: SpotifyTrack[] }>(
    `/api/spotify/search?${params.toString()}`
  )
  return data.items
}

export async function getRecommendations(
  _accessToken: string,
  mood: string,
  language: string,
  limit = 20
): Promise<SpotifyTrack[]> {
  const moodParams = moodToSpotifyParams[mood] || moodToSpotifyParams.mixed
  const market = languageToMarket[language] || 'US'

  // Build query params
  const params = new URLSearchParams({
    limit: limit.toString(),
    market,
    seed_genres: moodParams.genres.slice(0, 5).join(','),
  })

  if (moodParams.valence) {
    params.set('min_valence', moodParams.valence[0].toString())
    params.set('max_valence', moodParams.valence[1].toString())
  }

  if (moodParams.energy) {
    params.set('min_energy', moodParams.energy[0].toString())
    params.set('max_energy', moodParams.energy[1].toString())
  }

  if (moodParams.tempo) {
    params.set('min_tempo', moodParams.tempo[0].toString())
    params.set('max_tempo', moodParams.tempo[1].toString())
  }

  try {
    const data = await callInternalSpotifyApi<{ items: SpotifyTrack[] }>(
      `/api/spotify/recommendations?${params.toString()}`
    )
    return data.items
  } catch {
    const searchTerm = languageSearchTerms[language] || ''
    const moodSearchTerm = mood === 'happy' ? 'upbeat' : mood === 'sad' ? 'sad' : mood
    return searchTracks('', `${searchTerm} ${moodSearchTerm}`, limit)
  }
}

export async function searchByMoodAndLanguage(
  _accessToken: string,
  mood: string,
  language: string,
  limit = 30
): Promise<SpotifyTrack[]> {
  const langTerm = languageSearchTerms[language] || ''
  const moodTerms: Record<string, string> = {
    happy: 'happy upbeat',
    sad: 'sad emotional',
    energetic: 'energetic dance party',
    relax: 'calm relaxing chill',
    mixed: 'popular hits',
  }

  const moodTerm = moodTerms[mood] || 'popular'
  const query = `${langTerm} ${moodTerm}`.trim()

  return searchTracks('', query, limit)
}

export async function getUserTopTracks(
  _accessToken: string,
  limit = 20
): Promise<SpotifyTrack[]> {
  const data = await callInternalSpotifyApi<{ items: SpotifyTrack[] }>(
    `/api/spotify/recent?limit=${limit}&top=true`
  )
  return data.items
}

export async function getRecentlyPlayed(
  _accessToken: string,
  limit = 20
): Promise<SpotifyTrack[]> {
  const data = await callInternalSpotifyApi<{ items: SpotifyTrack[] }>(
    `/api/spotify/recent?limit=${limit}`
  )
  return data.items
}

export async function getCurrentPlayback(_accessToken: string) {
  void _accessToken
  try {
    const data = await callInternalSpotifyApi<{ state: unknown }>('/api/spotify/playback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'state' }),
    })
    return data.state
  } catch {
    return null
  }
}

export async function play(
  _accessToken: string,
  deviceId: string,
  uris?: string[],
  positionMs?: number
) {
  await callInternalSpotifyApi<{ ok: boolean }>('/api/spotify/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'play', deviceId, uris, positionMs }),
  })
  return true
}

export async function pause(_accessToken: string, deviceId: string) {
  await callInternalSpotifyApi<{ ok: boolean }>('/api/spotify/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'pause', deviceId }),
  })
  return true
}

export async function skipToNext(_accessToken: string, deviceId: string) {
  await callInternalSpotifyApi<{ ok: boolean }>('/api/spotify/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'next', deviceId }),
  })
  return true
}

export async function skipToPrevious(_accessToken: string, deviceId: string) {
  await callInternalSpotifyApi<{ ok: boolean }>('/api/spotify/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'previous', deviceId }),
  })
  return true
}

export async function setVolume(_accessToken: string, volumePercent: number, deviceId: string) {
  await callInternalSpotifyApi<{ ok: boolean }>('/api/spotify/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'volume', deviceId, volumePercent }),
  })
  return true
}

export async function seek(_accessToken: string, positionMs: number, deviceId: string) {
  await callInternalSpotifyApi<{ ok: boolean }>('/api/spotify/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'seek', deviceId, positionMs }),
  })
  return true
}

export async function transferPlayback(_accessToken: string, deviceId: string) {
  await callInternalSpotifyApi<{ ok: boolean }>('/api/spotify/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'transfer', deviceId }),
  })
  return true
}
