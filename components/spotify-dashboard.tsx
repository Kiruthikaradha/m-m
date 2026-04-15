'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSession } from 'next-auth/react'
import {
  Search,
  Home,
  Heart,
  Clock,
  Settings,
  Play,
  Music2,
  User,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppStore } from '@/lib/store'
import { useSpotifyPlayer } from '@/components/spotify-player-provider'
import {
  searchByMoodAndLanguage,
  searchTracks,
  getUserTopTracks,
  getRecentlyPlayed,
  type SpotifyTrack,
} from '@/lib/spotify'
import { languageNames, moodEmojis } from '@/lib/songs'

interface SpotifyDashboardProps {
  onOpenSettings: () => void
}

const moodGradients = {
  energetic: 'from-[#F97316] via-[#EF4444] to-[#EC4899]',
  sad: 'from-[#3B82F6] via-[#6366F1] to-[#8B5CF6]',
  relax: 'from-[#8B5CF6] via-[#A855F7] to-[#D946EF]',
  mixed: 'from-[#8B5CF6] via-[#EC4899] to-[#06B6D4]',
  happy: 'from-[#22C55E] via-[#10B981] to-[#06B6D4]',
}

export function SpotifyDashboard({ onOpenSettings }: SpotifyDashboardProps) {
  const { data: session } = useSession()
  const {
    currentMood,
    selectedLanguage,
    favorites,
    registerBehaviorSignal,
    registerMoodHint,
  } = useAppStore()

  const { playTracks, isReady } = useSpotifyPlayer()

  const [activeTab, setActiveTab] = useState<'home' | 'favorites' | 'recent'>('home')
  const [searchQuery, setSearchQuery] = useState('')
  const [tracks, setTracks] = useState<SpotifyTrack[]>([])
  const [recentTracks, setRecentTracks] = useState<SpotifyTrack[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Fetch mood-based playlist
  const fetchMoodPlaylist = useCallback(async () => {
    if (!session?.accessToken || !selectedLanguage || !currentMood) {
      setTracks([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setLoadError(null)
    try {
      const results = await searchByMoodAndLanguage(
        session.accessToken,
        currentMood,
        selectedLanguage,
        30
      )
      if (results.length > 0) {
        setTracks(results)
        registerMoodHint(currentMood)
        return
      }

      const fallbackResults = await getUserTopTracks(session.accessToken, 30)
      setTracks(fallbackResults)
      if (fallbackResults.length === 0) {
        setLoadError('No Spotify tracks found for this mood yet. Try search or refresh.')
      }
    } catch (error) {
      console.error('[v0] Failed to fetch mood playlist:', error)
      const fallbackResults = await getUserTopTracks(session.accessToken, 30)
      setTracks(fallbackResults)
      setLoadError(
        fallbackResults.length > 0
          ? 'Mood playlist failed, showing your top tracks instead.'
          : 'Unable to load Spotify tracks right now. Try again in a moment.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [session?.accessToken, selectedLanguage, currentMood, registerMoodHint])

  // Fetch recent tracks
  const fetchRecentTracks = useCallback(async () => {
    if (!session?.accessToken) return

    try {
      const recent = await getRecentlyPlayed(session.accessToken, 20)
      setRecentTracks(recent)
    } catch (error) {
      console.error('[v0] Failed to fetch recent tracks:', error)
    }
  }, [session?.accessToken])

  // Initial fetch
  useEffect(() => {
    fetchMoodPlaylist()
    fetchRecentTracks()
  }, [fetchMoodPlaylist, fetchRecentTracks])

  // Search tracks
  const handleSearch = useCallback(async () => {
    if (!session?.accessToken || !searchQuery.trim()) return

    setIsSearching(true)
    setLoadError(null)
    try {
      const langTerm = selectedLanguage ? languageNames[selectedLanguage] : ''
      const results = await searchTracks(
        session.accessToken,
        `${langTerm} ${searchQuery}`.trim(),
        30
      )
      setTracks(results)
      registerBehaviorSignal('search')
    } catch (error) {
      console.error('[v0] Search failed:', error)
      setLoadError('Search failed. Please try a different query.')
    } finally {
      setIsSearching(false)
    }
  }, [session?.accessToken, searchQuery, selectedLanguage, registerBehaviorSignal])

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      fetchMoodPlaylist()
      return
    }

    const timer = setTimeout(handleSearch, 500)
    return () => clearTimeout(timer)
  }, [searchQuery, handleSearch, fetchMoodPlaylist])

  const handlePlayTrack = async (track: SpotifyTrack, index: number) => {
    const uris = tracks.map((t) => t.uri)
    await playTracks(uris, index)
    registerBehaviorSignal('play')
    if (currentMood) {
      registerMoodHint(currentMood)
    }
  }

  const displayedTracks =
    activeTab === 'favorites'
      ? tracks.filter((t) => favorites.includes(t.id))
      : activeTab === 'recent'
        ? recentTracks
        : tracks

  const gradient = currentMood ? moodGradients[currentMood] : moodGradients.mixed

  return (
    <div className="min-h-screen bg-background pb-40">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass sticky top-0 z-40 border-b border-border/50"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1DB954] to-[#1ed760] p-[2px]">
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-background">
                <Music2 className="h-5 w-5 text-[#1DB954]" />
              </div>
            </div>
            <span className="hidden text-xl font-bold sm:block">
              <span className="text-[#1DB954]">Mood</span>Tunes
            </span>
          </div>

          {/* Search */}
          <div className="relative mx-4 max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search songs on Spotify..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 rounded-xl border-border/50 bg-secondary/30 pl-10 focus:border-[#1DB954] focus:ring-2 focus:ring-[#1DB954]/20"
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}
          </div>

          {/* Profile */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onOpenSettings}
              className="rounded-xl hover:bg-secondary/50"
            >
              <Settings className="h-5 w-5" />
            </Button>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1DB954] to-[#1ed760]">
              <User className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>
      </motion.header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Mood header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div
            className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${gradient} p-6 sm:p-8`}
          >
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white blur-3xl" />
              <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white blur-3xl" />
            </div>

            <div className="relative z-10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-white/80">
                  <span className="text-2xl">{currentMood ? moodEmojis[currentMood] : '🎵'}</span>
                  <span className="text-sm font-medium uppercase tracking-wider">
                    {currentMood || 'Your'} Vibes
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                  {selectedLanguage ? languageNames[selectedLanguage] : ''}{' '}
                  {currentMood ? currentMood.charAt(0).toUpperCase() + currentMood.slice(1) : 'Music'}{' '}
                  Playlist
                </h1>
                <p className="mt-1 text-white/70">
                  {isLoading ? 'Loading...' : `${displayedTracks.length} songs from Spotify`}
                </p>
              </div>

              <Button
                onClick={fetchMoodPlaylist}
                disabled={isLoading}
                variant="ghost"
                className="text-white hover:bg-white/20"
              >
                <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2">
          {[
            { id: 'home' as const, label: 'For You', icon: Home },
            { id: 'favorites' as const, label: 'Favorites', icon: Heart },
            { id: 'recent' as const, label: 'Recent', icon: Clock },
          ].map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab(tab.id)}
              className={`gap-2 rounded-xl ${
                activeTab === tab.id
                  ? 'bg-[#1DB954]/20 text-[#1DB954] hover:bg-[#1DB954]/30'
                  : 'hover:bg-secondary/50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </Button>
          ))}
        </div>
        {loadError && (
          <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            {loadError}
          </div>
        )}

        {/* Loading state */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#1DB954]" />
            <p className="mt-4 text-muted-foreground">Loading your playlist...</p>
          </div>
        ) : (
          /* Songs grid */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {displayedTracks.length > 0 ? (
                displayedTracks.map((track, index) => (
                  <SpotifyTrackCard
                    key={track.id}
                    track={track}
                    index={index}
                    onPlay={() => handlePlayTrack(track, index)}
                    isFavorite={favorites.includes(track.id)}
                    isPlayerReady={isReady}
                  />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="col-span-full flex flex-col items-center justify-center py-16 text-center"
                >
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/50">
                    <Music2 className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold">No songs found</h3>
                  <p className="mt-1 text-muted-foreground">
                    {activeTab === 'favorites'
                      ? 'Start adding songs to your favorites'
                      : activeTab === 'recent'
                        ? 'Play some songs to see them here'
                        : 'Try a different search term'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* Mobile bottom nav */}
      <nav className="glass fixed bottom-20 left-4 right-4 z-30 rounded-2xl border border-border/50 sm:hidden">
        <div className="flex items-center justify-around py-3">
          {[
            { id: 'home' as const, icon: Home, label: 'Home' },
            { id: 'favorites' as const, icon: Heart, label: 'Favorites' },
            { id: 'recent' as const, icon: Clock, label: 'Recent' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 transition-colors ${
                activeTab === item.id ? 'text-[#1DB954]' : 'text-muted-foreground'
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-xs">{item.label}</span>
            </button>
          ))}
          <button
            onClick={onOpenSettings}
            className="flex flex-col items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Settings className="h-5 w-5" />
            <span className="text-xs">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  )
}

interface SpotifyTrackCardProps {
  track: SpotifyTrack
  index: number
  onPlay: () => void
  isFavorite: boolean
  isPlayerReady: boolean
}

function SpotifyTrackCard({ track, index, onPlay, isFavorite, isPlayerReady }: SpotifyTrackCardProps) {
  const { toggleFavorite } = useAppStore()
  const albumImage = track.album?.images?.[0]?.url || '/placeholder.svg'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ scale: 1.02 }}
      className="glass group relative overflow-hidden rounded-2xl transition-all hover:ring-1 hover:ring-[#1DB954]/50"
    >
      <div className="flex items-center gap-4 p-4">
        {/* Thumbnail */}
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl">
          <img
            src={albumImage}
            alt={track.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-110"
          />
          {/* Play overlay */}
          <button
            onClick={onPlay}
            disabled={!isPlayerReady}
            className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 disabled:cursor-not-allowed"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954]">
              <Play className="h-5 w-5 fill-white text-white" />
            </div>
          </button>
        </div>

        {/* Info */}
        <div className="flex-1 overflow-hidden">
          <h3 className="truncate font-semibold">{track.name}</h3>
          <p className="truncate text-sm text-muted-foreground">
            {track.artists?.map((a) => a.name).join(', ')}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleFavorite(track.id)}
            className="rounded-full p-2 transition-colors hover:bg-secondary/50"
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                isFavorite ? 'fill-[#1DB954] text-[#1DB954]' : 'text-muted-foreground'
              }`}
            />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
