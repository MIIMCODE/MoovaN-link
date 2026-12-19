# MoovaN-link

The official digital entrance to **MOOVAN (مووان)** — a premium, static
social-redirect page in a dark TikTok-inspired style: constellation particle
background, glowing cursor light, 3D tilt card, and magnetic social buttons.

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
│   ├── moovan-logo.png         # original MOOVAN logo (fallback)
│   ├── moovan-logo.webp        # optimized logo (primary, ~36 KB)
│   ├── rubika-icon.svg         # official colorful Rubika hexagon
│   ├── favicon.png             # browser tab icon
│   ├── apple-touch-icon.png    # iOS home-screen icon
│   ├── og-image.png            # Open Graph share image (1200×630)
│   └── fonts/                  # self-hosted Lalezar + Vazirmatn woff2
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
> included. Once a channel is created, add a `.magnetic-btn` entry in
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

- Palette: `#050505` background, `#00F2EA` cyan + `#FF0050` red accents,
  glass card `rgba(20,20,20,.6)` with blur + noise texture.
- Effects: canvas constellation particles (repel from pointer, red links),
  cursor-following glow, 3D tilt card (desktop), magnetic buttons with
  gradient sweeps, spinning logo orbit rings, haptic click feedback.
- Typography: self-hosted **Lalezar** (display, OFL) + **Vazirmatn**
  (body, OFL) — works offline and where Google Fonts is unreachable.
- Accessibility: `lang="fa" dir="rtl"`, visible keyboard focus rings,
  ≥48px touch targets, `prefers-reduced-motion` disables particles/tilt/spin.
