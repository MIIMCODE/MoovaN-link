# MoovaN-link

The official digital entrance to **MOOVAN (مووان)** — a premium, static
social-redirect page in a warm dark style matching the MOOVAN logo:
constellation particle background, spinning logo orbit rings, and social
buttons that change to their app color on hover.

> **خودت رو پیدا کن**

## 🔗 Live site

**https://miimcode.github.io/MoovaN-link/**

## 📁 Structure

```
/
├── index.html                  # page markup (lang=fa, dir=rtl)
├── style.css                   # design system, effects, responsive rules
├── script.js                   # ← social URL configuration lives here
├── assets/
│   ├── audio/
│   │   └── moovan-voice.mp3    # click sound: channel-name voice (0.6s, ~8 KB)
│   ├── moovan-logo.png         # original MOOVAN logo (fallback)
│   ├── moovan-logo.webp        # optimized logo (primary, ~36 KB)
│   ├── rubika-icon.svg         # Rubika hexagon (user logo traced to SVG, white)
│   ├── favicon.png             # browser tab icon
│   ├── apple-touch-icon.png    # iOS home-screen icon
│   ├── og-image.png            # Open Graph share image (1200×630)
│   └── fonts/                  # self-hosted SD-Golpayegani Bold + Grunge woff2
└── .github/
    └── workflows/
        └── deploy.yml          # GitHub Pages deployment
```

## ✏️ Editing the social links

All destinations are configured in **one place** — the top of `script.js`:

```js
const TELEGRAM_URL  = "https://t.me/moovanclub";               // ← کانال تلگرام
const INSTAGRAM_URL = "https://www.instagram.com/moovantext/";  // ← اینستاگرام
const RUBIKA_URL    = "https://rubika.ir/moovanclub";          // ← روبیکا
```

Change the values, commit, and push to `main` — the buttons update on the next
deployment. (The `href` attributes in `index.html` mirror these defaults so the
links also work if JavaScript is disabled.)

> **Soroush Plus:** no public MOOVAN channel exists yet (`splus.ir/moovanclub`
> and `splus.ir/moovantext` both return "لینک نامعتبر"), so the button is not
> included. Once a channel is created, add a `.social-btn` entry in
> `index.html` and its URL constant in `script.js`.

## 🚀 Deployment

- Pushing to `main` triggers the **Deploy to GitHub Pages** workflow
  (`.github/workflows/deploy.yml`).
- It can also be run manually from the **Actions** tab (`workflow_dispatch`).
- The workflow uploads the repository root as a static artifact — no build
  step, no frameworks.
- GitHub Pages is configured to deploy from **GitHub Actions**
  (Settings → Pages → Source: *GitHub Actions*).

## 🛠 Local preview

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## 🎨 Design notes

- Palette (derived from the MOOVAN logo): `#0A0806` warm-black background,
  `#F2E6D3` cream + `#C08552` copper accents, glass card `rgba(30,25,20,.6)`
  with blur + noise texture.
- Effects: canvas constellation particles (repel from pointer, copper links),
  spinning logo orbit rings (cream/copper). No 3D tilt, no cursor-following
  glow, and no magnetic/gradient hover effects — by request.
- Button hover: each button turns into its app color with **floating**
  colors — Telegram tonal blue gradient (the `#2AABEE` family), Instagram
  brand gradient, Rubika rainbow gradient built from the official icon's
  palette. Every gradient is sized 300% and gently pans across the button
  while hovered (shared `btn-float` keyframes, 6s ease-in-out alternate;
  no flashing, `prefers-reduced-motion` keeps them static).
- Icon micro-motion on hover (transform-only, one-shot): the Telegram
  plane noses up (lifts to −14°, settles at −6°), the Instagram camera
  does a quick shutter jiggle, and the Rubika hexagon rotates 30°; each
  eases back on hover exit. Reduced-motion users get static end poses.
- Click burst: **any click anywhere on the site** emits an exact copy of
  the video reference — **8 evenly spaced white rays (45°)** flash at the
  pointer, then move outward, shorten into a dot-ring and fade in
  ~0.33s (transform/opacity only, cleaned up after play; skipped
  entirely under `prefers-reduced-motion`). On desktop, plain clicks on
  the `_blank` links **delay the navigation until after the burst
  (~0.76s)** — no new tab exists during the animation, so nothing can
  steal focus and the burst is always seen;
  the tab then opens (`window.open` inside the user-activation window,
  falling back to same-tab navigation if blocked). Ctrl/Cmd/Shift-clicks
  and touch devices keep fully native behavior (deep links to apps
  preserved).
- Click jokes: clicking anywhere **other than the main buttons/links**
  pops a speech-bubble next to the pointer with a **random funny
  Persian line** (12-joke pool, single instance at a time, clamped to
  the viewport, auto-fades after ~2.6s; `role="status"` for screen
  readers, no pointer capture, static under reduced-motion).
- Button sound: clicking any social button plays the recorded
  channel-name voice (`assets/audio/moovan-voice.mp3` — the original
  `مووان.wav` trimmed of its ~1.4s of silence on both sides and
  loudness-normalised to a 0.6s MP3, so it finishes just before the
  delayed desktop tab opens). Playback starts only inside the click
  handler (no autoplay), restarts from the beginning on repeat clicks,
  is preloaded so it starts instantly, and never blocks navigation if
  the file fails. A floating speaker toggle (bottom-left, persisted in
  `localStorage`) mutes it; the clicked button shows a small animated
  equalizer while playing.
- Typography: self-hosted **SD-Golpayegani Grunge** (display/title) +
  **SD-Golpayegani Bold** (body, buttons, footer) as woff2 — works offline
  and where Google Fonts is unreachable.
- Accessibility: `lang="fa" dir="rtl"`, visible keyboard focus rings,
  ≥48px touch targets, `prefers-reduced-motion` disables particles/spin.
