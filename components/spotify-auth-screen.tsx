'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { signIn } from 'next-auth/react'
import { Music2, Headphones, Sparkles, Zap, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SpotifyAuthScreenProps {
  onComplete: () => void
}

export function SpotifyAuthScreen({ onComplete }: SpotifyAuthScreenProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isSpotifyConfigured = Boolean(process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID)

  const handleSpotifyLogin = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await signIn('spotify', { 
        redirect: false,
        callbackUrl: window.location.href
      })

      if (result?.error) {
        setError('Failed to connect with Spotify. Please try again.')
        setIsLoading(false)
      } else if (result?.ok) {
        onComplete()
      } else {
        setError('Spotify login is currently unavailable. Continue in demo mode.')
        setIsLoading(false)
      }
    } catch {
      setError('An unexpected error occurred. Please try again.')
      setIsLoading(false)
    }
  }

  const handleSkipAuth = () => {
    // Allow demo mode without Spotify
    onComplete()
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background p-4">
      {/* Animated background */}
      <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-[#1DB954]/20 via-[#191414]/10 to-[#1DB954]/10" />

      {/* Floating elements */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-32 w-32 rounded-full bg-[#1DB954]/10 blur-3xl"
            initial={{ x: `${(i * 27) % 100 - 50}%`, y: `${(i * 19) % 100}%` }}
            animate={{
              x: [
                `${(i * 27) % 100 - 50}%`,
                `${((i + 1) * 37) % 100 - 50}%`,
                `${((i + 2) * 17) % 100 - 50}%`,
              ],
              y: [
                `${(i * 19) % 100}%`,
                `${((i + 3) * 13) % 100}%`,
                `${((i + 4) * 23) % 100}%`,
              ],
            }}
            transition={{
              duration: 20 + i * 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="mb-8 flex justify-center"
        >
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#1DB954] to-[#1ed760] p-[3px] shadow-lg shadow-[#1DB954]/30">
              <div className="flex h-full w-full items-center justify-center rounded-3xl bg-background">
                <Music2 className="h-12 w-12 text-[#1DB954]" />
              </div>
            </div>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#1DB954]"
            >
              <Sparkles className="h-3 w-3 text-white" />
            </motion.div>
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-8 text-center"
        >
          <h1 className="text-3xl font-bold">
            <span className="text-[#1DB954]">Mood</span>Tunes
          </h1>
          <p className="mt-2 text-muted-foreground">
            AI-powered music for your emotions
          </p>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-8 space-y-3"
        >
          {[
            { icon: Headphones, text: 'Stream millions of songs from Spotify' },
            { icon: Sparkles, text: 'AI detects your mood from your face' },
            { icon: Zap, text: 'Get personalized playlists instantly' },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="glass flex items-center gap-3 rounded-xl p-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1DB954]/20">
                <feature.icon className="h-5 w-5 text-[#1DB954]" />
              </div>
              <span className="text-sm">{feature.text}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 flex items-center gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4" />
            {error}
          </motion.div>
        )}

        {/* Spotify login button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="space-y-3"
        >
          <Button
            onClick={handleSpotifyLogin}
            disabled={isLoading || !isSpotifyConfigured}
            className="h-14 w-full gap-3 rounded-2xl bg-[#1DB954] text-lg font-semibold text-white hover:bg-[#1ed760]"
          >
            {isLoading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
              />
            ) : (
              <>
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                </svg>
                Continue with Spotify
              </>
            )}
          </Button>
          {!isSpotifyConfigured && (
            <p className="text-center text-xs text-muted-foreground">
              Spotify credentials are not configured. Demo mode is available.
            </p>
          )}

          <Button
            variant="ghost"
            onClick={handleSkipAuth}
            className="w-full text-muted-foreground hover:text-foreground"
          >
            Continue without Spotify (Demo Mode)
          </Button>
        </motion.div>

        {/* Terms */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6 text-center text-xs text-muted-foreground"
        >
          By continuing, you agree to our Terms of Service and Privacy Policy.
          Spotify Premium required for full playback.
        </motion.p>
      </motion.div>
    </div>
  )
}
