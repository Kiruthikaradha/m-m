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
  const limit = Number(url.searchParams.get('limit') || '20')
  const top = url.searchParams.get('top') === 'true'

  try {
    if (top) {
      const data = await spotifyRequest<{ items: unknown[] }>(
        session.accessToken,
        `/me/top/tracks?limit=${Math.min(Math.max(limit, 1), 50)}&time_range=short_term`
      )
      return NextResponse.json({ items: data.items })
    }

    const data = await spotifyRequest<{ items: Array<{ track: unknown }> }>(
      session.accessToken,
      `/me/player/recently-played?limit=${Math.min(Math.max(limit, 1), 50)}`
    )
    return NextResponse.json({ items: data.items.map((item) => item.track) })
  } catch (error) {
    const apiError = toApiErrorResponse(error)
    return NextResponse.json(apiError.body, { status: apiError.status })
  }
}
