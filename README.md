# CoupleSync

A private music + voice + chat room for exactly two people. Built with Next.js 15, TypeScript, Tailwind, Prisma/PostgreSQL, Socket.IO, and LiveKit (WebRTC).

This is a complete, working codebase — but it talks to several real third-party services (Google, YouTube, LiveKit, a Postgres database, an email sender). You'll need free accounts with each before it fully works. Everything below tells you exactly where to get each key.

---

## 1. Prerequisites

- Node.js 20+
- A PostgreSQL database (easiest: a free [Supabase](https://supabase.com) or [Neon](https://neon.tech) project — or run Postgres locally / via Docker)

```bash
npm install
cp .env.example .env
```

Now fill in `.env`. Here's where each value comes from:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Supabase/Neon/Railway connection string, or your local Postgres |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth Client ID (type "Web application", add `http://localhost:3000/api/auth/callback/google` as a redirect URI) |
| `EMAIL_SERVER_*` / `EMAIL_FROM` | Any SMTP provider for the OTP login emails — [Resend](https://resend.com) has a generous free tier with SMTP credentials |
| `YOUTUBE_API_KEY` | Same Google Cloud project → enable **"YouTube Data API v3"** → Credentials → API Key |
| `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` / `LIVEKIT_URL` / `NEXT_PUBLIC_LIVEKIT_URL` | Free project at [cloud.livekit.io](https://cloud.livekit.io) → Settings → Keys |
| `TENOR_API_KEY` *(optional)* | Free key at [tenor.com/developer](https://tenor.com/gifapi) — only needed for GIFs in chat; everything else works without it |
| `ADMIN_EMAILS` | Your own email — makes you an admin after you run the seed script (step 4) |

---

## 2. Database

```bash
npm run db:push      # creates all tables from prisma/schema.prisma
npm run db:studio    # optional: opens a GUI to browse your data
```

## 3. Run the app

CoupleSync needs **two processes**: the Next.js app, and a small standalone Socket.IO server (real-time sync/chat/presence can't run inside Next's serverless API routes — they need a long-lived connection).

```bash
npm run dev:all
```

This runs both together. (Or in two terminals: `npm run dev` and `npm run dev:socket`.)

Open **http://localhost:3000**.

## 4. Make yourself an admin (optional)

1. Sign in once through the app (Google or email code).
2. Run:
   ```bash
   npm run db:seed
   ```
   This promotes every email in `ADMIN_EMAILS` to admin. You'll see an admin shield icon in the navbar and can visit `/admin`.

## 5. Try it with a partner

1. Sign in as yourself, go to `/pair`, copy your invite code.
2. Open an incognito window (or have your partner sign in on their own device), paste the code in "Have a code?".
3. You're paired — create a room from the dashboard and start adding songs.

---

## How the realtime sync actually works

Both partners' browsers each load and play the YouTube video **independently** through their own embedded YouTube player — CoupleSync never re-streams audio/video (that would violate YouTube's terms and add huge latency). What's synchronized is the small set of *events*: play, pause, seek, skip, queue changes. When one partner hits play, that event is broadcast over Socket.IO and the other player is told to seek + play to match.

Voice chat is real, two-way audio over WebRTC via LiveKit — separate from the YouTube audio, so you can talk while the song plays.

## Known limitations / good next steps

- **Race condition on song-end**: both players may detect "video ended" within milliseconds of each other and both call the advance-track endpoint. It's harmless (worst case: a song gets skipped twice), but a production version should make one partner "authoritative" for advancing tracks.
- **Voice notes store audio as base64 in Postgres** for zero-setup simplicity. Swap `/api/voicenotes` to upload to S3 / Vercel Blob / Supabase Storage first for real usage.
- **Streak calculations** (`currentStreakDays` / `longestStreakDays` in Analytics) aren't computed yet — `totalSongsTogether` and `totalMinutesTogether` are. Add a daily job or compute-on-read function over `ListeningHistory`.
- **PWA icons** referenced in `public/manifest.json` (`/icons/icon-192.png`, `/icons/icon-512.png`) aren't included — drop your own square PNGs in `public/icons/`.
- **Push notifications**: the service worker (`public/sw.js`) has a `push` handler ready, but nothing yet calls the Web Push API to actually send one — wire that into the notification-creation points in the API routes (e.g. `/api/favorites`, `/api/couple/accept`) using `web-push` + stored subscription objects.

## Deployment

- **Next.js app** → Vercel (works out of the box with this structure).
- **Socket.IO server** (`server/socket-server.ts`) → needs a host that supports persistent connections — Railway, Fly.io, or Render all work well. Vercel's serverless functions cannot run it. Build with `npm run build:socket`, start with `npm run start:socket`.
- **Database** → Supabase or Neon Postgres (same `DATABASE_URL` from local dev works in prod).
- Update `NEXTAUTH_URL`, `NEXT_PUBLIC_SOCKET_URL`, and the Google OAuth redirect URI to your production domain.

## Project structure

```
prisma/schema.prisma     All 19 tables (users, couples, rooms, queue, chat, voice, favorites, playlists, memories, analytics, timeline, notifications…)
server/socket-server.ts  Standalone realtime server (sync, chat, presence, reactions, voice signaling)
src/app/                 Pages (App Router) + API routes
src/components/          UI organized by feature (room, dashboard, playlists, admin…)
src/hooks/                useRoomSync (playback sync), useVoiceChat (LiveKit), usePresence
src/lib/                  Prisma client, auth config, YouTube/LiveKit/email/OTP helpers
```
