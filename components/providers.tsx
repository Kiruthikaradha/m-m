'use client'

import { SessionProvider } from 'next-auth/react'
import { SpotifyPlayerProvider } from '@/components/spotify-player-provider'

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <SpotifyPlayerProvider>
        {children}
      </SpotifyPlayerProvider>
    </SessionProvider>
  )
}
