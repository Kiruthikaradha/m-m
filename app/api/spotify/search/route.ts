import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { spotifyRequest, toApiErrorResponse } from '@/lib/spotify-server'

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const url = new URL(request.url)
  const q = url.searchParams.get('q') || ''
  const limit = Number(url.searchParams.get('limit') || '20')
  const market = url.searchParams.get('market')

  if (!q.trim()) {
    return NextResponse.json({ items: [] })
  }

  const params = new URLSearchParams({
    q,
    type: 'track',
    limit: String(Math.min(Math.max(limit, 1), 50)),
  })

  if (market) {
    params.set('market', market)
  }

  try {
    const data = await spotifyRequest<{ tracks: { items: unknown[] } }>(
      session.accessToken,
      `/search?${params.toString()}`
    )
    return NextResponse.json({ items: data.tracks.items })
  } catch (error) {
    const apiError = toApiErrorResponse(error)
    return NextResponse.json(apiError.body, { status: apiError.status })
  }
}
