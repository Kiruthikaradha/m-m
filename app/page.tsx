'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useSession } from 'next-auth/react'
import { SplashScreen } from '@/components/splash-screen'
import { SpotifyAuthScreen } from '@/components/spotify-auth-screen'
import { CameraScreen } from '@/components/camera-screen'
import { EmotionResult } from '@/components/emotion-result'
import { LanguageSelection } from '@/components/language-selection'
import { SpotifyDashboard } from '@/components/spotify-dashboard'
import { Dashboard } from '@/components/dashboard'
import { SpotifyMusicPlayer } from '@/components/spotify-music-player'
import { MusicPlayer } from '@/components/music-player'
import { SettingsScreen } from '@/components/settings-screen'
import { useAppStore } from '@/lib/store'

type AppStep = 'splash' | 'auth' | 'camera' | 'emotion' | 'language' | 'dashboard' | 'settings'

export default function Home() {
  const { data: session, status } = useSession()
  const { 
    hasCompletedOnboarding, 
    selectedLanguage,
    setOnboardingComplete,
    detectedEmotion,
  } = useAppStore()
  
  const [currentStep, setCurrentStep] = useState<AppStep>('splash')
  const [showSettings, setShowSettings] = useState(false)
  const [isSpotifyMode, setIsSpotifyMode] = useState(false)

  // Check if user has Spotify session
  useEffect(() => {
    if (status === 'authenticated' && session?.accessToken) {
      setIsSpotifyMode(true)
    }
  }, [session, status])

  // Determine initial step after splash
  useEffect(() => {
    if (currentStep === 'splash') return

    // Skip auth check if loading
    if (status === 'loading') return

    const isAuthenticated = status === 'authenticated' || hasCompletedOnboarding

    if (!isAuthenticated && currentStep === 'auth') {
      // Stay on auth
      return
    }

    if (hasCompletedOnboarding && selectedLanguage && currentStep !== 'settings') {
      if (currentStep !== 'dashboard') {
        setCurrentStep('dashboard')
      }
    }
  }, [hasCompletedOnboarding, selectedLanguage, detectedEmotion, currentStep, status])

  const handleSplashComplete = () => {
    if (status === 'authenticated') {
      if (hasCompletedOnboarding && selectedLanguage) {
        setCurrentStep('dashboard')
      } else {
        setCurrentStep('camera')
      }
    } else {
      setCurrentStep('auth')
    }
  }

  const handleAuthComplete = () => {
    // Check if user is now authenticated with Spotify
    if (status === 'authenticated') {
      setIsSpotifyMode(true)
    }
    
    if (hasCompletedOnboarding && selectedLanguage) {
      setCurrentStep('dashboard')
    } else {
      setCurrentStep('camera')
    }
  }

  const handleCameraComplete = () => {
    setCurrentStep('emotion')
  }

  const handleEmotionComplete = () => {
    if (selectedLanguage) {
      setOnboardingComplete()
      setCurrentStep('dashboard')
    } else {
      setCurrentStep('language')
    }
  }

  const handleLanguageComplete = () => {
    setOnboardingComplete()
    setCurrentStep('dashboard')
  }

  const handleRescan = () => {
    setShowSettings(false)
    setCurrentStep('camera')
  }

  // Determine which dashboard and player to show
  const DashboardComponent = isSpotifyMode ? SpotifyDashboard : Dashboard
  const PlayerComponent = isSpotifyMode ? SpotifyMusicPlayer : MusicPlayer

  return (
    <main className="relative min-h-screen">
      <AnimatePresence mode="wait">
        {currentStep === 'splash' && (
          <SplashScreen key="splash" onComplete={handleSplashComplete} />
        )}

        {currentStep === 'auth' && (
          <SpotifyAuthScreen key="auth" onComplete={handleAuthComplete} />
        )}

        {currentStep === 'camera' && (
          <CameraScreen key="camera" onComplete={handleCameraComplete} />
        )}

        {currentStep === 'emotion' && (
          <EmotionResult key="emotion" onComplete={handleEmotionComplete} />
        )}

        {currentStep === 'language' && (
          <LanguageSelection key="language" onComplete={handleLanguageComplete} />
        )}

        {currentStep === 'dashboard' && !showSettings && (
          <DashboardComponent key="dashboard" onOpenSettings={() => setShowSettings(true)} />
        )}

        {showSettings && (
          <SettingsScreen 
            key="settings" 
            onClose={() => setShowSettings(false)} 
            onRescan={handleRescan}
          />
        )}
      </AnimatePresence>

      {/* Music player - always visible when on dashboard */}
      {currentStep === 'dashboard' && <PlayerComponent />}
    </main>
  )
}
