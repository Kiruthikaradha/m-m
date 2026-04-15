'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Heart,
  Repeat,
  Shuffle,
  ChevronUp,
  ChevronDown,
  X,
  ExternalLink,
} from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { useSpotifyPlayer } from '@/components/spotify-player-provider'
import { useAppStore } from '@/lib/store'

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function SpotifyMusicPlayer() {
  const {
    isReady,
    isPlaying,
    isPaused,
    currentTrack,
    position,
    duration,
    volume,
    error,
    isPremium,
    togglePlay,
    nextTrack,
    previousTrack,
    seekTo,
    setVolume,
  } = useSpotifyPlayer()

  const { favorites, toggleFavorite, registerBehaviorSignal } = useAppStore()

  const [isExpanded, setIsExpanded] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [previousVolume, setPreviousVolume] = useState(volume)
  const [isShuffling, setIsShuffling] = useState(false)
  const [isRepeating, setIsRepeating] = useState(false)

  const handleVolumeToggle = async () => {
    if (isMuted) {
      await setVolume(previousVolume)
      setIsMuted(false)
    } else {
      setPreviousVolume(volume)
      await setVolume(0)
      setIsMuted(true)
    }
  }

  const handleProgressChange = async (value: number[]) => {
    await seekTo(value[0])
  }

  const handleVolumeChange = async (value: number[]) => {
    await setVolume(value[0])
    if (value[0] > 0) {
      setIsMuted(false)
    }
  }

  // Show Premium required message
  if (!isPremium && error) {
    return (
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass fixed bottom-4 left-4 right-4 z-50 rounded-2xl border border-amber-500/50 p-4 sm:left-auto sm:right-4 sm:w-96"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-amber-500/20">
            <ExternalLink className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h3 className="font-semibold text-amber-500">Spotify Premium Required</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Web playback requires Spotify Premium. You can still browse and search tracks.
            </p>
          </div>
        </div>
      </motion.div>
    )
  }

  if (!currentTrack || !isReady) return null

  const isFavorite = favorites.includes(currentTrack.id)
  const progressPercent = duration > 0 ? (position / duration) * 100 : 0
  const albumImage = currentTrack.album?.images?.[0]?.url || '/placeholder.svg'

  return (
    <>
      {/* Backdrop for expanded view */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Player bar */}
      <motion.div
        layout
        className={`fixed z-50 ${
          isExpanded
            ? 'inset-4 rounded-3xl sm:inset-auto sm:bottom-4 sm:left-1/2 sm:right-auto sm:top-auto sm:w-full sm:max-w-md sm:-translate-x-1/2'
            : 'bottom-0 left-0 right-0 rounded-t-2xl sm:bottom-4 sm:left-4 sm:right-4 sm:rounded-2xl'
        }`}
      >
        <div
          className={`glass overflow-hidden border border-border/50 ${
            isExpanded ? 'rounded-3xl' : 'rounded-t-2xl sm:rounded-2xl'
          }`}
        >
          {/* Animated progress bar (compact view) */}
          {!isExpanded && (
            <div className="absolute left-0 right-0 top-0 h-1 bg-secondary">
              <motion.div
                className="progress-glow h-full bg-gradient-to-r from-[#1DB954] to-[#1ed760]"
                style={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          )}

          {isExpanded ? (
            // Expanded view
            <div className="flex flex-col p-6">
              {/* Close button */}
              <div className="mb-4 flex justify-between">
                <button
                  onClick={() => setIsExpanded(false)}
                  className="rounded-full p-2 transition-colors hover:bg-secondary/50"
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="rounded-full p-2 transition-colors hover:bg-secondary/50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Album art */}
              <motion.div
                layoutId="album-art"
                className="mx-auto mb-6 overflow-hidden rounded-2xl shadow-2xl"
              >
                <img
                  src={albumImage}
                  alt={currentTrack.name}
                  className="h-64 w-64 object-cover"
                />
              </motion.div>

              {/* Song info */}
              <div className="mb-6 text-center">
                <motion.h2 layoutId="song-title" className="text-xl font-bold">
                  {currentTrack.name}
                </motion.h2>
                <motion.p layoutId="song-artist" className="mt-1 text-muted-foreground">
                  {currentTrack.artists?.map((a) => a.name).join(', ')}
                </motion.p>
              </div>

              {/* Progress bar */}
              <div className="mb-6">
                <Slider
                  value={[position]}
                  max={duration}
                  step={1000}
                  onValueChange={handleProgressChange}
                  className="cursor-pointer"
                />
                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>{formatDuration(position)}</span>
                  <span>{formatDuration(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="mb-6 flex items-center justify-center gap-6">
                <button
                  onClick={() => setIsShuffling(!isShuffling)}
                  className={`rounded-full p-2 transition-colors ${
                    isShuffling ? 'text-[#1DB954]' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Shuffle className="h-5 w-5" />
                </button>

                <button
                  onClick={previousTrack}
                  className="rounded-full p-3 transition-colors hover:bg-secondary/50"
                >
                  <SkipBack className="h-6 w-6" />
                </button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={togglePlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1DB954] shadow-lg shadow-[#1DB954]/30"
                >
                  {isPlaying && !isPaused ? (
                    <Pause className="h-7 w-7 fill-white text-white" />
                  ) : (
                    <Play className="ml-1 h-7 w-7 fill-white text-white" />
                  )}
                </motion.button>

                <button
                  onClick={nextTrack}
                  className="rounded-full p-3 transition-colors hover:bg-secondary/50"
                >
                  <SkipForward className="h-6 w-6" />
                </button>

                <button
                  onClick={() => setIsRepeating(!isRepeating)}
                  className={`rounded-full p-2 transition-colors ${
                    isRepeating ? 'text-[#1DB954]' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Repeat className="h-5 w-5" />
                </button>
              </div>

              {/* Volume & actions */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    toggleFavorite(currentTrack.id)
                    registerBehaviorSignal('favorite')
                  }}
                  className="rounded-full p-2 transition-colors hover:bg-secondary/50"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isFavorite ? 'fill-[#1DB954] text-[#1DB954]' : 'text-muted-foreground'
                    }`}
                  />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleVolumeToggle}
                    className="rounded-full p-2 transition-colors hover:bg-secondary/50"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </button>
                  <Slider
                    value={[volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className="w-24 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ) : (
            // Compact view
            <div className="flex items-center gap-4 p-4 pt-5">
              {/* Album art */}
              <motion.button
                layoutId="album-art"
                onClick={() => setIsExpanded(true)}
                className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg"
              >
                <img
                  src={albumImage}
                  alt={currentTrack.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity hover:opacity-100">
                  <ChevronUp className="h-5 w-5 text-white" />
                </div>
              </motion.button>

              {/* Song info */}
              <div className="flex-1 overflow-hidden">
                <motion.p layoutId="song-title" className="truncate font-semibold">
                  {currentTrack.name}
                </motion.p>
                <motion.p layoutId="song-artist" className="truncate text-sm text-muted-foreground">
                  {currentTrack.artists?.map((a) => a.name).join(', ')}
                </motion.p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    toggleFavorite(currentTrack.id)
                    registerBehaviorSignal('favorite')
                  }}
                  className="rounded-full p-2 transition-colors hover:bg-secondary/50"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isFavorite ? 'fill-[#1DB954] text-[#1DB954]' : 'text-muted-foreground'
                    }`}
                  />
                </button>

                <button
                  onClick={previousTrack}
                  className="hidden rounded-full p-2 transition-colors hover:bg-secondary/50 sm:block"
                >
                  <SkipBack className="h-5 w-5" />
                </button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={togglePlay}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954]"
                >
                  {isPlaying && !isPaused ? (
                    <Pause className="h-5 w-5 fill-white text-white" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
                  )}
                </motion.button>

                <button
                  onClick={nextTrack}
                  className="hidden rounded-full p-2 transition-colors hover:bg-secondary/50 sm:block"
                >
                  <SkipForward className="h-5 w-5" />
                </button>
              </div>

              {/* Equalizer animation */}
              {isPlaying && !isPaused && (
                <div className="hidden items-end gap-0.5 sm:flex">
                  {[...Array(4)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-0.5 rounded-full bg-[#1DB954]"
                      animate={{ height: [6, 16, 6, 12, 6] }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </>
  )
}
