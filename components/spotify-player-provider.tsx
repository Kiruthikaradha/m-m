'use client'

import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import {
  play,
  pause,
  skipToNext,
  skipToPrevious,
  setVolume as setSpotifyVolume,
  seek,
  transferPlayback,
  type SpotifyTrack,
} from '@/lib/spotify'

interface WebPlaybackTrack {
  id: string
  name: string
  uri: string
  artists: { name: string }[]
  album: {
    name: string
    images: { url: string; width: number; height: number }[]
  }
}

interface WebPlaybackState {
  paused: boolean
  position: number
  duration: number
  track_window?: {
    current_track?: WebPlaybackTrack
  }
}

interface SpotifyPlayerInstance {
  addListener: (event: string, callback: (payload: { message?: string; device_id?: string } | WebPlaybackState | null) => void) => void
  removeListener: (event: string) => void
  connect: () => Promise<boolean>
  disconnect: () => void
  setVolume: (volume: number) => Promise<void>
}

interface SpotifyWebPlaybackNamespace {
  Player: new (options: {
    name: string
    getOAuthToken: (cb: (token: string) => void) => void
    volume: number
  }) => SpotifyPlayerInstance
}

declare global {
  interface Window {
    Spotify: SpotifyWebPlaybackNamespace
    onSpotifyWebPlaybackSDKReady: () => void
  }
}

interface SpotifyPlayerState {
  isReady: boolean
  isPlaying: boolean
  isPaused: boolean
  currentTrack: SpotifyTrack | null
  position: number
  duration: number
  volume: number
  deviceId: string | null
  error: string | null
  isPremium: boolean
}

interface SpotifyPlayerContextType extends SpotifyPlayerState {
  playTrack: (uri: string) => Promise<void>
  playTracks: (uris: string[], startIndex?: number) => Promise<void>
  togglePlay: () => Promise<void>
  nextTrack: () => Promise<void>
  previousTrack: () => Promise<void>
  seekTo: (positionMs: number) => Promise<void>
  setVolume: (volume: number) => Promise<void>
}

const SpotifyPlayerContext = createContext<SpotifyPlayerContextType | null>(null)

export function useSpotifyPlayer() {
  const context = useContext(SpotifyPlayerContext)
  if (!context) {
    throw new Error('useSpotifyPlayer must be used within SpotifyPlayerProvider')
  }
  return context
}

interface SpotifyPlayerProviderProps {
  children: React.ReactNode
}

export function SpotifyPlayerProvider({ children }: SpotifyPlayerProviderProps) {
  const { data: session } = useSession()
  const playerRef = useRef<SpotifyPlayerInstance | null>(null)
  const [state, setState] = useState<SpotifyPlayerState>({
    isReady: false,
    isPlaying: false,
    isPaused: true,
    currentTrack: null,
    position: 0,
    duration: 0,
    volume: 0.5,
    deviceId: null,
    error: null,
    isPremium: true,
  })

  const positionInterval = useRef<NodeJS.Timeout | null>(null)

  // Initialize Spotify Web Playback SDK
  useEffect(() => {
    if (!session?.accessToken) {
      setState((prev) => ({
        ...prev,
        isReady: false,
        isPlaying: false,
        isPaused: true,
        currentTrack: null,
        deviceId: null,
        error: null,
        isPremium: true,
      }))
      return
    }

    const script = document.createElement('script')
    script.src = 'https://sdk.scdn.co/spotify-player.js'
    script.async = true

    document.body.appendChild(script)

    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new window.Spotify.Player({
        name: 'MoodTunes Web Player',
        getOAuthToken: (cb: (token: string) => void) => {
          cb(session.accessToken!)
        },
        volume: 0.5,
      })

      playerRef.current = player

      // Error handling
      player.addListener('initialization_error', ({ message }: { message: string }) => {
        console.error('Initialization Error:', message)
        setState((prev) => ({ ...prev, error: message }))
      })

      player.addListener('authentication_error', ({ message }: { message: string }) => {
        console.error('Authentication Error:', message)
        setState((prev) => ({ ...prev, error: message }))
      })

      player.addListener('account_error', ({ message }: { message: string }) => {
        console.error('Account Error:', message)
        setState((prev) => ({ ...prev, error: 'Spotify Premium required for playback', isPremium: false }))
      })

      player.addListener('playback_error', ({ message }: { message: string }) => {
        console.error('Playback Error:', message)
        setState((prev) => ({ ...prev, error: message }))
      })

      // Playback status updates
      player.addListener('player_state_changed', (state: WebPlaybackState | null) => {
        if (!state) return

        const track = state.track_window?.current_track
        setState((prev) => ({
          ...prev,
          isPlaying: !state.paused,
          isPaused: state.paused,
          position: state.position,
          duration: state.duration,
          currentTrack: track
            ? {
                id: track.id,
                name: track.name,
                artists: track.artists,
                album: {
                  name: track.album.name,
                  images: track.album.images,
                },
                duration_ms: state.duration,
                uri: track.uri,
                preview_url: null,
                external_urls: { spotify: '' },
              }
            : null,
        }))
      })

      // Ready
      player.addListener('ready', ({ device_id }: { device_id: string }) => {
        console.log('Spotify Player Ready with Device ID:', device_id)
        setState((prev) => ({ ...prev, isReady: true, deviceId: device_id, error: null }))

        // Transfer playback to this device
        if (session.accessToken) {
          transferPlayback(session.accessToken, device_id).catch(() => {
            setState((prev) => ({
              ...prev,
              error: 'Player ready, but transfer failed. Start playback from Spotify once.',
            }))
          })
        }
      })

      // Not Ready
      player.addListener('not_ready', ({ device_id }: { device_id: string }) => {
        console.log('Device ID has gone offline:', device_id)
        setState((prev) => ({ ...prev, isReady: false }))
      })

      player.connect().then((connected) => {
        if (!connected) {
          setState((prev) => ({
            ...prev,
            isReady: false,
            error: 'Unable to connect Spotify player. You can still browse tracks.',
          }))
        }
      })
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.disconnect()
      }
      if (positionInterval.current) {
        clearInterval(positionInterval.current)
      }
      document.body.removeChild(script)
    }
  }, [session?.accessToken])

  // Track position updates
  useEffect(() => {
    if (state.isPlaying && !state.isPaused) {
      positionInterval.current = setInterval(() => {
        setState((prev) => ({
          ...prev,
          position: Math.min(prev.position + 1000, prev.duration),
        }))
      }, 1000)
    } else {
      if (positionInterval.current) {
        clearInterval(positionInterval.current)
      }
    }

    return () => {
      if (positionInterval.current) {
        clearInterval(positionInterval.current)
      }
    }
  }, [state.isPlaying, state.isPaused])

  const playTrack = useCallback(
    async (uri: string) => {
      if (!session?.accessToken || !state.deviceId) return
      try {
        await play(session.accessToken, state.deviceId, [uri])
      } catch {
        setState((prev) => ({ ...prev, error: 'Unable to start playback on Spotify device.' }))
      }
    },
    [session, state.deviceId]
  )

  const playTracks = useCallback(
    async (uris: string[], startIndex = 0) => {
      if (!session?.accessToken || !state.deviceId) return
      // Reorder URIs so the desired track is first
      const reorderedUris = [...uris.slice(startIndex), ...uris.slice(0, startIndex)]
      try {
        await play(session.accessToken, state.deviceId, reorderedUris)
      } catch {
        setState((prev) => ({ ...prev, error: 'Playback failed. Ensure an active Spotify device exists.' }))
      }
    },
    [session, state.deviceId]
  )

  const togglePlay = useCallback(async () => {
    if (!session?.accessToken || !state.deviceId) return
    try {
      if (state.isPaused) {
        await play(session.accessToken, state.deviceId)
      } else {
        await pause(session.accessToken, state.deviceId)
      }
    } catch {
      setState((prev) => ({ ...prev, error: 'Failed to toggle Spotify playback.' }))
    }
  }, [session, state.deviceId, state.isPaused])

  const nextTrack = useCallback(async () => {
    if (!session?.accessToken || !state.deviceId) return
    try {
      await skipToNext(session.accessToken, state.deviceId)
    } catch {
      setState((prev) => ({ ...prev, error: 'Failed to skip to next track.' }))
    }
  }, [session, state.deviceId])

  const previousTrack = useCallback(async () => {
    if (!session?.accessToken || !state.deviceId) return
    try {
      await skipToPrevious(session.accessToken, state.deviceId)
    } catch {
      setState((prev) => ({ ...prev, error: 'Failed to go to previous track.' }))
    }
  }, [session, state.deviceId])

  const seekTo = useCallback(
    async (positionMs: number) => {
      if (!session?.accessToken || !state.deviceId) return
      try {
        await seek(session.accessToken, positionMs, state.deviceId)
        setState((prev) => ({ ...prev, position: positionMs }))
      } catch {
        setState((prev) => ({ ...prev, error: 'Seek operation failed.' }))
      }
    },
    [session, state.deviceId]
  )

  const setVolume = useCallback(
    async (volume: number) => {
      if (!session?.accessToken || !state.deviceId) return
      try {
        await setSpotifyVolume(session.accessToken, volume * 100, state.deviceId)
        setState((prev) => ({ ...prev, volume }))
        if (playerRef.current) {
          playerRef.current.setVolume(volume)
        }
      } catch {
        setState((prev) => ({ ...prev, error: 'Unable to set volume.' }))
      }
    },
    [session, state.deviceId]
  )

  return (
    <SpotifyPlayerContext.Provider
      value={{
        ...state,
        playTrack,
        playTracks,
        togglePlay,
        nextTrack,
        previousTrack,
        seekTo,
        setVolume,
      }}
    >
      {children}
    </SpotifyPlayerContext.Provider>
  )
}
