'use client'

import { useEffect, useRef, useState } from 'react'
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
} from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { useAppStore } from '@/lib/store'
import { formatDuration } from '@/lib/songs'

export function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    volume,
    progress,
    favorites,
    togglePlay,
    setVolume,
    setProgress,
    toggleFavorite,
    playNext,
    playPrevious,
    setCurrentSong,
    registerBehaviorSignal,
  } = useAppStore()

  const [isExpanded, setIsExpanded] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [previousVolume, setPreviousVolume] = useState(volume)
  const [isShuffling, setIsShuffling] = useState(false)
  const [isRepeating, setIsRepeating] = useState(false)
  const progressInterval = useRef<NodeJS.Timeout | null>(null)

  // Simulate progress
  useEffect(() => {
    if (isPlaying && currentSong) {
      progressInterval.current = setInterval(() => {
        setProgress(Math.min(progress + 1, currentSong.duration))
        if (progress >= currentSong.duration - 1) {
          if (isRepeating) {
            setProgress(0)
          } else {
            playNext()
          }
        }
      }, 1000)
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current)
      }
    }
  }, [isPlaying, currentSong, progress, setProgress, playNext, isRepeating])

  const handleVolumeToggle = () => {
    if (isMuted) {
      setVolume(previousVolume)
      setIsMuted(false)
    } else {
      setPreviousVolume(volume)
      setVolume(0)
      setIsMuted(true)
    }
  }

  const handleProgressChange = (value: number[]) => {
    setProgress(value[0])
  }

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0])
    if (value[0] > 0) {
      setIsMuted(false)
    }
  }

  if (!currentSong) return null

  const isFavorite = favorites.includes(currentSong.id)
  const progressPercent = (progress / currentSong.duration) * 100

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
                className="h-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#06B6D4] progress-glow"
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
                  onClick={() => setCurrentSong(null)}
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
                  src={currentSong.thumbnailUrl}
                  alt={currentSong.title}
                  className="h-64 w-64 object-cover"
                />
              </motion.div>

              {/* Song info */}
              <div className="mb-6 text-center">
                <motion.h2 layoutId="song-title" className="text-xl font-bold">
                  {currentSong.title}
                </motion.h2>
                <motion.p layoutId="song-artist" className="mt-1 text-muted-foreground">
                  {currentSong.artist}
                </motion.p>
              </div>

              {/* Progress bar */}
              <div className="mb-6">
                <Slider
                  value={[progress]}
                  max={currentSong.duration}
                  step={1}
                  onValueChange={handleProgressChange}
                  className="cursor-pointer"
                />
                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>{formatDuration(progress)}</span>
                  <span>{formatDuration(currentSong.duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="mb-6 flex items-center justify-center gap-6">
                <button
                  onClick={() => setIsShuffling(!isShuffling)}
                  className={`rounded-full p-2 transition-colors ${
                    isShuffling ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Shuffle className="h-5 w-5" />
                </button>

                <button
                  onClick={playPrevious}
                  className="rounded-full p-3 transition-colors hover:bg-secondary/50"
                >
                  <SkipBack className="h-6 w-6" />
                </button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={togglePlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#06B6D4] shadow-lg shadow-primary/30"
                >
                  {isPlaying ? (
                    <Pause className="h-7 w-7 fill-white text-white" />
                  ) : (
                    <Play className="ml-1 h-7 w-7 fill-white text-white" />
                  )}
                </motion.button>

                <button
                  onClick={playNext}
                  className="rounded-full p-3 transition-colors hover:bg-secondary/50"
                >
                  <SkipForward className="h-6 w-6" />
                </button>

                <button
                  onClick={() => setIsRepeating(!isRepeating)}
                  className={`rounded-full p-2 transition-colors ${
                    isRepeating ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Repeat className="h-5 w-5" />
                </button>
              </div>

              {/* Volume & actions */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    toggleFavorite(currentSong.id)
                    registerBehaviorSignal('favorite')
                  }}
                  className="rounded-full p-2 transition-colors hover:bg-secondary/50"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isFavorite ? 'fill-accent text-accent' : 'text-muted-foreground'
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
                  src={currentSong.thumbnailUrl}
                  alt={currentSong.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity hover:opacity-100">
                  <ChevronUp className="h-5 w-5 text-white" />
                </div>
              </motion.button>

              {/* Song info */}
              <div className="flex-1 overflow-hidden">
                <motion.p layoutId="song-title" className="truncate font-semibold">
                  {currentSong.title}
                </motion.p>
                <motion.p layoutId="song-artist" className="truncate text-sm text-muted-foreground">
                  {currentSong.artist}
                </motion.p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    toggleFavorite(currentSong.id)
                    registerBehaviorSignal('favorite')
                  }}
                  className="rounded-full p-2 transition-colors hover:bg-secondary/50"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isFavorite ? 'fill-accent text-accent' : 'text-muted-foreground'
                    }`}
                  />
                </button>

                <button
                  onClick={playPrevious}
                  className="hidden rounded-full p-2 transition-colors hover:bg-secondary/50 sm:block"
                >
                  <SkipBack className="h-5 w-5" />
                </button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={togglePlay}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#EC4899]"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5 fill-white text-white" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
                  )}
                </motion.button>

                <button
                  onClick={playNext}
                  className="hidden rounded-full p-2 transition-colors hover:bg-secondary/50 sm:block"
                >
                  <SkipForward className="h-5 w-5" />
                </button>
              </div>

              {/* Equalizer animation */}
              {isPlaying && (
                <div className="hidden items-end gap-0.5 sm:flex">
                  {[...Array(4)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-0.5 rounded-full bg-primary"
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
