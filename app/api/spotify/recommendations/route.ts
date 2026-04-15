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
  const params = new URLSearchParams(url.searchParams)

  if (!params.get('seed_genres')) {
    return NextResponse.json({ error: 'seed_genres is required' }, { status: 400 })
  }

  if (!params.get('limit')) {
    params.set('limit', '20')
  }

  try {
    const data = await spotifyRequest<{ tracks: unknown[] }>(
      session.accessToken,
      `/recommendations?${params.toString()}`
    )
    return NextResponse.json({ items: data.tracks })
  } catch (error) {
    const apiError = toApiErrorResponse(error)
    return NextResponse.json(apiError.body, { status: apiError.status })
  }
}
