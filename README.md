# Photobooth App

A portable, phone-first photobooth web app — retro 1970s film aesthetic,
built with React + Vite.

## Setup

```bash
npm install
npm run dev
```

Open the printed localhost URL. You'll see the landing screen, then the
kiosk-style flow: Options (pick your style) → Camera → Edit → View.

## Build for production

```bash
npm run build
npm run preview
```

## App flow

1. **Landing screen** — logo + catchphrase, auto-advances after ~1.8s
2. **Camera Options screen** — pick Single/Strip, ratio (filtered by
   mode — Strip is locked to Classic Strip; Single offers Square/Portrait),
   and the countdown timer, all before the camera ever turns on
3. **Live camera** — clean preview, shutter with flash/shutter-blade
   animation on capture, mirror + flip-camera as the only in-the-moment
   toggles, "Options" button to go back and reconfigure
4. **Strip review** (strip mode only) — per-shot retake before continuing
5. **Editor** — filters, stickers, frames
6. **Result viewer** — see the actual finished photo/strip large, with
   Download, Share, Edit Again (re-opens the editor, no duplicate left
   behind), Retake (back to a still-connected camera), or View Gallery
7. **Gallery** — full history with pin/delete/filter/sort

## Camera permission

Requested once per browser session. Leaving the Camera tab releases the
camera (privacy/battery); returning to it and tapping "Start Camera"
silently reconnects — no repeat prompt, tracked via `sessionStorage`.

## Theme

Retro 1970s photobooth film look — espresso brown, rust, and amber on
aged cream, pulled from the app's camera logo. Landing screen uses a
dramatic sunburst gradient; the rest of the app stays clean and
uncluttered. Fonts: Abril Fatface (display), Josefin Sans (body),
Courier Prime (mono/accent).

## What's included

**Phase 1 — Core**
- Camera capture (single shot + photo strip), front/back + mirror toggle
- Timer (3/5/10s), permission explainer + upload fallback
- Live + post-capture filters (Vintage, B&W, Vivid, Warm, Cool, Film Grain)
- Stickers (draggable, resizable) and frames (Film, Polaroid, Custom Color)
- Download + native share export
- Local gallery via IndexedDB

**Phase 2 — Feature expansion**
- Ratios: Classic Strip, Square, Portrait (filtered by capture mode)
- Per-shot retake within a strip
- Categorized sticker packs (Cute, Meme, Seasonal)
- Custom frame color + caption text
- Gallery: 25-strip cap (oldest unpinned auto-evicted), pin/keep,
  delete with 5s undo, multi-select + batch pin/delete
- Gallery filters (pinned, mode, date range) + sort (newest/oldest)
- "Developing your photo..." state, empty state

**Phase 3 — Polish & platform**
- PWA: manifest + service worker (installable, offline app shell)
- Landing/loading screen (replaces the old onboarding slides)
- "Your photos stay on this device" trust messaging (now on the Options screen)
- Storage-full friendly error handling
- Accessibility basics: alt text, keyboard focus states, aria labels
- Camera error boundary with retry
- Capture flash/shutter animation
- Session-scoped camera permission persistence

## Known follow-ups
- **iOS Safari testing**: needs a real-device pass (Safari's camera/PWA
  quirks can't be verified without physical hardware).
- **Icons are emoji-based** (🔄 🪞 📌 etc.) rather than a custom icon set —
  functional and consistent, but a bespoke line-icon set would push the
  polish further if wanted.
- **Performance pass on low-end devices**: filters use native CSS
  `filter` (GPU-accelerated) to stay cheap, but should still be profiled
  on an actual budget phone.

## Project structure

See `src/components/`, `src/hooks/`, and `src/utils/` — organized by
feature, max ~600 lines per file, one clear responsibility per component.
