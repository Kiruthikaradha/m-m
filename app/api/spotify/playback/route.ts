import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { spotifyRequest, toApiErrorResponse } from '@/lib/spotify-server'

interface PlaybackRequestBody {
  action:
    | 'play'
    | 'pause'
    | 'next'
    | 'previous'
    | 'seek'
    | 'volume'
    | 'transfer'
    | 'state'
  deviceId?: string
  uris?: string[]
  positionMs?: number
  volumePercent?: number
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json()) as PlaybackRequestBody

  try {
    if (body.action === 'state') {
      const state = await spotifyRequest<unknown>(session.accessToken, '/me/player')
      return NextResponse.json({ state })
    }

    if (body.action === 'transfer' && body.deviceId) {
      await spotifyRequest<null>(session.accessToken, '/me/player', {
        method: 'PUT',
        body: JSON.stringify({ device_ids: [body.deviceId], play: false }),
      })
      return NextResponse.json({ ok: true })
    }

    if (!body.deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }

    if (body.action === 'play') {
      await spotifyRequest<null>(session.accessToken, `/me/player/play?device_id=${body.deviceId}`, {
        method: 'PUT',
        body: JSON.stringify({
          uris: body.uris,
          position_ms: body.positionMs,
        }),
      })
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'pause') {
      await spotifyRequest<null>(session.accessToken, `/me/player/pause?device_id=${body.deviceId}`, {
        method: 'PUT',
      })
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'next') {
      await spotifyRequest<null>(session.accessToken, `/me/player/next?device_id=${body.deviceId}`, {
        method: 'POST',
      })
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'previous') {
      await spotifyRequest<null>(session.accessToken, `/me/player/previous?device_id=${body.deviceId}`, {
        method: 'POST',
      })
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'seek' && typeof body.positionMs === 'number') {
      await spotifyRequest<null>(
        session.accessToken,
        `/me/player/seek?position_ms=${Math.max(0, Math.round(body.positionMs))}&device_id=${body.deviceId}`,
        { method: 'PUT' }
      )
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'volume' && typeof body.volumePercent === 'number') {
      await spotifyRequest<null>(
        session.accessToken,
        `/me/player/volume?volume_percent=${Math.max(0, Math.min(100, Math.round(body.volumePercent)))}&device_id=${body.deviceId}`,
        { method: 'PUT' }
      )
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Invalid playback action payload' }, { status: 400 })
  } catch (error) {
    const apiError = toApiErrorResponse(error)
    return NextResponse.json(apiError.body, { status: apiError.status })
  }
}
