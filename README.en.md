<p align="center">
  <img src="assets/icon.png" alt="Muvra Logo" width="110" />
</p>

<h1 align="center">Muvra</h1>

<p align="center">
  <strong>100% Offline (<em>Local-First</em>) Training Log • Strength, Cardio &amp; Mobility</strong><br />
  <sub>Bilingual ES / EN • React Native (Expo SDK 58) • SQLite + Drizzle ORM • Strict Clean-Room • MIT License</sub>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-10B981.svg" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-10B981.svg" />
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-18181B.svg" />
  <img alt="Offline First" src="https://img.shields.io/badge/Architecture-100%25%20Offline-10B981.svg" />
</p>

<p align="center">
  <strong>Language / Idioma:</strong> <a href="README.md">Español</a> | <strong>English</strong>
</p>

<p align="center">
  <strong>Live Web Demo:</strong> <a href="https://muvra.ashcrow13.workers.dev">muvra.ashcrow13.workers.dev</a> <sub>(includes 1-click <em>Demo Data</em> mode)</sub>
</p>

> **Sports Scope Notice (Non-Medical):** All muscular load, recovery guide, weekly volume, and estimated 1RM metrics are informational sports guidelines only and do not replace medical, physiotherapy, or qualified coaching advice.

---

## Key Features

- **100% Offline (*Local-First*):** Local persistence powered by `expo-sqlite` + Drizzle ORM (versioned SQL migrations and `localStorage` adapter for Expo Web / PWA). Automatic recovery of interrupted sessions (`finished_at IS NULL`).
- **Full Bilingual Support (`Español` / `English`):** Reactive, persisted language toggle in Settings for UI chrome, tabs, calendar, muscles, equipment, progression, substitution, exercise titles, and predefined plans.
- **120 Curated Clean-Room Exercises:** Covers all **17 muscle groups**, **10 movement patterns**, **4 tracking types** (`weight_reps`, `bodyweight_reps`, `assisted_bodyweight`, `duration`), and varied equipment. Accent-insensitive bilingual search (ES/EN + regional synonyms).
- **6 Bilingual Predefined Plans + Guided Builder:** Ready-to-import plans and goal-based generator (`Hypertrophy`, `Strength`, `Recomp / Fat Loss`, `General Health`) with biomechanical variation across days and Zone 2 aerobic dosing.
- **End-to-End Supersets (`A1` / `A2`):** Link/unlink adjacent exercises in both the routine editor and active workout screen with SQLite persistence.
- **Adaptive Daily Check-in:** Scales working sets and rest intervals based on daily energy (`1–5`) and available minutes without altering the base routine template.
- **Fast Active Workout Logging:** `W` (warmup), `Working`, `D` (dropset), and `F` (failure) sets, quick **RIR** selector, **progressive overload** badges (double, linear with plateau/deload detection, and inverted assisted progression), **quick exercise swap** with safety notice, and timestamp-based **rest timer** + local notifications + haptics.
- **Interactive Body Map & SVG Charts:** Front/back anatomical views in **Estimated Load (96h)** and **Weekly Fractional Volume (7d)** modes, weekly working-sets bar chart, and **estimated 1RM (Epley)** trend line.
- **Full Data Portability (JSON + CSV):** Atomic versioned JSON backup/restore (`schema_version: 1`) and **RFC 4180 CSV** workout history export with spreadsheet formula neutralization.

---

## Preview

<p align="center">
  <img src="docs/screenshots/muvra-progress.png" alt="Muvra Progress & BodyMap" width="420" />
</p>

---

## Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Framework** | React Native + **Expo SDK 58** + **Expo Router** (Strict TypeScript) |
| **UI & Styling** | **NativeWind v4** (Tailwind CSS, Dark Gray `#09090B` + Emerald `#10B981` palette) + `lucide-react-native` |
| **Local Database** | `expo-sqlite` + **Drizzle ORM** (9 tables, SQL migrations `0000–0002`, explicit indexes) |
| **Global State** | **Zustand** (`activeWorkoutStore`, `restTimerStore`, `settingsStore`) |
| **i18n** | Zero-dependency typed dictionary (`src/i18n/`) with compile-time & test ES/EN key parity |
| **Visualization** | `react-native-body-highlighter` (native) + pure HTML `<svg>` `BodyMap.web.tsx` + custom `react-native-svg` charts |
| **Notifications & Haptics** | `expo-notifications` + `expo-haptics` |
| **Testing & CI** | **Jest** + `ts-jest` (17 suites, 56 tests: pure domain + end-to-end lifecycle integration) & **GitHub Actions** (`.github/workflows/ci.yml`) |

### Repository Structure

```text
muvra/
├── .github/workflows/     # Automated CI (catalog:validate + typecheck + jest)
├── app/                   # Expo Router screens (5 tabs + workout, plans, routine, exercise, settings)
├── art/                   # Editable source SVGs outside bundle (brand logo, silhouette fallbacks)
├── assets/                # Brand PNG icons and WebP exercise fallback assets (600x600)
├── docs/                  # Evidence-based guides (ES/EN), screenshots, and privacy-policy (.html / .en.html)
├── scripts/               # Catalog curation/validation CLI (curate-exercises.mjs) & brand builder
├── src/
│   ├── components/        # BodyMap (.tsx + .web.tsx), SimpleBarChart, SimpleLineChart, ExerciseVisualCard, RestTimerBanner
│   ├── data/              # muscles.seed.json, catalog/*.json -> exercises.seed.json, exerciseImages.ts
│   ├── db/                # Drizzle schema, migrations, versioned seed, and repositories (.ts + .web.ts)
│   ├── domain/            # Pure testable logic (fatigue, checkin, progression, substitution, supersets, csvExport, planBuilder, backup)
│   ├── i18n/              # Typed ES/EN dictionaries and useTranslation hook
│   ├── services/          # Local notifications and JSON/CSV export transfer (.ts + .web.ts)
│   └── store/             # Zustand stores
└── __tests__/             # 17 Jest suites (56 tests: domain + end-to-end integration)
```

---

## Scientific Rigor & Clean-Room Strategy

Muvra includes technical documentation grounded in PubMed/DOI-verified exercise science literature (25 references in the kinesiology guide and 7 in the plans/cardio guide):

- [Kinesiology, Biomechanics & Load Guide](docs/KINESIOLOGY_AND_LOAD_GUIDE.md) ([Español](docs/GUIA_KINESIOLOGIA_Y_CARGA.md))
- [Predefined Plans, Goal Builder & Cardio Guide](docs/TRAINING_PLANS_AND_CARDIO_GUIDE.md) ([Español](docs/GUIA_PLANES_Y_CARDIO.md))
- [Privacy Policy HTML (GitHub Pages ready)](docs/privacy-policy.en.html) ([Español](docs/privacy-policy.html))

All instructional copy and visual assets were authored from scratch under a strict *clean-room* approach (no code or images from AGPL-3.0 repositories or third-party photography).

---

## Installation, Validation & Build

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Run on Web or Android
npx expo start --web
npx expo start --android

# 3. Full quality check (catalog + TypeScript + Jest)
npm run check

# 4. Maintenance scripts
npm run build:web          # Export static web bundle to dist/ (Cloudflare Workers / Pages compatible)
npm run brand:build        # Regenerate the 6 brand PNGs from art/brand/*.svg
npm run db:generate        # Generate Drizzle ORM SQL migrations

# 5. Build installable Android APK (personal) or AAB (Play Store) with EAS
npx eas build -p android --profile preview
npx eas build -p android --profile production
```

---

## License

Distributed under the **MIT** License. See [LICENSE](LICENSE).
