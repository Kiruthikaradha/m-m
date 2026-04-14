const SPOTIFY_API_BASE = 'https://api.spotify.com/v1'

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

export async function searchTracks(
  accessToken: string,
  query: string,
  limit = 20
): Promise<SpotifyTrack[]> {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error('Failed to search tracks')
  }

  const data: SpotifySearchResult = await response.json()
  return data.tracks.items
}

export async function getRecommendations(
  accessToken: string,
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

  const response = await fetch(`${SPOTIFY_API_BASE}/recommendations?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (!response.ok) {
    // Fallback to search if recommendations fail
    const searchTerm = languageSearchTerms[language] || ''
    const moodSearchTerm = mood === 'happy' ? 'upbeat' : mood === 'sad' ? 'sad' : mood
    return searchTracks(accessToken, `${searchTerm} ${moodSearchTerm}`, limit)
  }

  const data = await response.json()
  return data.tracks
}

export async function searchByMoodAndLanguage(
  accessToken: string,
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

  return searchTracks(accessToken, query, limit)
}

export async function getUserTopTracks(
  accessToken: string,
  limit = 20
): Promise<SpotifyTrack[]> {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/top/tracks?limit=${limit}&time_range=short_term`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  if (!response.ok) {
    return []
  }

  const data = await response.json()
  return data.items
}

export async function getRecentlyPlayed(
  accessToken: string,
  limit = 20
): Promise<SpotifyTrack[]> {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/player/recently-played?limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  if (!response.ok) {
    return []
  }

  const data = await response.json()
  return data.items.map((item: any) => item.track)
}

export async function getCurrentPlayback(accessToken: string) {
  const response = await fetch(`${SPOTIFY_API_BASE}/me/player`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (!response.ok || response.status === 204) {
    return null
  }

  return response.json()
}

export async function play(
  accessToken: string,
  deviceId: string,
  uris?: string[],
  positionMs?: number
) {
  const body: any = {}
  if (uris) body.uris = uris
  if (positionMs !== undefined) body.position_ms = positionMs

  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/player/play?device_id=${deviceId}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  )

  return response.ok
}

export async function pause(accessToken: string, deviceId: string) {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/player/pause?device_id=${deviceId}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  return response.ok
}

export async function skipToNext(accessToken: string, deviceId: string) {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/player/next?device_id=${deviceId}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  return response.ok
}

export async function skipToPrevious(accessToken: string, deviceId: string) {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/player/previous?device_id=${deviceId}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  return response.ok
}

export async function setVolume(accessToken: string, volumePercent: number, deviceId: string) {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/player/volume?volume_percent=${Math.round(volumePercent)}&device_id=${deviceId}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  return response.ok
}

export async function seek(accessToken: string, positionMs: number, deviceId: string) {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/me/player/seek?position_ms=${positionMs}&device_id=${deviceId}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  return response.ok
}

export async function transferPlayback(accessToken: string, deviceId: string) {
  const response = await fetch(`${SPOTIFY_API_BASE}/me/player`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      device_ids: [deviceId],
      play: false,
    }),
  })

  return response.ok
}
