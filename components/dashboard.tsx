'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Home,
  Heart,
  Clock,
  Settings,
  ChevronRight,
  Play,
  Music2,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppStore } from '@/lib/store'
import {
  getPlaylistByMoodAndLanguage,
  getAllSongsByLanguage,
  languageNames,
  moodEmojis,
  type Song,
} from '@/lib/songs'

interface DashboardProps {
  onOpenSettings: () => void
}

const moodGradients = {
  energetic: 'from-[#F97316] via-[#EF4444] to-[#EC4899]',
  sad: 'from-[#3B82F6] via-[#6366F1] to-[#8B5CF6]',
  relax: 'from-[#8B5CF6] via-[#A855F7] to-[#D946EF]',
  mixed: 'from-[#8B5CF6] via-[#EC4899] to-[#06B6D4]',
  happy: 'from-[#22C55E] via-[#10B981] to-[#06B6D4]',
}

export function Dashboard({ onOpenSettings }: DashboardProps) {
  const {
    currentMood,
    selectedLanguage,
    setCurrentSong,
    setPlaylist,
    favorites,
    recentlyPlayed,
    registerBehaviorSignal,
    registerMoodHint,
  } = useAppStore()

  const [activeTab, setActiveTab] = useState<'home' | 'favorites' | 'recent'>('home')
  const [searchQuery, setSearchQuery] = useState('')

  const playlist = useMemo<Song[]>(() => {
    if (selectedLanguage && currentMood) {
      return getPlaylistByMoodAndLanguage(currentMood, selectedLanguage)
    } else if (selectedLanguage) {
      return getAllSongsByLanguage(selectedLanguage)
    }
    return []
  }, [selectedLanguage, currentMood])

  useEffect(() => {
    setPlaylist(playlist)
  }, [playlist, setPlaylist])

  const filteredPlaylist = searchQuery
    ? playlist.filter(
        (song) =>
          song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          song.artist.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : playlist

  const displayedSongs =
    activeTab === 'favorites'
      ? playlist.filter((s) => favorites.includes(s.id))
      : activeTab === 'recent'
        ? recentlyPlayed
        : filteredPlaylist

  const handlePlaySong = (song: Song) => {
    setCurrentSong(song)
    registerBehaviorSignal('play')
    registerMoodHint(song.mood)
  }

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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#EC4899] to-[#06B6D4] p-[2px]">
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-background">
                <Music2 className="h-5 w-5 text-primary" />
              </div>
            </div>
            <span className="gradient-text hidden text-xl font-bold sm:block">MoodTunes</span>
          </div>

          {/* Search */}
          <div className="relative mx-4 max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search songs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 rounded-xl border-border/50 bg-secondary/30 pl-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899]">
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

            <div className="relative z-10">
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
                {displayedSongs.length} songs curated for your mood
              </p>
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
                  ? 'bg-primary/20 text-primary hover:bg-primary/30'
                  : 'hover:bg-secondary/50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </Button>
          ))}
        </div>

        {/* Songs grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {displayedSongs.length > 0 ? (
              displayedSongs.map((song, index) => (
                <SongCard
                  key={song.id}
                  song={song}
                  index={index}
                  onPlay={() => handlePlaySong(song)}
                  isFavorite={favorites.includes(song.id)}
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
                activeTab === item.id ? 'text-primary' : 'text-muted-foreground'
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

interface SongCardProps {
  song: Song
  index: number
  onPlay: () => void
  isFavorite: boolean
}

function SongCard({ song, index, onPlay, isFavorite }: SongCardProps) {
  const { toggleFavorite } = useAppStore()

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.02 }}
      className="glass group relative overflow-hidden rounded-2xl transition-all hover:ring-1 hover:ring-primary/50"
    >
      <div className="flex items-center gap-4 p-4">
        {/* Thumbnail */}
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl">
          <img
            src={song.thumbnailUrl}
            alt={song.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-110"
          />
          {/* Play overlay */}
          <button
            onClick={onPlay}
            className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
              <Play className="h-5 w-5 fill-white text-white" />
            </div>
          </button>
        </div>

        {/* Info */}
        <div className="flex-1 overflow-hidden">
          <h3 className="truncate font-semibold">{song.title}</h3>
          <p className="truncate text-sm text-muted-foreground">{song.artist}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleFavorite(song.id)}
            className="rounded-full p-2 transition-colors hover:bg-secondary/50"
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                isFavorite ? 'fill-accent text-accent' : 'text-muted-foreground'
              }`}
            />
          </button>
          <button
            onClick={onPlay}
            className="rounded-full p-2 transition-colors hover:bg-secondary/50"
          >
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
