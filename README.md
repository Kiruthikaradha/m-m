# MoodTunes

MoodTunes supports two runtime modes:

- Demo mode (no Spotify credentials required)
- Spotify mode (OAuth + Spotify Web Playback)

Spotify integration now runs through internal server routes (`/api/spotify/*`) for better error handling, retry behavior, and session-aware security.

## Requirements

- Node.js 20+
- npm 10+

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env template:

```bash
copy .env.example .env.local
```

3. Demo mode only:

- Keep Spotify variables empty in `.env.local`.
- Run the app and choose `Continue without Spotify (Demo Mode)`.

4. Spotify mode:

- Fill `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `NEXT_PUBLIC_SPOTIFY_CLIENT_ID`.
- Keep `NEXTAUTH_URL` and `NEXTAUTH_SECRET` set.

5. Optional hybrid mood tuning:

- `NEXT_PUBLIC_MOOD_FACE_WEIGHT` (default 0.65)
- `NEXT_PUBLIC_MOOD_BEHAVIOR_BASE_WEIGHT` (default 0.35)

## Run

```bash
npm run dev
```

## Quality Gate Commands

```bash
npm run lint
npm run build
```

## Verification Checklist

- `npm install` completes successfully
- `npm run lint` reports zero errors
- `npm run build` succeeds
- Demo mode works without Spotify credentials
- Spotify mode works when Spotify credentials are configured
- Spotify routes respond through `/api/spotify/search|recommendations|recent|playback`
- Mood prediction stabilizes from camera first, then adapts using play/skip/favorite/search behavior
