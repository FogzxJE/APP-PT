# BrightBoard — 1-on-1 Online Tutoring Classroom

A distraction-free, kid-friendly 1-on-1 online tutoring web application where a **Teacher** and a **Student** meet over live video/audio and collaborate in real time on interactive study materials (images & multi-page PDFs) using an iPad/stylus-ready whiteboard.

---

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide React
- **Interactive Whiteboard:** `tldraw` (canvas drawing, typing, highlighting, background asset locking, live cursors)
- **Real-time Sync & Storage:** `@supabase/supabase-js` (Supabase Realtime Broadcast + Presence on `room-${roomId}`, Supabase Storage bucket `materials`)
- **Video / Audio Call:** `@daily-co/daily-react` & `@daily-co/daily-js` (1-on-1 WebRTC video/audio, mic/camera toggles, screen sharing, plus local camera preview fallback when API keys are absent)
- **PDF Processing:** `pdfjs-dist` (client-side high-res PDF page rendering to PNG blobs)

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css                 # Tailwind v4 theme & touch-safe classroom utilities
│   ├── layout.tsx                  # Root layout & typography
│   ├── page.tsx                    # Lobby page (Create Room / 1-Click Join Room)
│   └── room/
│       └── [roomId]/
│           └── page.tsx            # Full-viewport split-screen classroom workspace
├── components/
│   ├── classroom/
│   │   ├── ClassroomShell.tsx      # Responsive 75/25 desktop & 70/30 mobile split-screen
│   │   ├── ClearBoardModal.tsx     # Teacher-only confirmation dialog for clearing canvas
│   │   ├── QuickJoinGate.tsx       # 1-click entry when student opens a shared room URL
│   │   ├── TeacherMaterialsPanel.tsx # Teacher-only Upload Material dropzone & Clear Board
│   │   ├── VideoSidebar.tsx        # Stacked Teacher/Student feeds + call controls
│   │   └── WhiteboardStage.tsx     # Touch-optimized whiteboard container (Phase 3 tldraw)
│   └── lobby/
│       └── LobbyClient.tsx         # Create / Join room flows & URL/ID parser
├── lib/
│   ├── env.ts                      # Graceful env inspection & setup status helpers
│   ├── room.ts                     # Room ID generator, URL parser, session storage helpers
│   └── supabase/
│       └── client.ts               # Lazy-safe Supabase browser client factory
└── types/
    └── classroom.ts                # Shared Room, Role, Participant & Material types
```

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in:

- `NEXT_PUBLIC_SUPABASE_URL` — from **Supabase Dashboard → Project Settings → API**
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from **Supabase Dashboard → Project Settings → API**
- `NEXT_PUBLIC_SUPABASE_MATERIALS_BUCKET` — `materials` (default)
- `DAILY_API_KEY` — from **Daily Dashboard → Developers → API Keys** (kept server-side)
- `NEXT_PUBLIC_DAILY_DOMAIN` — optional (e.g. `your-school.daily.co`)

> **Local Preview Mode:** If Supabase or Daily.co keys are not configured yet, the application still boots cleanly without crashing and clearly indicates which services are running in local preview mode.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Setup (Storage Bucket + SQL Policies)

Whiteboard stroke sync, live cursors, and viewport spotlighting use **Supabase Realtime Broadcast & Presence** over channel `room-${roomId}` (no database tables are required for real-time canvas sync).

Uploaded images and rendered PDF pages are stored in a Supabase Storage bucket named **`materials`**.

### Option A: Setup via Supabase SQL Editor (Recommended)

Open **Supabase Dashboard → SQL Editor → New Query** and run:

```sql
-- 1. Create the public "materials" storage bucket (max 25 MB per file, images & PDFs)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'materials',
  'materials',
  true,
  26214400,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Allow public read access so Teacher & Student canvases can render uploaded worksheets
DROP POLICY IF EXISTS "Public read access for classroom materials" ON storage.objects;
CREATE POLICY "Public read access for classroom materials"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'materials');

-- 3. Allow uploading study materials to room folders (e.g., rooms/<roomId>/...)
-- Note: For production deployments with user accounts, restrict this policy to authenticated teachers
-- or switch to server-signed upload URLs.
DROP POLICY IF EXISTS "Allow classroom material uploads" ON storage.objects;
CREATE POLICY "Allow classroom material uploads"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (bucket_id = 'materials');

-- 4. Allow replacing/updating uploaded materials if needed
DROP POLICY IF EXISTS "Allow classroom material updates" ON storage.objects;
CREATE POLICY "Allow classroom material updates"
ON storage.objects
FOR UPDATE
TO public
USING (bucket_id = 'materials')
WITH CHECK (bucket_id = 'materials');

-- 5. Allow teacher cleanup when clearing board materials
DROP POLICY IF EXISTS "Allow classroom material deletes" ON storage.objects;
CREATE POLICY "Allow classroom material deletes"
ON storage.objects
FOR DELETE
TO public
USING (bucket_id = 'materials');
```

### Option B: Verify Realtime is Enabled

1. Go to **Supabase Dashboard → Project Settings → API** and copy your **Project URL** and **`anon` public key** into `.env.local`.
2. Ensure **Realtime** is enabled for your project (enabled by default on new Supabase projects). No Postgres CDC publication is needed because `room-${roomId}` uses ephemeral Broadcast & Presence channels.

### Optional: Persist Classroom Session Metadata (SQL)

If you later want to log active rooms or track uploaded worksheet history across refreshes, you can optionally create a `classroom_sessions` table:

```sql
CREATE TABLE IF NOT EXISTS public.classroom_sessions (
  room_id TEXT PRIMARY KEY,
  teacher_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.classroom_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous classroom session lookup"
ON public.classroom_sessions
FOR SELECT
TO public
USING (true);

CREATE POLICY "Allow creating classroom sessions"
ON public.classroom_sessions
FOR INSERT
TO public
WITH CHECK (true);
```

---

## Daily.co Video Setup

1. Create a free account at [https://www.daily.co/](https://www.daily.co/).
2. Copy your **API Key** from **Developers → API Keys** into `DAILY_API_KEY` in `.env.local`.
3. Never expose `DAILY_API_KEY` to the browser — the app provisions rooms via a server-side Next.js Route Handler.

---

## Build Roadmap

- **Phase 1:** Project initialization, core dependencies, `.env.example`, Supabase Storage SQL & `README.md`
- **Phase 2:** Lobby (`/`) and responsive 75/25 Split-Screen Classroom (`/room/[roomId]`)
- **Phase 3:** `tldraw` canvas + Supabase Realtime sync (`room-${roomId}`), live cursors & "Follow Teacher" spotlight
- **Phase 4:** Image & multi-page PDF upload pipeline (`pdfjs-dist` → Supabase Storage → locked background canvas shapes)
- **Phase 5:** Daily.co 1-on-1 WebRTC video/audio & screen share with local camera preview fallback
