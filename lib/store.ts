import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Emotion = 'happy' | 'sad' | 'angry' | 'neutral' | 'surprise'
export type Mood = 'energetic' | 'sad' | 'relax' | 'mixed' | 'happy'
export type Language = 'tamil' | 'malayalam' | 'kannada' | 'hindi'

export interface Song {
  id: string
  title: string
  artist: string
  language: Language
  mood: Mood
  thumbnailUrl: string
  audioUrl: string
  duration: number
}

export interface User {
  id: string
  email: string
  name: string
}

interface AppState {
  // Auth
  user: User | null
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void

  // Emotion
  detectedEmotion: Emotion | null
  currentMood: Mood | null
  emotionConfidence: number
  setEmotion: (emotion: Emotion, confidence: number) => void

  // Language
  selectedLanguage: Language | null
  setLanguage: (language: Language) => void

  // Music
  currentSong: Song | null
  playlist: Song[]
  isPlaying: boolean
  volume: number
  progress: number
  favorites: string[]
  recentlyPlayed: Song[]
  setCurrentSong: (song: Song | null) => void
  setPlaylist: (songs: Song[]) => void
  togglePlay: () => void
  setVolume: (volume: number) => void
  setProgress: (progress: number) => void
  toggleFavorite: (songId: string) => void
  addToRecentlyPlayed: (song: Song) => void
  playNext: () => void
  playPrevious: () => void

  // App state
  currentStep: 'splash' | 'auth' | 'camera' | 'emotion' | 'language' | 'dashboard' | 'settings'
  setStep: (step: AppState['currentStep']) => void
  hasCompletedOnboarding: boolean
  setOnboardingComplete: () => void
}

// Emotion to Mood mapping
export const emotionToMood: Record<Emotion, Mood> = {
  happy: 'energetic',
  sad: 'sad',
  angry: 'relax',
  neutral: 'mixed',
  surprise: 'happy',
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      login: async (email, password) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000))
        if (email && password.length >= 6) {
          const user = { id: '1', email, name: email.split('@')[0] }
          set({ user, isAuthenticated: true })
          return true
        }
        return false
      },
      signup: async (email, password, name) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000))
        if (email && password.length >= 6) {
          const user = { id: '1', email, name }
          set({ user, isAuthenticated: true })
          return true
        }
        return false
      },
      logout: () => set({ user: null, isAuthenticated: false, currentStep: 'auth' }),

      // Emotion
      detectedEmotion: null,
      currentMood: null,
      emotionConfidence: 0,
      setEmotion: (emotion, confidence) =>
        set({ detectedEmotion: emotion, currentMood: emotionToMood[emotion], emotionConfidence: confidence }),

      // Language
      selectedLanguage: null,
      setLanguage: (language) => set({ selectedLanguage: language }),

      // Music
      currentSong: null,
      playlist: [],
      isPlaying: false,
      volume: 0.7,
      progress: 0,
      favorites: [],
      recentlyPlayed: [],
      setCurrentSong: (song) => {
        if (song) {
          get().addToRecentlyPlayed(song)
        }
        set({ currentSong: song, isPlaying: !!song, progress: 0 })
      },
      setPlaylist: (songs) => set({ playlist: songs }),
      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
      setVolume: (volume) => set({ volume }),
      setProgress: (progress) => set({ progress }),
      toggleFavorite: (songId) =>
        set((state) => ({
          favorites: state.favorites.includes(songId)
            ? state.favorites.filter((id) => id !== songId)
            : [...state.favorites, songId],
        })),
      addToRecentlyPlayed: (song) =>
        set((state) => {
          const filtered = state.recentlyPlayed.filter((s) => s.id !== song.id)
          return { recentlyPlayed: [song, ...filtered].slice(0, 20) }
        }),
      playNext: () => {
        const { playlist, currentSong } = get()
        if (!currentSong || playlist.length === 0) return
        const currentIndex = playlist.findIndex((s) => s.id === currentSong.id)
        const nextIndex = (currentIndex + 1) % playlist.length
        get().setCurrentSong(playlist[nextIndex])
      },
      playPrevious: () => {
        const { playlist, currentSong } = get()
        if (!currentSong || playlist.length === 0) return
        const currentIndex = playlist.findIndex((s) => s.id === currentSong.id)
        const prevIndex = currentIndex === 0 ? playlist.length - 1 : currentIndex - 1
        get().setCurrentSong(playlist[prevIndex])
      },

      // App state
      currentStep: 'splash',
      setStep: (step) => set({ currentStep: step }),
      hasCompletedOnboarding: false,
      setOnboardingComplete: () => set({ hasCompletedOnboarding: true }),
    }),
    {
      name: 'moodtunes-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        selectedLanguage: state.selectedLanguage,
        favorites: state.favorites,
        recentlyPlayed: state.recentlyPlayed,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        volume: state.volume,
      }),
    }
  )
)
