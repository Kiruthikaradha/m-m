'use client'

import { motion } from 'framer-motion'
import {
  ArrowLeft,
  User,
  Music,
  Moon,
  Bell,
  LogOut,
  ChevronRight,
  Camera,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { signOut } from 'next-auth/react'
import { useAppStore, type Language } from '@/lib/store'
import { languageNames, languageIcons } from '@/lib/songs'

interface SettingsScreenProps {
  onClose: () => void
  onRescan: () => void
}

export function SettingsScreen({ onClose, onRescan }: SettingsScreenProps) {
  const { user, selectedLanguage, setLanguage, currentMood, logout } = useAppStore()

  const handleLogout = async () => {
    logout()
    await signOut({ redirect: false })
  }

  const languages: Language[] = ['tamil', 'malayalam', 'kannada', 'hindi']

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-background">
      {/* Background */}
      <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-[#8B5CF6]/5 via-[#EC4899]/5 to-[#06B6D4]/5" />

      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 50 }}
        className="relative z-10"
      >
        {/* Header */}
        <header className="glass sticky top-0 z-10 border-b border-border/50">
          <div className="mx-auto flex max-w-2xl items-center gap-4 px-4 py-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-xl hover:bg-secondary/50"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">Settings</h1>
          </div>
        </header>

        <main className="mx-auto max-w-2xl px-4 py-6">
          {/* Profile section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="glass flex items-center gap-4 rounded-2xl p-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] via-[#EC4899] to-[#06B6D4]">
                <User className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold">{user?.name || 'User'}</h2>
                <p className="text-sm text-muted-foreground">{user?.email || 'user@example.com'}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl border-border/50"
              >
                Edit
              </Button>
            </div>
          </motion.section>

          {/* Current mood */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">Current Mood</h3>
            <button
              onClick={onRescan}
              className="glass flex w-full items-center justify-between rounded-2xl p-4 transition-colors hover:bg-secondary/30"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20">
                  <Camera className="h-5 w-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium">
                    {currentMood
                      ? currentMood.charAt(0).toUpperCase() + currentMood.slice(1)
                      : 'Not detected'}
                  </p>
                  <p className="text-sm text-muted-foreground">Tap to rescan your mood</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          </motion.section>

          {/* Language preference */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">Language Preference</h3>
            <div className="glass overflow-hidden rounded-2xl">
              {languages.map((lang, index) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`flex w-full items-center justify-between p-4 transition-colors hover:bg-secondary/30 ${
                    index !== languages.length - 1 ? 'border-b border-border/50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{languageIcons[lang]}</span>
                    <span className="font-medium">{languageNames[lang]}</span>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-full border-2 transition-colors ${
                      selectedLanguage === lang
                        ? 'border-primary bg-primary'
                        : 'border-muted-foreground/50'
                    }`}
                  >
                    {selectedLanguage === lang && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex h-full w-full items-center justify-center"
                      >
                        <div className="h-2 w-2 rounded-full bg-white" />
                      </motion.div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.section>

          {/* Preferences */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">Preferences</h3>
            <div className="glass overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between border-b border-border/50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20">
                    <Moon className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-sm text-muted-foreground">Always enabled</p>
                  </div>
                </div>
                <Switch checked disabled />
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20">
                    <Bell className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium">Notifications</p>
                    <p className="text-sm text-muted-foreground">Get music recommendations</p>
                  </div>
                </div>
                <Switch />
              </div>
            </div>
          </motion.section>

          {/* About */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">About</h3>
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#EC4899] to-[#06B6D4] p-[2px]">
                  <div className="flex h-full w-full items-center justify-center rounded-xl bg-background">
                    <Music className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div>
                  <p className="font-semibold gradient-text">MoodTunes</p>
                  <p className="text-sm text-muted-foreground">Version 1.0.0</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                AI-powered mood-based music player that detects your emotions and creates
                personalized playlists just for you.
              </p>
            </div>
          </motion.section>

          {/* Logout */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full gap-2 rounded-xl border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </Button>
          </motion.section>
        </main>
      </motion.div>
    </div>
  )
}
