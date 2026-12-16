<p align="center">
  <img src="assets/icon.png" alt="Muvra Logo" width="110" />
</p>

<h1 align="center">Muvra</h1>

<p align="center">
  <strong>Diario de entrenamiento físico 100% offline (<em>local-first</em>) • Fuerza, Cardio y Movilidad</strong><br />
  <sub>Bilingual ES / EN • React Native (Expo SDK 58) • SQLite + Drizzle ORM • Strict Clean-Room • MIT License</sub>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-10B981.svg" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-10B981.svg" />
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-18181B.svg" />
  <img alt="Offline First" src="https://img.shields.io/badge/Architecture-100%25%20Offline-10B981.svg" />
</p>

<p align="center">
  <strong>Idioma / Language:</strong> <strong>Español</strong> | <a href="README.en.md">English</a>
</p>

<p align="center">
  <strong>Demo Web en vivo:</strong> <a href="https://muvra.ashcrow13.workers.dev">muvra.ashcrow13.workers.dev</a> <sub>(incluye botón de <em>Datos Demo</em> en 1 clic)</sub>
</p>

> **Alcance deportivo (no médico):** Todas las métricas de carga muscular, recuperación orientativa, volumen semanal y 1RM estimado son guías deportivas informativas y no sustituyen el criterio de un médico, kinesiólogo o entrenador calificado.

---

## Características principales

- **100% Offline (*Local-First*):** Persistencia local en `expo-sqlite` + Drizzle ORM (con migraciones SQL versionadas y adaptador `localStorage` para Expo Web / PWA). Recuperación automática de sesiones interrumpidas (`finished_at IS NULL`).
- **Bilingüe completo (`Español` / `English`):** Selector reactivo y persistido en Ajustes para interfaz, pestañas, calendario, músculos, equipamiento, progresión, sustitución, nombres de ejercicios y planes predefinidos.
- **Catálogo curado de 120 ejercicios propios (*clean-room*):** Cubre los **17 grupos musculares**, **10 patrones de movimiento**, **4 tipos de registro** (`weight_reps`, `bodyweight_reps`, `assisted_bodyweight`, `duration`) y equipamiento variado. Buscador bilingüe sin tildes y con sinónimos regionales ES/LATAM/EN.
- **6 Planes Predefinidos bilingües + Constructor guiado:** Planes listos para adoptar y generador personalizado (`Hipertrofia`, `Fuerza`, `Recomposición`, `Salud general`) con rotación de variantes entre sesiones y dosificación aeróbica en Zona 2.
- **Superseries (`A1` / `A2`) de punta a punta:** Vinculación y desvinculación de ejercicios en el editor de rutinas y en la sesión activa con persistencia en SQLite.
- **Check-in diario adaptativo:** Ajusta series y descansos según energía (`1–5`) y tiempo disponible sin alterar la rutina base.
- **Entrenamiento activo rápido:** Series `W` (calentamiento), `Working`, `D` (dropset), `F` (fallo), selector rápido de **RIR**, badges de **sobrecarga progresiva** (doble progresión, lineal con detección de estancamiento y progresión invertida en asistidos), **sustitución rápida** con aviso de seguridad y **temporizador de descanso** basado en timestamps + notificaciones locales + vibración háptica.
- **Mapa corporal interactivo y gráficos SVG:** Vista frontal/posterior en modo **Carga estimada (96h)** y **Volumen semanal fraccional (7d)**, gráfico de barras semanal y curva de tendencia de **1RM estimado (Epley)**.
- **Portabilidad total (JSON + CSV):** Respaldo JSON atómico versionado (`schema_version: 1`) y exportación del historial completo en **CSV (RFC 4180)** con protección contra inyección de fórmulas.

---

## Vista previa

<p align="center">
  <img src="docs/screenshots/muvra-progress.png" alt="Muvra Progress & BodyMap" width="420" />
</p>

---

## Stack tecnológico y arquitectura

| Capa | Tecnología |
| :--- | :--- |
| **Framework** | React Native + **Expo SDK 58** + **Expo Router** (TypeScript estricto) |
| **UI y Estilos** | **NativeWind v4** (Tailwind CSS, paleta Gris Oscuro `#09090B` + Verde Esmeralda `#10B981`) + `lucide-react-native` |
| **Base de datos local** | `expo-sqlite` + **Drizzle ORM** (9 tablas, migraciones SQL `0000–0002` e índices explícitos) |
| **Estado global** | **Zustand** (`activeWorkoutStore`, `restTimerStore`, `settingsStore`) |
| **i18n** | Módulo propio tipado cero-dependencias (`src/i18n/`) con paridad ES/EN verificada en compilación y tests |
| **Visualización** | `react-native-body-highlighter` + gráficos SVG propios (`react-native-svg`) |
| **Notificaciones y Hápticos** | `expo-notifications` + `expo-haptics` |
| **Testing & CI** | **Jest** + `ts-jest` (17 suites, 56 tests: dominio + integración end-to-end) y **GitHub Actions** (`.github/workflows/ci.yml`) |

### Estructura del repositorio

```text
muvra/
├── .github/workflows/     # CI automático (catalog:validate + typecheck + jest)
├── app/                   # Rutas Expo Router (5 pestañas + entrenamiento, planes, rutina, ejercicio, ajustes)
├── art/                   # Fuentes editables fuera del bundle (brand SVG, siluetas SVG)
├── assets/                # Iconos de marca PNG y fallbacks WebP (600x600)
├── docs/                  # Directrices científicas, capturas de pantalla y privacy-policy.html
├── scripts/               # CLI de curación/validación de catálogo (curate-exercises.mjs) y marca (build-brand-assets.mjs)
├── src/
│   ├── components/        # BodyMap, SimpleBarChart, SimpleLineChart, ExerciseVisualCard, RestTimerBanner
│   ├── data/              # muscles.seed.json, catalog/*.json -> exercises.seed.json, exerciseImages.ts
│   ├── db/                # Drizzle schema, migraciones, seed versionado y repositorios (.ts + .web.ts)
│   ├── domain/            # Lógica pura testeable (fatigue, checkin, progression, substitution, supersets, csvExport, planBuilder, backup, etc.)
│   ├── i18n/              # Diccionarios ES/EN tipados y hook useTranslation
│   ├── services/          # Notificaciones y transferencia de respaldos JSON/CSV (.ts + .web.ts)
│   └── store/             # Zustand stores
└── __tests__/             # 17 suites Jest (56 tests: dominio + integración de ciclo de vida)
```

---

## Rigor científico y estrategia *Clean-Room*

El proyecto cuenta con documentación técnica y científica verificada en PubMed/DOI (25 referencias en la guía kinesiológica y 7 en la guía de planes/cardio):

- [Guía Kinesiológica, Biomecánica y de Carga](docs/GUIA_KINESIOLOGIA_Y_CARGA.md) ([English](docs/KINESIOLOGY_AND_LOAD_GUIDE.md))
- [Guía de Planes Predefinidos y Cardio](docs/GUIA_PLANES_Y_CARDIO.md) ([English](docs/TRAINING_PLANS_AND_CARDIO_GUIDE.md))
- [Política de Privacidad HTML (lista para GitHub Pages)](docs/privacy-policy.html) ([English](docs/privacy-policy.en.html))

Todos los textos técnicos (`instructions`, `common_mistakes`) y recursos visuales fueron creados desde cero bajo estrategia *clean-room* (sin código ni imágenes de repositorios AGPL-3.0 o fotografías de terceros).

---

## Instalación, validación y compilación

```bash
# 1. Instalar dependencias
npm install --legacy-peer-deps

# 2. Arrancar en Web o Android
npx expo start --web
npx expo start --android

# 3. Verificación completa (catálogo + TypeScript + Jest)
npm run check

# 4. Otros scripts de mantenimiento
npm run build:web          # Exporta bundle web estático en dist/ (compatible con Cloudflare Workers / Pages)
npm run brand:build        # Regenera los 6 iconos/splash PNG desde art/brand/*.svg
npm run db:generate        # Genera migraciones SQL de Drizzle ORM

# 5. Compilar APK instalable (uso personal) o AAB (Play Store) con EAS
npx eas build -p android --profile preview
npx eas build -p android --profile production
```

---

## Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE).
