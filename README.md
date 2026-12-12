# IB AI — Imagination Without Limits

A complete, production-ready AI image-generation web app. Describe anything in
plain language and a real image model (FLUX by default) generates it — free,
no sign-up required, with optional accounts, a community gallery, and honest
free-tier limits.

## Quick start (works in ~2 minutes, zero API keys)

```bash
npm install
cp .env.example .env.local   # optional — defaults already run free
npm run build
npm start                    # http://localhost:3000
# dev alternative: npm run dev
```

No keys needed: the default provider is **Pollinations FLUX** (free, no key).

## Features

- **Real text-to-image generation** — photorealistic, anime, 3D, digital art,
  cinematic, fantasy, minimalist, watercolor, pixel art, custom. Aspect ratios
  1:1 · 3:4 · 4:3 · 16:9 · 9:16, quality Standard/High/Ultra (resolution),
  1/2/4 images, negative prompt, seed, model selection — every control is wired.
- **Enhance Prompt** — rewrites a rough idea with lighting, composition, camera,
  atmosphere and detail (LLM when a key/text API is available, otherwise a
  built-in compositional enhancer). Always editable before generating.
- **Discovery** — "What will you create today?" with 12 categories; previews are
  real on-the-fly generations from those prompts. **Surprise Me** dice.
- **Results workspace** — responsive grid, loading states, full-screen preview,
  download (full size), regenerate, remix variation, copy prompt, like/favorite,
  share link, delete, public/private toggle.
- **Explore gallery** — only real user generations (no fake seeded content),
  searchable, filterable by category, sortable by recent/most loved.
- **Accounts (optional)** — email + Google sign-in, guest history that migrates
  to your account on sign-up, saved favorites, profile stats, settings
  (defaults, privacy), JSON data export, account deletion.
- **All 10 pages** — Home/Generate, Explore, My Creations, Favorites, Image
  detail (`/image/[id]`), Profile, Settings, About, Privacy, Terms.

## Honest free-tier limits (no pretence of infinite free capacity)

| Thing | Reality |
|---|---|
| Default model | FLUX Schnell/Turbo via Pollinations — genuinely free, no key |
| Speed | Cached/similar prompts return in seconds; fresh generations ~10–40s |
| Provider caps | Pollinations free anonymous tier: **~1 image / 45s per IP** (402 `FREE_LIMIT` with a retry hint). IB AI respects this automatically with backoff retries, so 4-image batches can take a few minutes free. A free `POLLINATIONS_KEY` raises the cap. IB AI also adds gentle fair-use limits (`RATE_MAX_PER_MIN=6`, `RATE_MAX_PER_HOUR=120`) so bots can't starve real users — abuse brakes, not a paywall |
| Text enhance | Free text API when available; rate-limited IPs fall back to the local enhancer |
| Availability | At peak times the free provider can return "busy" — the UI shows a clear message and retry guidance |

Swap in capacity any time with one env var (see Providers).

## Providers (modular — `lib/providers/index.ts`)

| `AI_PROVIDER` | Model(s) | Cost | Key |
|---|---|---|---|
| `pollinations` (default) | FLUX.1 Schnell, Turbo | Free | none (optional `POLLINATIONS_KEY` raises limits) |
| `huggingface` | FLUX.1 Schnell/Dev | Free tier | `HF_TOKEN` |
| `openai` | GPT Image 1 | Paid per image | `OPENAI_API_KEY` |

Users can also pick any configured model in the UI; unconfigured paid/HF models
return a clear "needs API key" server error. To add a provider, implement
`ImageProvider` and register it — nothing else changes.

## Architecture

```
app/            Next.js App Router pages + API routes (server-only keys)
components/     Logo (custom IB monogram), GenerateStudio, Gallery, ImageCard,
                Lightbox, Navbar, Footer, Toast
lib/
  providers/    Pollinations / HuggingFace / OpenAI behind one interface
  db.ts         File-backed store (.data/db.json + .data/images) — swap for
                Supabase/Postgres + Storage for multi-instance production
  auth.ts       scrypt passwords, httpOnly sessions, guest sessions, Google OAuth flow in app/api/auth/google
  enhance.ts    LLM → free text API → local compositional enhancer
  ratelimit.ts  Fair-use token buckets (move to Redis for multi-instance)
  safety.ts     Prompt validation/safety checks
  constants.ts  Design-system enums: aspects, qualities, styles
```

**Security:** API keys only in server env vars · httpOnly SameSite cookies ·
input validation everywhere · scrypt password hashing · private images 404 for
non-owners · rate limiting · prompt safety filters.

**Database note:** the zero-config file store is perfect for a single server /
VPS / demo. For horizontally-scaled production replace `lib/db.ts` with
Supabase (Postgres + Storage) keeping the same record shapes in `lib/types.ts`;
the Google/email auth already follows standard OAuth patterns.

## Deploy

### Option A — VPS / any Node host (recommended for the file store)
```bash
git clone <repo> && cd app
npm install && cp .env.example .env.local   # edit keys as needed
npm run build && npm start                   # serve on :3000 behind your reverse proxy (nginx/Caddy)
```
Persist `./.data` (or set `DATA_DIR` to a volume). Put HTTPS in front.

### Option B — Vercel
Import the repo, set env vars in the dashboard. Note: serverless filesystems
are ephemeral — generations won't persist reliably. For Vercel, first move
`lib/db.ts` to Supabase/Upstash (documented above) and set `AI_PROVIDER`
(and keys) accordingly.

### Google sign-in (optional)
1. Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Web client.
2. Authorized redirect URI: `https://YOUR-DOMAIN/api/auth/google/callback`
3. Set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`. Email auth works without it.

## Environment variables

See `.env.example` — `AI_PROVIDER`, `POLLINATIONS_KEY`, `HF_TOKEN`,
`OPENAI_API_KEY`, `GOOGLE_CLIENT_ID/SECRET`, `DATA_DIR`, `RATE_MAX_*`.

## Design system

Mint/emerald per spec: Primary `#10B981`, Deep `#064E3B`, Mint `#D1FAE5`,
Background `#F7FCF9`, Ink `#172B23`, Muted `#718078`. Custom IB monogram logo
(`components/Logo.tsx`, `app/icon.svg` favicon), rounded soft-shadow cards,
mobile-first responsive layout, lightweight (no heavy component libraries).

## Verification performed

Production build passes; live-tested: image generation (real FLUX JPEG
returned and saved), prompt enhancement, download, gallery/search/filter,
like/favorite, public/private + delete, guest flow, email sign-up/login,
settings save, error/validation paths, mobile layout. Generation latency
depends on the free provider (see limits above).
