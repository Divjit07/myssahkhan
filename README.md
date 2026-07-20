# Myssah — Official Artist Site

Cinematic one-page storyboard site for Myssah, built with Next.js (App
Router) + GSAP ScrollTrigger + Lenis, deployed on Vercel. Booking inquiries
are delivered by email via Resend. See `prd-myssah-website.md` for the full
product spec this build implements.

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- GSAP + ScrollTrigger (`@gsap/react`'s `useGSAP` for scoped cleanup) + Lenis smooth scroll
- react-hook-form + zod for the booking form (client + server validation)
- Resend for transactional email
- Vercel Analytics + Speed Insights

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. The `/booking` route needs `RESEND_API_KEY` to
actually send email — without it the API returns a graceful 503 and the
form's error/retry state (see "Resend setup" below).

Useful scripts:

| Script | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (includes React Compiler rules from `eslint-config-next`) |
| `npm run format` | Prettier write |
| `npm run gen:placeholders` | Regenerate the `ph-*.svg` placeholder art in `public/media/placeholders` |
| `npm run check:assets` | Validate the asset registry — every slot resolves to a real file, and no component imports a `/media/` path directly |

## Asset swap procedure (read this before client photos/video arrive)

Every image and video slot the site uses is declared in
[`src/content/assets.ts`](src/content/assets.ts) — components never
reference a file path directly (`npm run check:assets` enforces this).

**To swap in a real photo/video:** replace the file at the `src` path
declared for that slot, keeping the same aspect ratio, and drop it in
`public/media/`. No code changes needed. If the new asset's aspect ratio
differs meaningfully from the placeholder, also update that slot's `width`/
`height` in `assets.ts` so `next/image` sizing stays correct.

Current slots (see `assets.ts` for exact dimensions/focal points):

- `hero.portrait`, `hero.bgTexture` — hero full-bleed image/video + backdrop texture
- `story.portrait01/02` — About section portraits
- `stage.performance01–03` — live performance photos (Stage/credibility section)
- `music.videoThumbs[1–6]` — video thumbnails (paired with YouTube IDs in `src/content/copy.ts`)
- `gallery.items[1–12]` — photo gallery (masonry)
- `booking.bgImage` — booking page backdrop
- `scene.transitions[1–5]` — the five storyboard background layers (Story/Stage/Music/Lens/Invitation chapters; the hero uses `hero.bgTexture` instead)
- `og.image` — social share image

All placeholders are procedurally generated abstract stage-light art
(gradients, light rays, a silhouette — never a real or lookalike face),
prefixed `ph-` so a swap is obvious in a diff. Regenerate them with
`npm run gen:placeholders` if you tweak `scripts/generate-placeholders.mjs`.

**Hero/scene video:** if the client supplies video instead of a photo for
`hero.portrait`, change that slot's `type` to `"video"` in `assets.ts` and
update `src/components/scenes/Hero.tsx`'s `<Image>` to branch on
`asset.type` (render a `<video muted autoPlay loop playsInline poster>`
instead) — the registry already carries `webmSrc`/`poster` fields for this.

## Copy edits

All on-page text lives in [`src/content/copy.ts`](src/content/copy.ts) —
bio, milestones/artist list, video titles, booking page copy, footer, phone/
email. Edit there; no component changes needed for text-only updates.

**Open items flagged in copy.ts / the PRD (§10) that need client input
before launch:**

1. **Video IDs** — `music.videos` in `copy.ts` currently carries 3 YouTube
   IDs recovered from the old site's homepage embeds (`1Xw0eUtVmLI`,
   `mVrC0gvAPX4`, `5P21s9rQm0M`), provisionally paired with 3 of the 6
   titles so the click-to-play facade has something real to demo. **That
   title pairing is unconfirmed** — verify which song each ID actually is
   before launch, and get IDs for the other 3 (Mera Pyar, Boom Boom, Rather
   Be), which currently render as a disabled "Coming soon" card.
2. **Streaming links** — Spotify/Apple Music links in `copy.ts` are search
   URLs, not confirmed official artist profile links.
3. **Booking inbox** — defaults to `myssahworld@gmail.com` via
   `BOOKING_INBOX`; change if the client wants a dedicated
   `bookings@myssah.com`.
4. **Gallery/portrait counts** — registry assumes 12 gallery photos + ~10
   scene/portrait photos; add or remove slots in `assets.ts` if the client
   delivers a different count.
5. **"Debut in Hollywood" positioning** — carried forward from the old site
   into the Stage section; confirm this framing still applies.

## Resend setup

1. Create a Resend account and API key → set `RESEND_API_KEY`.
2. Add and verify the `myssah.com` domain in Resend (SPF/DKIM records at
   the DNS registrar). Until verified, the API route falls back to Resend's
   shared sandbox sender automatically — bookings still work, just from a
   generic address.
3. Once verified, set `RESEND_FROM="Myssah Bookings <bookings@myssah.com>"`.
4. `BOOKING_INBOX` controls where the team-notification email lands
   (defaults to `myssahworld@gmail.com`).

Every submission sends two emails: a full-detail notification to
`BOOKING_INBOX` (reply-to set to the inquirer), and a confirmation to the
inquirer. The API route (`src/app/api/booking/route.ts`) also enforces a
honeypot field and a 10 req/min/IP in-memory rate limit (`src/lib/rate-
limit.ts` — swap for Vercel KV if the app ever runs multi-instance/multi-
region and per-instance buckets stop being accurate enough).

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Var | Required | Default |
|---|---|---|
| `RESEND_API_KEY` | Yes, to actually send booking emails | — (503 without it) |
| `BOOKING_INBOX` | No | `myssahworld@gmail.com` |
| `RESEND_FROM` | No | Resend sandbox sender |

## Legacy URL redirects

Old `.html` URLs 301(308)-redirect to the new site via `next.config.ts`
(`home.html`, `about.html`, `multimedia.html`, `photos.html`, `concert.html`
→ `/`; `contact.html`, `shop.html` → `/booking`). Verify these resolve
correctly on the production domain after DNS cutover.

## Deploying / going live on myssah.com

1. Push this repo to GitHub/GitLab and import it into Vercel (or `vercel
   deploy` from the CLI).
2. Set `RESEND_API_KEY` (and optionally `BOOKING_INBOX` / `RESEND_FROM`) as
   Vercel environment variables for the Production environment.
3. In the Vercel project → Domains, add `myssah.com` and `www.myssah.com`
   (Vercel will set `www` → apex redirect automatically, or vice versa —
   pick one as canonical).
4. At the client's domain registrar, either:
   - Point the apex `A` record to Vercel's IP and `www` `CNAME` to
     `cname.vercel-dns.com` (registrar keeps DNS), **or**
   - Delegate nameservers to Vercel (Vercel manages all DNS) — simpler if
     the client has no other services on this domain.
5. Confirm HTTPS is issued (automatic via Vercel) and re-test the legacy
   `.html` redirects and the booking form end-to-end on the live domain.

## Performance notes

- Home page critical (render-blocking) first-load JS: ~242 KB gzip,
  measured against the production build (`npm run build && npm run
  start`), under the 250 KB budget. An additional ~9 KB is a low-priority
  background prefetch of the `/booking` route's bundle (standard Next.js
  `<Link>` prefetching) — it doesn't block rendering and isn't part of the
  "first load" critical path.
- `react-hook-form`/zod (booking form) load only on `/booking`, via
  `next/dynamic` in `src/app/booking/page.tsx` — never part of the home
  page bundle.
- YouTube embeds use a click-to-load facade (`src/components/VideoModal.tsx`)
  — no third-party iframe until the visitor clicks play.
- All GSAP work runs inside `useGSAP` (`@gsap/react`), scoped per component,
  so ScrollTriggers are killed automatically on unmount.
- No headless-browser tooling was available in the build environment, so
  Lighthouse/axe scores are not captured in this repo — run
  `npx lighthouse http://localhost:3000 --view` (with `npm run build &&
  npm run start`) and an accessibility pass before launch to confirm the
  ≥90/80/95/95 targets in the PRD.

## Known gaps vs. the PRD (v1, by design)

- No shop, tour-dates CMS, availability calendar, payments, blog, or
  multi-language support (all explicitly out of scope — PRD §7).
- Video IDs, streaming links, and a few content details are placeholders
  pending client confirmation — see "Copy edits" above.
