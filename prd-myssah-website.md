# PRD: Myssah — Premium Official Artist Website (myssah.com Rebuild)

**Version:** 1.0 · **Date:** 2026-07-20 · **Owner:** Div · **Client:** Myssah Khan (singer/performer)
**Build target:** Next.js + GSAP one-page cinematic scroll site, hosted on Vercel, booking via Resend.

---

## 1. Introduction / Overview

Myssah is a Canadian South-Asian singer and performer (Bollywood/Pakistani/Hollywood crossover) who has shared stages with Kumar Sanu, Atif Aslam, Ali Zafar, Jay Sean, RDB, Apache Indian, and walked the IIFA green carpet in Toronto. Her current website (myssah.com) is a ~2012 table-based, image-sliced static site hosted on legacy Yahoo hosting: dead MySpace links, Facebook video embeds that no longer render, empty gallery pages, and a booking flow that is just a phone number and Gmail address.

This project replaces it with a **premium, cinematic one-page scroll experience** where the background behaves like a **storyboard**: as the visitor scrolls, the background evolves scene-by-scene (parallax layers, image sequences, video, and color/light transitions), telling Myssah's story visually. The site is **asset-first**: photos and performance videos of the client are the product; all layout, animation, and code must be built around slotted assets so real assets can be dropped in without refactoring.

A dedicated `/booking` page provides a structured booking-inquiry form delivered via **Resend** email.

### 1.1 Old Site Audit (crawled 2026-07-20)

| Old page | Content found | Carry forward? |
|---|---|---|
| home.html | 3 YouTube embeds (incl. `1Xw0eUtVmLI`, `mVrC0gvAPX4`, `5P21s9rQm0M`), "Debut in Hollywood" banner | Yes — video content concept → Videos scene |
| about.html | Full bio: "Nightingale of the East", countries performed (US, UAE, India, Pakistan, UK, Malaysia, Dominican Republic), artist collaborations, IIFA green carpet | Yes — rewrite for premium tone; source of truth for Story/Milestones scenes |
| multimedia.html → videos/audios/wallpapers | 7 Facebook video embeds (Rashke Qamar, Rather Be cover, Mera Pyar, Ae Dil Hai Mushkil, Boom Boom, Tum Hi Ho, Sun Raha Hai Na Tu); wallpapers wall_1–6.JPG | Videos yes (re-source to YouTube/uploaded MP4); wallpapers drop |
| photos.html → shoot/tour | Empty gallery shells | Replace with real gallery |
| concert.html | "Canada–USA tour — for bookings call 1-416-456-7067 / myssahworld@gmail.com" | Booking contact details carried into form + footer |
| contact.html | Phone + email only | Replaced by booking form |
| shop.html | "Mera Pyar" single purchase (dead) | **Out of scope** — link out to streaming instead |

Live socials: facebook.com/myssahworld, instagram.com/myssahofficial, youtube.com/myssahofficial, twitter.com/myssahofficial. MySpace link is dead — do not carry over.

### 1.2 Confirmed Decisions

- **Stack:** Next.js (App Router) + GSAP ScrollTrigger + Lenis smooth scroll, deployed on Vercel.
- **Booking:** Multi-step inquiry form → Resend email to Myssah + auto-confirmation to inquirer.
- **Sections:** Hero, About/Story, Music & Videos, Gallery, Booking (core). No shop, no tour-dates CMS in v1.
- **Structure:** One-page cinematic storyboard scroll (`/`) + separate `/booking` page.
- **Domain:** Client owns myssah.com; DNS will be pointed to Vercel at launch.

---

## 2. Goals

- Replace the legacy site entirely with a modern, premium experience that positions Myssah as a top-tier international performer.
- Deliver a **storyboard scroll background**: ≥5 distinct visual "scenes" that transition as the user scrolls, driven by GSAP ScrollTrigger and scrubbed to scroll position.
- Build **asset-first**: every image/video lives in a single asset registry with defined slots, dimensions, and AI-placeholder fallbacks, so client assets swap in with zero code changes.
- Convert visitors to booking inquiries: booking CTA visible in every scene; form completable in under 2 minutes.
- Ship fast and smooth: 60fps scroll animation on mid-range devices, Lighthouse Performance ≥ 90 (desktop) / ≥ 80 (mobile), LCP < 2.5s.
- Fully responsive with a gracefully simplified mobile experience and `prefers-reduced-motion` support.

---

## 3. Design Direction (context for all UI stories)

- **Mood:** cinematic, editorial, luxury-stage. Think concert lighting: deep near-black backgrounds, warm gold/amber accent, occasional magenta/violet stage-light gradients. Avoid generic "purple gradient SaaS" look.
- **Typography:** high-contrast editorial serif or display face for headlines (e.g., a licensed/Google display serif), clean grotesque for body. Oversized hero type (name "MYSSAH" as a graphic element).
- **Storyboard metaphor:** the page is one continuous "film". Each scene = a chapter: (1) Hero/curtain-rise, (2) The Story (bio), (3) The Stage (milestones/artists shared stage with), (4) The Music (videos/audio), (5) The Lens (gallery), (6) The Invitation (booking CTA). Background layers (imagery, gradients, particles/light rays) crossfade, parallax, and scale between chapters, scrubbed to scroll.
- **Motion principles:** scroll-scrubbed (not time-triggered) for background; short entrance reveals (clip-path/mask, 0.6–0.9s, custom ease) for foreground text; no motion longer than scroll intent; everything interruptible.
- **Every scene must be designed around an asset slot** — a full-bleed photo or video of Myssah is the anchor of each chapter; text overlays it, never competes with it.

---

## 4. Asset Strategy (critical — build around assets)

Images and videos of the client are the most important content. Real assets arrive later; the build must not block on them.

- **AS-1: Asset registry.** Single typed file `src/content/assets.ts` mapping semantic slot IDs → file path, alt text, dimensions, focal point, and type (`image | video | youtube`). All components consume slots only — no hardcoded asset paths in components.
- **AS-2: Defined slots (v1):**
  - `hero.portrait` — full-bleed hero image or looping video (9:16 crop-safe, min 1920×1080 video / 2000px image)
  - `hero.bgTexture` — stage/light texture layer
  - `story.portrait01`, `story.portrait02` — editorial portraits (3:4)
  - `stage.performance01–03` — live performance shots (16:9)
  - `music.videoThumbs[1–6]` — video thumbnails (16:9) + YouTube IDs
  - `gallery.items[1–12]` — mixed-ratio gallery (masonry-safe)
  - `booking.bgImage` — booking page backdrop
  - `scene.transitions[1–5]` — background layer imagery per storyboard chapter
- **AS-3: Placeholders.** Until client assets arrive, populate every slot with AI-generated placeholder imagery matching the mood (South-Asian female performer on stage, concert lighting — stylized/silhouette, NOT a lookalike face) or blurred/abstract stage imagery. Each placeholder file prefixed `ph-` so swaps are auditable.
- **AS-4: Swap contract.** Replacing a file at the registered path with identical aspect ratio requires no code change. A `pnpm check:assets` script validates all registry paths exist and warns on missing/misdimensioned files.
- **AS-5: Delivery formats.** Images served via `next/image` (AVIF/WebP, responsive sizes). Hero/scene videos: H.264 MP4 + WebM, ≤ 8MB each, muted, autoplay, loop, `playsinline`, poster image fallback. YouTube embeds lazy-loaded via facade (thumbnail + play button, iframe only on click).

---

## 5. User Stories

### US-001: Project scaffold & tooling
**Description:** As a developer, I need a configured Next.js project so all later stories build on a consistent base.

**Acceptance Criteria:**
- [ ] Next.js 15+ (App Router, TypeScript, Tailwind CSS) scaffolded; ESLint + Prettier configured
- [ ] GSAP (+ ScrollTrigger), Lenis, react-hook-form, zod, Resend SDK installed
- [ ] `src/content/` (copy + asset registry), `src/components/scenes/`, `src/lib/` structure created
- [ ] Deployed to Vercel preview from `main`
- [ ] Typecheck/lint passes

### US-002: Design system & theme
**Description:** As a developer, I want tokens for color, type, and spacing so every scene is visually consistent.

**Acceptance Criteria:**
- [ ] Tailwind theme tokens: background near-black, gold/amber accent, stage-light gradient palette, 2 font families loaded via `next/font` (zero CLS)
- [ ] Fluid type scale (clamp) for display headings; container/spacing scale defined
- [ ] Reusable primitives: `SectionHeading`, `CTAButton`, `Eyebrow` label
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-003: Asset registry & placeholder pipeline
**Description:** As a developer, I want all media referenced through one registry so client assets swap in without refactoring.

**Acceptance Criteria:**
- [ ] `assets.ts` implements AS-1/AS-2 slot map with TypeScript types
- [ ] All v1 slots filled with `ph-` placeholder files (AI-generated or abstract stage imagery per AS-3)
- [ ] `check:assets` script validates paths + logs missing slots
- [ ] No component imports an asset path directly (grep check documented)
- [ ] Typecheck passes

### US-004: Smooth scroll foundation (Lenis + GSAP sync)
**Description:** As a visitor, I want buttery smooth scrolling so the site feels premium.

**Acceptance Criteria:**
- [ ] Lenis initialized app-wide, synced to GSAP ScrollTrigger via `scrollerProxy`/ticker
- [ ] Scroll is 60fps on a mid-range laptop (verified via DevTools performance trace, no long tasks > 50ms during scroll)
- [ ] Native scroll restored (Lenis disabled) when `prefers-reduced-motion: reduce`
- [ ] Anchor navigation (nav links) animates scroll to section
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-005: Storyboard background engine
**Description:** As a visitor, I want the background to evolve like a storyboard as I scroll so the page feels like one continuous film.

**Acceptance Criteria:**
- [ ] A fixed full-viewport background layer stack (`SceneCanvas`) renders behind all content
- [ ] Scene config array defines per-chapter: background image/video slot, gradient, parallax depth values, and scroll range
- [ ] ScrollTrigger scrub drives crossfade + scale/parallax between the 6 chapters (Hero → Story → Stage → Music → Lens → Invitation)
- [ ] Transitions are scrubbed (reversible mid-scroll), never time-fired
- [ ] Background layers use `transform`/`opacity` only (no layout thrash); `will-change` applied judiciously
- [ ] Reduced-motion: static backgrounds per section, simple opacity crossfade
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-006: Preloader & curtain-rise entrance
**Description:** As a visitor, I want a branded loading moment so the first impression is theatrical, not a flash of unstyled content.

**Acceptance Criteria:**
- [ ] Minimal preloader (MYSSAH wordmark + progress) shown until hero assets ready, max 2.5s hard cap
- [ ] Exit animation reveals hero like a curtain rise (mask/clip-path)
- [ ] Skipped entirely on repeat visits within session (sessionStorage flag)
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-007: Scene 1 — Hero
**Description:** As a visitor, I want an arresting first screen so I instantly understand who Myssah is.

**Acceptance Criteria:**
- [ ] Full-bleed `hero.portrait` slot (image or muted looping video w/ poster)
- [ ] Oversized "MYSSAH" display type + one-line positioning statement + primary CTA "Book Myssah" → `/booking`
- [ ] Text reveals with masked entrance on load; subtle parallax on scroll-out
- [ ] Scroll hint indicator
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-008: Scene 2 — The Story (About)
**Description:** As a visitor, I want Myssah's story so I trust her caliber.

**Acceptance Criteria:**
- [ ] Bio rewritten from old about.html into ~150-word premium copy (provided in `src/content/copy.ts`)
- [ ] Pinned/scrubbed sequence: portrait slots crossfade while story text steps through 2–3 beats
- [ ] Countries-performed rendered as an animated marquee or map-style list (US, Canada, UAE, India, Pakistan, UK, Malaysia, Dominican Republic)
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-009: Scene 3 — The Stage (milestones & credibility)
**Description:** As a visitor/booker, I want proof of her stature so booking feels safe.

**Acceptance Criteria:**
- [ ] Highlights strip: IIFA green carpet, "Debut in Hollywood", shared-stage artists (Kumar Sanu, Atif Aslam, Ali Zafar, Jay Sean, RDB, Apache Indian, Pankaj Udhas, Stereo Nation…)
- [ ] Artist names animate in as a staggered reveal; performance photo slots (`stage.performance01–03`) parallax behind
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-010: Scene 4 — The Music (videos)
**Description:** As a visitor, I want to watch/listen so I experience the performance.

**Acceptance Criteria:**
- [ ] Grid/carousel of up to 6 videos from `music.videoThumbs` slots using YouTube facade pattern (no iframe until click)
- [ ] Modal or inline expand player; ESC/overlay click closes; scroll locked while open
- [ ] Video titles carried from old site catalog (Mera Pyar, Rashke Qamar, Tum Hi Ho, Ae Dil Hai Mushkil, Boom Boom, Rather Be) — final IDs confirmed by client
- [ ] Streaming links row (Spotify/Apple/YouTube) — placeholder URLs flagged for client
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-011: Scene 5 — The Lens (gallery)
**Description:** As a visitor, I want a premium photo gallery so I see her stage presence.

**Acceptance Criteria:**
- [ ] 12-slot gallery (`gallery.items`) in masonry/editorial layout with scroll-scrubbed parallax offsets per column
- [ ] Lightbox on click: keyboard navigable (←/→/ESC), swipe on touch, focus-trapped
- [ ] Images lazy-loaded via `next/image` with blur placeholders
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-012: Scene 6 — The Invitation (booking CTA) + footer
**Description:** As a potential booker, I want a clear final call-to-action so I know the next step.

**Acceptance Criteria:**
- [ ] Full-screen closing scene: "Bring Myssah to your stage" + CTA → `/booking`, phone `+1 416-456-7067`, email link
- [ ] Footer: social links (Facebook, Instagram, YouTube, X only — no MySpace), copyright, credit
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-013: Booking page — multi-step form
**Description:** As an event organizer, I want a guided booking form so I can send a complete inquiry quickly.

**Acceptance Criteria:**
- [ ] `/booking` route with steps: (1) Event type (wedding, private, corporate, concert, other) → (2) Date + city/country + venue (date optional "flexible") → (3) Budget range + audience size → (4) Name, email, phone, message
- [ ] react-hook-form + zod validation; inline errors; progress indicator; back navigation preserves state
- [ ] Honeypot field + basic rate limit on the API route
- [ ] Mobile-friendly; completable in < 2 minutes
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-014: Booking delivery via Resend
**Description:** As Myssah's team, I want inquiries in my inbox with all details so I can respond fast.

**Acceptance Criteria:**
- [ ] API route `POST /api/booking` validates payload (zod, server-side) and sends via Resend
- [ ] Email 1 → Myssah's team (env `BOOKING_INBOX`, default myssahworld@gmail.com): branded HTML template with all fields, reply-to set to inquirer
- [ ] Email 2 → inquirer: branded confirmation ("We received your inquiry")
- [ ] Success screen with expectation-setting copy; graceful error state with fallback mailto/phone
- [ ] Resend domain verified (SPF/DKIM for myssah.com) documented in README
- [ ] API failure never loses data silently — client shows retry with preserved form state
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-015: Navigation
**Description:** As a visitor, I want lightweight navigation so I can jump between chapters.

**Acceptance Criteria:**
- [ ] Fixed minimal header: wordmark + "Book Myssah" CTA; hides on scroll down, reveals on scroll up
- [ ] Fullscreen overlay menu (animated) with anchor links to the 6 scenes + `/booking`
- [ ] Active section indicated (scroll spy); keyboard accessible, focus-trapped when open
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-016: Responsive & reduced-motion pass
**Description:** As a mobile visitor, I want a fast, smooth experience adapted to my device.

**Acceptance Criteria:**
- [ ] All scenes verified at 375px, 768px, 1440px, 1920px widths
- [ ] Mobile: simplified background (no heavy parallax stacks; single crossfade layer), tap targets ≥ 44px
- [ ] `prefers-reduced-motion`: all scrubbed/parallax animation replaced by static layouts + opacity fades; site fully usable
- [ ] No horizontal overflow anywhere
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-017: SEO, metadata & analytics
**Description:** As the site owner, I want the site discoverable so fans and bookers find it.

**Acceptance Criteria:**
- [ ] Metadata API: title/description per route, OpenGraph + Twitter cards with branded OG image
- [ ] JSON-LD: `MusicGroup`/`Person` schema (name, genre, sameAs social links)
- [ ] `sitemap.xml`, `robots.txt`; old URLs (`/home.html`, `/about.html`, `/contact.html`, etc.) 301-redirect to `/` or `/booking` via `next.config` redirects
- [ ] Vercel Analytics (or Plausible) enabled
- [ ] Typecheck passes

### US-018: Performance hardening
**Description:** As a visitor on average hardware, I want the site fast so the premium feel isn't undermined.

**Acceptance Criteria:**
- [ ] Lighthouse: Performance ≥ 90 desktop / ≥ 80 mobile; Accessibility ≥ 95; SEO ≥ 95 (documented run)
- [ ] LCP < 2.5s, CLS < 0.1, INP < 200ms on mobile emulation
- [ ] Hero media preloaded; below-fold scenes lazy-mounted; GSAP contexts cleaned up on unmount
- [ ] Total JS < 250KB gzip on first load (excluding on-demand video iframes)
- [ ] Typecheck passes; Verify in browser using dev-browser skill

### US-019: Launch — production deploy & DNS
**Description:** As the site owner, I want myssah.com serving the new site.

**Acceptance Criteria:**
- [ ] Production deploy on Vercel; env vars (`RESEND_API_KEY`, `BOOKING_INBOX`) set
- [ ] Domain myssah.com + www added to Vercel; DNS instructions documented for client's registrar (A/CNAME or nameserver switch); www → apex redirect
- [ ] HTTPS verified; old-URL redirects verified live
- [ ] Booking form end-to-end test on production (real email received)
- [ ] README covers: asset swap procedure, copy edits, env vars, deploy

---

## 6. Functional Requirements

- FR-1: The site must be a single-page experience at `/` with six scroll chapters, plus a `/booking` route.
- FR-2: A fixed background layer stack must transition between ≥5 distinct visual scenes, scrubbed to scroll position via GSAP ScrollTrigger.
- FR-3: All media must resolve through the asset registry (`assets.ts`); components must not reference asset files directly.
- FR-4: Every registry slot must have a working placeholder until client assets are provided; swapping a same-ratio file requires no code change.
- FR-5: Smooth scrolling via Lenis, synced with ScrollTrigger; disabled under `prefers-reduced-motion`.
- FR-6: The booking form must collect: event type, date (or "flexible"), city/country, venue (optional), budget range, audience size, name, email, phone, message.
- FR-7: `POST /api/booking` must validate server-side and send two Resend emails (team notification + inquirer confirmation).
- FR-8: The booking API must implement honeypot + rate limiting and never fail silently on the client.
- FR-9: YouTube videos must use a click-to-load facade; no third-party iframes on initial page load.
- FR-10: The header CTA "Book Myssah" must be reachable from every scroll position.
- FR-11: Legacy `.html` URLs must 301-redirect to the new site.
- FR-12: Social links: Facebook, Instagram, YouTube, X. Exclude MySpace.
- FR-13: All animations must be interruptible and reversible with scroll direction; foreground entrance reveals ≤ 0.9s.
- FR-14: The site must render correct static fallbacks with JavaScript disabled (content readable, form submits).

## 7. Non-Goals (Out of Scope — v1)

- No shop / e-commerce (old "Mera Pyar" store dropped; streaming links instead)
- No tour-dates CMS or admin panel (content edits via code/content files)
- No calendar availability engine or payments/deposits in booking
- No blog, newsletter, or fan login
- No multi-language support
- No wallpapers/downloads section

## 8. Technical Considerations

- Next.js App Router, TypeScript, Tailwind. GSAP + ScrollTrigger (free tier sufficient; SplitText alternative: manual span-splitting util). Lenis for smooth scroll.
- All GSAP code inside `useGSAP`/`gsap.context` with proper cleanup; scenes as isolated client components; page shell server-rendered.
- Resend requires domain verification on myssah.com for from-address `bookings@myssah.com`; until verified, use Resend sandbox sender.
- Rate limiting: simple in-memory or Vercel KV token bucket on `/api/booking` (10/min/IP).
- Video assets self-hosted in `/public` if ≤ 8MB; otherwise use a Vercel-friendly host (e.g., Mux or compressed local files). Decision at asset-delivery time.
- Facebook video embeds from the old site are unreliable — all videos must be re-sourced to YouTube IDs or MP4 files supplied by client.

## 9. Success Metrics

- Booking inquiries arrive via form (≥ 1 test end-to-end pre-launch; form replaces phone/email as primary channel)
- Lighthouse: Perf ≥ 90/80 (desktop/mobile), A11y ≥ 95, SEO ≥ 95
- LCP < 2.5s, CLS < 0.1, INP < 200ms (mobile emulation)
- 60fps scroll on mid-range hardware; zero animation jank in performance trace
- All 20+ legacy URLs redirect correctly (no 404s from old backlinks)

## 10. Open Questions

1. Final YouTube video IDs / MP4 files — which 6 performances does the client want featured?
2. Streaming platform links (Spotify/Apple Music) — do official artist profiles exist?
3. Booking inbox — keep myssahworld@gmail.com or create bookings@myssah.com?
4. Photo assets — how many professional photos will the client deliver, and in what resolution? (Registry currently assumes 12 gallery + ~10 scene/portrait slots.)
5. Should the "Debut in Hollywood" positioning still lead, or has her positioning changed since the old site?
6. DNS: does the client have registrar access, or should nameservers be delegated to Vercel?
