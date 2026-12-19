# MoovaN-link

The official digital entrance to **MOOVAN (مووان)** — a premium, fully static
social-redirect page: dark editorial theme, Persian typography, and two large
buttons that open the official channels.

> **خودت رو پیدا کن**

## 🔗 Live site

**https://miimcode.github.io/MoovaN-link/**

## 📁 Structure

```
/
├── index.html                  # page markup (lang=fa, dir=rtl)
├── style.css                   # design system, animations, responsive rules
├── script.js                   # ← channel URL configuration lives here
├── assets/
│   ├── moovan-logo.png         # original MOOVAN logo (fallback)
│   ├── moovan-logo.webp        # optimized logo (primary, 36 KB)
│   ├── rubika-logo.svg         # Rubika mark, recolored to the MOOVAN palette
│   ├── telegram-logo.svg       # Telegram mark, recolored to the MOOVAN palette
│   ├── favicon.png             # browser tab icon
│   ├── apple-touch-icon.png    # iOS home-screen icon
│   ├── og-image.png            # Open Graph share image (1200×630)
│   └── fonts/                  # self-hosted Vazirmatn woff2 subsets
└── .github/
    └── workflows/
        └── deploy.yml          # GitHub Pages deployment
```

## ✏️ Editing the social links

All destinations are configured in **one place** — the top of `script.js`:

```js
const RUBIKA_URL   = "https://rubika.ir/moovanclub"; // ← کانال روبیکا
const TELEGRAM_URL = "https://t.me/moovanclub";      // ← کانال تلگرام
```

Change the values, commit, and push to `main` — the buttons update on the next
deployment. (The `href` attributes in `index.html` mirror these defaults so the
links also work if JavaScript is disabled.)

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

- Palette: `#0D0C0B` / `#15120F` backgrounds, `#201914` / `#2A211A` cards,
  `#C6A77E` warm-beige accents, `#F0E6D8` text.
- Typography: self-hosted **Vazirmatn** (300/400/500/700, arabic + latin
  subsets) — works offline and where Google Fonts is unreachable.
- Animations respect `prefers-reduced-motion`; touch targets are ≥ 56 px;
  layout is mobile-first with RTL support throughout.
