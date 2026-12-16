# Proyecto 7 — Guía Técnica, Arquitectura y Plan de Acción

> Documento maestro de arquitectura, especificaciones técnicas y hoja de ruta para el desarrollo de **Proyecto 7** (nombre provisorio): aplicación móvil de entrenamiento físico *local-first*, sin suscripciones ni publicidad, construida desde cero bajo estrategia *clean-room*.

---

## Tabla de Contenidos

1. [Resumen Ejecutivo y Principios de Diseño](#1-resumen-ejecutivo-y-principios-de-diseño)
2. [Marco Legal y Estrategia Clean-Room (OBLIGATORIO)](#2-marco-legal-y-estrategia-clean-room-obligatorio)
3. [Stack Tecnológico y Arquitectura del Proyecto](#3-stack-tecnológico-y-arquitectura-del-proyecto)
4. [Mapeo Oficial de Datos (`free-exercise-db` ↔ `react-native-body-highlighter`)](#4-mapeo-oficial-de-datos-free-exercise-db--react-native-body-highlighter)
5. [Modelo de Datos Detallado (SQLite + Drizzle ORM)](#5-modelo-de-datos-detallado-sqlite--drizzle-orm)
6. [Especificación de Lógica de Negocio (Algoritmos)](#6-especificación-de-lógica-de-negocio-algoritmos)
7. [Arquitectura de Pantallas y Flujos UX](#7-arquitectura-de-pantallas-y-flujos-ux)
8. [Pipeline de Curación de Catálogo e Imágenes (Etapa 1)](#8-pipeline-de-curación-de-catálogo-e-imágenes-etapa-1)
9. [Plan de Acción por Etapas (Roadmap y Criterios de Aceptación)](#9-plan-de-acción-por-etapas-roadmap-y-criterios-de-aceptación)
10. [Prompt Maestro para Retomar y Estado Actual](#10-prompt-maestro-para-retomar-y-estado-actual)

---

## 1. Resumen Ejecutivo y Principios de Diseño

### Visión del producto
Construir una aplicación móvil de entrenamiento físico personal en **español**, enfocada en fuerza e hipertrofia, que funcione **100% offline (*local-first*)**, sin cuentas de usuario, sin servidores externos, sin suscripciones ni publicidad, y legalmente blindada desde el primer día para su publicación en **Google Play Store** (y eventualmente **App Store**).

### Principios de diseño
- **Velocidad en el gimnasio:** Registrar una serie debe tomar los mínimos toques posibles (idealmente 1–2 toques usando los valores sugeridos o de la sesión anterior) y ser operable con una sola mano.
- **Confiabilidad offline absoluta:** La app no depende de red en ningún flujo. Imágenes, catálogo, historial, cálculos de fatiga y temporizadores funcionan sin señal (sólo modo avión o sótanos de gimnasio).
- **Propiedad total de los datos:** Todos los datos residen en SQLite local con exportación e importación manual en JSON versionado (`schema_version`).
- **Arquitectura modular y testeable:** La lógica de dominio (fatiga, progresión, check-in, sustituciones, conversión de unidades, 1RM y respaldos) vive aislada en TypeScript puro sin dependencias de React ni SQLite, permitiendo pruebas unitarias rápidas con Jest.

---

## 2. Marco Legal y Estrategia *Clean-Room* (OBLIGATORIO)

### Reglas estrictas de propiedad intelectual
1. **Desarrollo 100% desde cero:** Todo el código fuente, textos de interfaz, instrucciones técnicas y lógica de negocio se escriben desde cero.
2. **Prohibición absoluta sobre proyectos AGPL-3.0, fotografías y textos de terceros:**
   - Está **estrictamente prohibido** copiar código, hacer *fork* o extraer imágenes/GIFs de repositorios con licencia **AGPL-3.0** (como `DuarteSantos8/openGym`, `alexpcosta/opengym` o `wger`), así como usar repositorios con GIFs extraídos sin licencia (como *scrapes* de ExerciseDB).
   - Queda también **prohibido** empaquetar las fotografías JPG o traducir literalmente las instrucciones en inglés de `yuhonas/free-exercise-db` (contienen logos visibles de terceros, rostros reales sin cesión de derechos y provienen de *scrapes* históricos vía `wrkout/exercises.json`, lo que implica riesgo de *license laundering*). De `free-exercise-db` solo pueden tomarse datos factuales de inventario y taxonomía como punto de partida.
3. **Aislamiento del workspace:** Abrir siempre el editor y los asistentes de IA **directamente dentro de `Proyecto-7/`**, nunca en la carpeta padre donde coexistan repositorios de referencia con licencia AGPL-3.0, evitando indexación o contaminación accidental.

### Recursos permitidos para uso directo

| Recurso | Licencia | Uso en Proyecto 7 | Detalles verificados |
| :--- | :--- | :--- | :--- |
| `yuhonas/free-exercise-db` | **Unlicense** (Dominio Público) | Únicamente referencia factual de inventario y taxonomía (punto de partida para curación propia). **Prohibido** usar sus fotografías JPG o traducciones literales de instrucciones. | 876 registros factuales (requieren curación biomecánica manual por campos nulos y músculos inexactos); fotos e instrucciones descartadas por riesgo de copyright de terceros. |
| `react-native-body-highlighter` (v3.2.0) | **MIT** | Mapa muscular interactivo frontal y posterior | Soporta `gender` (`male`/`female`), `side` (`front`/`back`), `onBodyPartPress`, `styles.fill`, `color`, `intensity`; usa `react-native-svg` `^15.9.0` |
| `lucide-react-native` | **MIT** | Iconografía general de la interfaz | Incluir atribución en pantalla de Licencias |

### Inspiración puramente conceptual de UX (implementación propia)
- **Muscle Booster:** Check-in diario previo al entrenamiento (energía y tiempo disponible) para adaptar el volumen de la sesión y sustitución rápida de ejercicios.
- **openGym:** Mapa corporal con vistas de fatiga/balance y reglas explícitas de progresión (doble progresión y progresión lineal).
- **Hevy / Strong:** Pantalla de entrenamiento minimalista con registro rápido de series, visibilidad inmediata del peso/repeticiones de la sesión anterior y temporizador de descanso automático.

### Requisitos obligatorios de tienda
- Identidad visual y branding propios.
- **Assets visuales 100% propios:** siluetas simples en el MVP, con evolución futura a renders 3D propios.
- **Aviso de uso deportivo (no médico):** visible en onboarding, Ajustes y pantallas de consulta (uso informativo/deportivo, no reemplaza consejo médico ni kinesiológico, detener el ejercicio ante dolor articular o agudo), evitando lenguaje clínico o diagnóstico para cumplir con la *Health Apps Declaration* de Google Play.
- Pantalla de **"Licencias de código abierto"** en Ajustes listando las dependencias MIT/Apache/Unlicense.
- Almacenamiento 100% local sin recolección de datos personales ni analíticas de terceros.

---

## 3. Stack Tecnológico y Arquitectura del Proyecto

### Stack confirmado
- **Framework:** React Native con **Expo** (TypeScript estricto) y **Expo Router** (navegación basada en archivos).
- **Persistencia local:** `expo-sqlite` + **Drizzle ORM** (con migraciones tipadas).
- **Estado global de sesión:** **Zustand** (para sesión de entrenamiento activa, temporizador de descanso y preferencias reactivas).
- **Estilos e UI:** **NativeWind** (Tailwind CSS para React Native) + `lucide-react-native`.
- **Visualización:** `react-native-body-highlighter` (mapa corporal) y `react-native-gifted-charts` (gráficos de volumen, 1RM y progreso).
  - *Nota técnica para Etapa 2:* Verificar compatibilidad de `react-native-body-highlighter` v3.2.0 con la versión de Expo / New Architecture (`react-native-svg`). Si presenta incompatibilidades, reemplazar por un componente SVG propio ligero sobre `react-native-svg`.
- **Capacidades nativas:** `expo-notifications` (avisos locales de fin de descanso en segundo plano) y `expo-haptics` (feedback táctil al completar series o finalizar descanso).
- **Assets visuales propios offline (estrategia en 2 fases):**
  - **MVP (v1):** Siluetas simples / diagramas vectoriales o WebP propios (2 poses: inicio y fin) sin fotos de terceros, cargados mediante un registro estático desacoplado (`src/data/exerciseImages.ts`) indexado por `exercise.id` (Metro/React Native no soporta `require()` con rutas dinámicas).
  - **Post-MVP (v1.1+):** Reemplazo progresivo por **renders 3D propios** (maniquí neutro en Blender exportado a 2–3 frames WebP o WebP animado liviano) sin cambiar la UI ni el esquema de base de datos.
- **Idioma de la app:** Español.

### Estructura de directorios propuesta (`Proyecto-7/`)

```text
Proyecto-7/
├── docs/                         # Directrices técnicas, kinesiológicas y visuales del proyecto
│   ├── GUIA_KINESIOLOGIA_Y_CARGA.md
│   ├── GUIA_PLANES_Y_CARDIO.md
│   ├── PROTOCOLO_CURACION_CATALOGO.md
│   ├── GUIA_ASSETS_VISUALES.md
│   ├── WIREFRAMES_MVP.md
│   └── AUDITORIA_DIRECTRICES_Y_CATALOGO.md
├── app/                          # Rutas Expo Router
│   ├── _layout.tsx               # Root layout (inicialización DB, seed, canal notificaciones)
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Navegación de 5 pestañas principales
│   │   ├── index.tsx             # Rutinas / Hoy (Check-in modal + iniciar rutina)
│   │   ├── calendar.tsx          # Calendario semanal/mensual y metas OMS
│   │   ├── library.tsx           # Biblioteca de ejercicios y rutinas
│   │   ├── progress.tsx          # Progreso, gráficos SVG y mapa corporal
│   │   └── settings.tsx          # Ajustes generales y equipamiento
│   ├── workout/
│   │   └── [sessionId].tsx       # Pantalla modal dedicada de Entrenamiento Activo
│   ├── routine/
│   │   └── [id].tsx              # Editor / detalle de rutina
│   ├── exercise/
│   │   └── [id].tsx              # Detalle de ejercicio (imágenes, instrucciones, historial, PRs)
│   └── settings/
│       ├── index.tsx             # Configuración de unidades, equipo, respaldo JSON
│       └── licenses.tsx          # Licencias de código abierto
├── assets/
│   └── exercises/                # Assets visuales propios (<id>/0.webp, 1.webp o siluetas MVP; reemplazables por renders 3D)
├── scripts/
│   └── curate-exercises.mjs      # Validación de catálogo curado, optimización de assets propios y codegen
├── src/
│   ├── components/
│   │   ├── body-map/             # Wrapper de mapa corporal, leyenda de colores y selector front/back
│   │   ├── workout/              # Filas de serie, teclado rápido, banner de descanso, modal de sustitución
│   │   ├── charts/               # Gráficos de progresión de fuerza y volumen semanal
│   │   └── ui/                   # Botones, tarjetas, badges, inputs reutilizables
│   ├── data/
│   │   ├── muscles.seed.json     # Catálogo de los 17 músculos con mapeo svg_slug y recuperación
│   │   ├── exercises.seed.json   # ~150-200 ejercicios curados biomecánicamente con instrucciones propias en español
│   │   └── exerciseImages.ts     # Archivo autogenerado con mapa estático require(...) por id
│   ├── db/
│   │   ├── client.ts             # Instancia expo-sqlite + Drizzle
│   │   ├── schema.ts             # Definición completa de tablas e índices en Drizzle
│   │   ├── seed.ts               # Seeding inicial y actualizaciones idempotentes por versión
│   │   ├── migrations/           # Migraciones SQL generadas por drizzle-kit
│   │   └── repositories/         # Consultas encapsuladas por dominio (routines, sessions, sets, stats)
│   ├── domain/                   # Lógica pura TS (0 dependencias de React o SQLite)
│   │   ├── fatigue.ts            # Cálculo de fatiga muscular 96h y agregación por svg_slug
│   │   ├── progression.ts        # Reglas double, linear y detección de estancamiento
│   │   ├── checkin.ts            # Adaptación de volumen/tiempo según energía y minutos
│   │   ├── substitution.ts       # Ranking de ejercicios sustitutos
│   │   ├── units.ts              # Conversión kg <-> lb y redondeo
│   │   ├── oneRepMax.ts          # Estimación de 1RM (fórmula de Epley)
│   │   └── backup.ts             # Serialización, validación y migración de respaldos JSON
│   └── store/
│       ├── activeWorkoutStore.ts # Estado de la sesión en curso
│       ├── restTimerStore.ts     # Máquina de estados del temporizador por timestamp
│       └── settingsStore.ts      # Preferencias cacheadas en memoria
└── __tests__/
    └── domain/                   # Tests unitarios Jest para todo src/domain/
```

---

## 4. Mapeo Oficial de Datos (`free-exercise-db` ↔ `react-native-body-highlighter`)

### Catálogo de 17 músculos y relación N:1 con `svg_slug`

`free-exercise-db` se toma únicamente como **taxonomía base de referencia**, la cual define 17 claves de músculo, mientras que `react-native-body-highlighter` v3.2.0 agrupa algunas zonas anatómicas bajo un mismo `Slug`. La columna `muscles.svg_slug` resuelve esta diferencia mediante una relación **N:1** (`abductors` + `glutes` → `gluteal`; `lats` + `middle back` → `upper-back`):

| `muscle_id` (`free-exercise-db`) | `name_es` | `svg_slug` (`react-native-body-highlighter`) | `base_recovery_hours` | Notas anatómicas |
| :--- | :--- | :--- | :---: | :--- |
| `abdominals` | Abdominales | `abs` | 36 | Recuperación rápida |
| `abductors` | Abductores | `gluteal` | 48 | Agregado N:1 con `glutes` en mapa corporal |
| `adductors` | Aductores | `adductors` | 48 | — |
| `biceps` | Bíceps | `biceps` | 48 | — |
| `calves` | Gemelos / Pantorrillas | `calves` | 36 | Alta tolerancia a frecuencia |
| `chest` | Pecho / Pectorales | `chest` | 48 | — |
| `forearms` | Antebrazos | `forearm` | 36 | — |
| `glutes` | Glúteos | `gluteal` | 72 | Grupo grande, comparte `gluteal` |
| `hamstrings` | Isquiotibiales | `hamstring` | 72 | Grupo grande posterior |
| `lats` | Dorsales | `upper-back` | 48 | Agregado N:1 con `middle back` |
| `lower back` | Lumbar / Espalda baja | `lower-back` | 72 | Alta demanda sistémica y axial |
| `middle back` | Espalda media | `upper-back` | 48 | Comparte `upper-back` con `lats` |
| `neck` | Cuello | `neck` | 36 | — |
| `quadriceps` | Cuádriceps | `quadriceps` | 72 | Grupo grande anterior |
| `shoulders` | Hombros / Deltoides | `deltoids` | 48 | — |
| `traps` | Trapecios | `trapezius` | 48 | — |
| `triceps` | Tríceps | `triceps` | 48 | — |

> *Nota:* `react-native-body-highlighter` también incluye slugs auxiliares (`ankles`, `feet`, `hands`, `hair`, `head`, `knees`, `obliques`, `tibialis`) que pueden dejarse sin datos (`defaultFill`) o en `disabledParts` para evitar pulsaciones accidentales.
>
> *Nota kinesiológica obligatoria:*
> 1. Las asignaciones originales de `primaryMuscles`/`secondaryMuscles` y los campos nulos (`force`, `mechanic`, `equipment`) de `free-exercise-db` presentan inexactitudes biomecánicas (por ejemplo, `Barbell Deadlift` marca solo `lower back` como primario y relega `glutes`/`hamstrings`, o `Barbell Squat` otorga el mismo peso secundario a `calves` que a `glutes`). Por ello, la **curación biomecánica manual** de cada ejercicio es obligatoria antes de poblar el catálogo.
> 2. Las agrupaciones N:1 del mapa (`shoulders` agrupa deltoides anterior, lateral y posterior; `upper-back` agrupa dorsales y espalda media) simplifican la visualización anatómica, por lo que el mapa debe presentarse siempre como una **estimación orientativa** en la UI.

### Valores exactos de `free-exercise-db` e inferencia de `tracking_type`

- **`equipment` (12 valores + `null`):** `barbell`, `dumbbell`, `body only`, `cable`, `machine`, `kettlebells`, `bands`, `e-z curl bar`, `exercise ball`, `medicine ball`, `foam roll`, `other`, `null`.
- **`category` (7 valores):** `strength`, `powerlifting`, `olympic weightlifting`, `plyometrics`, `strongman`, `stretching`, `cardio`.
- **`force` (3 valores + `null`):** `push`, `pull`, `static`, `null`.
- **`mechanic` (2 valores + `null`):** `compound`, `isolation`, `null`.
- **`level` (3 valores):** `beginner`, `intermediate`, `expert`.

#### Regla de inferencia inicial de `tracking_type`
Durante la curación del catálogo (Etapa 1), cada ejercicio recibe un `tracking_type` (editable manualmente en el JSON curado):
1. Si `category` es `stretching` o `cardio`, o `force === "static"` (ej. planchas): **`duration`** (segundos).
2. Si el nombre contiene `"assisted"` (ej. dominadas o fondos asistidos): **`assisted_bodyweight`** (peso de asistencia en `kg` + reps).
3. Si `equipment === "body only"` (y no es isométrico/estiramiento): **`bodyweight_reps`** (reps, con peso adicional opcional si se usa lastre).
4. En el resto de casos (`barbell`, `dumbbell`, `cable`, `machine`, `kettlebells`, `e-z curl bar`, etc.): **`weight_reps`** (peso en `kg` + reps).

---

## 5. Modelo de Datos Detallado (SQLite + Drizzle ORM)

> **Regla de oro de unidades:** Todos los pesos se persisten **siempre en `kg`** en SQLite. La conversión a `lb` (`weight_kg * 2.20462262`, con redondeo configurable a `0.5` o `1` lb) ocurre únicamente en la capa de presentación e input según `user_settings.weight_unit`. Esto evita cualquier corrupción histórica al cambiar de unidad.

### Definición de las 9 tablas principales

#### 1. `muscles`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Clave original (`chest`, `lats`, etc.) |
| `name_es` | `TEXT` | `NOT NULL` | Nombre visible en español |
| `svg_slug` | `TEXT` | `NOT NULL` | Slug de `react-native-body-highlighter` |
| `base_recovery_hours` | `INTEGER` | `NOT NULL DEFAULT 48` | Horas base de recuperación |

#### 2. `exercises`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | ID único (slug de `free-exercise-db` o UUID para custom) |
| `name` | `TEXT` | `NOT NULL` | Nombre original en inglés (búsqueda bilingüe) |
| `name_es` | `TEXT` | `NOT NULL` | Nombre traducido al español |
| `force` | `TEXT` | `NULL` | `'push' \| 'pull' \| 'static'` |
| `level` | `TEXT` | `NOT NULL` | `'beginner' \| 'intermediate' \| 'expert'` |
| `mechanic` | `TEXT` | `NULL` | `'compound' \| 'isolation'` |
| `equipment` | `TEXT` | `NULL` | Equipamiento requerido |
| `category` | `TEXT` | `NOT NULL` | Categoría del ejercicio |
| `tracking_type` | `TEXT` | `NOT NULL DEFAULT 'weight_reps'` | `'weight_reps' \| 'bodyweight_reps' \| 'assisted_bodyweight' \| 'duration'` |
| `movement_pattern` | `TEXT` | `NOT NULL DEFAULT 'isolation_upper'` | `'push_horizontal' \| 'push_vertical' \| 'pull_horizontal' \| 'pull_vertical' \| 'hinge' \| 'squat' \| 'isolation_upper' \| 'isolation_lower' \| 'core' \| 'cardio'` |
| `load_input_mode` | `TEXT` | `NOT NULL DEFAULT 'total'` | `'total' \| 'per_dumbbell' \| 'per_side'` |
| `instructions` | `TEXT` | `NOT NULL DEFAULT '[]'` | JSON `string[]` con pasos redactados desde cero en español (posición inicial, ejecución y respiración) |
| `common_mistakes` | `TEXT` | `NOT NULL DEFAULT '[]'` | JSON `string[]` con errores técnicos frecuentes y *cues* de seguridad en español |
| `images` | `TEXT` | `NOT NULL DEFAULT '[]'` | JSON `string[]` con claves de assets visuales propios (siluetas MVP / futuros renders 3D) |
| `default_rest_seconds` | `INTEGER` | `NOT NULL DEFAULT 90` | Descanso sugerido por defecto |
| `default_weight_increment_kg` | `REAL` | `NOT NULL DEFAULT 2.5` | Incremento sugerido por defecto según ejercicio/equipo (`1.0`–`1.25` aislamiento/mancuernas pequeñas, `2.5` compuestos tren superior, `2.5`–`5.0` tren inferior); pre-llena `routine_exercises.weight_increment_kg` |
| `fatigue_multiplier` | `REAL` | `NOT NULL DEFAULT 1.0` | Factor calibrable de demanda/fatiga del ejercicio (`0.8` aislamiento máquina, `1.0` estándar, `1.2`–`1.3` compuesto axial o alto daño excéntrico) |
| `is_custom` | `INTEGER` | `NOT NULL DEFAULT 0` | `0` catálogo base, `1` creado por el usuario |
| `is_archived` | `INTEGER` | `NOT NULL DEFAULT 0` | `1` si fue archivado (preserva historial) |

#### 3. `exercise_muscles`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `exercise_id` | `TEXT` | `NOT NULL REFERENCES exercises(id) ON DELETE CASCADE` | FK a ejercicio |
| `muscle_id` | `TEXT` | `NOT NULL REFERENCES muscles(id) ON DELETE RESTRICT` | FK a músculo |
| `role` | `TEXT` | `NOT NULL` | `'primary' \| 'secondary'` |
| `activation_factor` | `REAL` | `NOT NULL` | `1.0` primario, `0.5` secundario por defecto (ajustable p. ej. `0.25`–`0.75` en curación biomecánica propia) |
| *PK compuesta* | — | `PRIMARY KEY (exercise_id, muscle_id)` | Un músculo aparece una sola vez por ejercicio |

#### 4. `routines`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | UUID |
| `name` | `TEXT` | `NOT NULL` | Nombre de la rutina (ej. "Empuje A") |
| `description` | `TEXT` | `NULL` | Descripción opcional |
| `estimated_minutes` | `INTEGER` | `NOT NULL DEFAULT 60` | Duración estimada |
| `scheduled_days` | `TEXT` | `NOT NULL DEFAULT '[]'` | JSON `number[]` con días de la semana programados (`1=Lun .. 7=Dom`) |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` | Orden en biblioteca |
| `created_at` | `INTEGER` | `NOT NULL` | Timestamp Unix ms |
| `updated_at` | `INTEGER` | `NOT NULL` | Timestamp Unix ms |

#### 5. `routine_exercises`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | UUID |
| `routine_id` | `TEXT` | `NOT NULL REFERENCES routines(id) ON DELETE CASCADE` | FK a rutina |
| `exercise_id` | `TEXT` | `NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT` | FK a ejercicio |
| `sort_order` | `INTEGER` | `NOT NULL` | Posición en la rutina |
| `superset_group` | `TEXT` | `NULL` | Identificador compartido para superseries (ej. `'A'`) |
| `target_sets` | `INTEGER` | `NOT NULL DEFAULT 3` | Series objetivo |
| `target_reps_min` | `INTEGER` | `NOT NULL DEFAULT 8` | Límite inferior de repeticiones |
| `target_reps_max` | `INTEGER` | `NOT NULL DEFAULT 12` | Límite superior de repeticiones |
| `rest_seconds` | `INTEGER` | `NOT NULL DEFAULT 90` | Descanso entre series |
| `progression_rule` | `TEXT` | `NOT NULL DEFAULT 'double'` | `'double' \| 'linear' \| 'none'` |
| `weight_increment_kg` | `REAL` | `NOT NULL DEFAULT 2.5` | Incremento sugerido al progresar (hereda por defecto `exercises.default_weight_increment_kg`) |
| `notes` | `TEXT` | `NULL` | Notas fijas de ejecución |

#### 6. `workout_sessions`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | UUID |
| `routine_id` | `TEXT` | `NULL REFERENCES routines(id) ON DELETE SET NULL` | Rutina origen (si aplica) |
| `name` | `TEXT` | `NOT NULL` | Nombre de la sesión |
| `started_at` | `INTEGER` | `NOT NULL` | Timestamp Unix ms de inicio |
| `finished_at` | `INTEGER` | `NULL` | `NULL` mientras la sesión sigue activa (permite recuperación tras cierre) |
| `energy_level` | `INTEGER` | `NULL` | Check-in diario `1..5` |
| `available_minutes` | `INTEGER` | `NULL` | Minutos declarados en check-in |
| `bodyweight_kg` | `REAL` | `NULL` | Peso corporal registrado ese día |
| `notes` | `TEXT` | `NULL` | Notas generales de la sesión |

#### 7. `workout_exercises`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | UUID |
| `session_id` | `TEXT` | `NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE` | FK a sesión |
| `exercise_id` | `TEXT` | `NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT` | FK al ejercicio ejecutado |
| `substituted_from_id` | `TEXT` | `NULL REFERENCES exercises(id) ON DELETE SET NULL` | Ejercicio original si hubo sustitución |
| `sort_order` | `INTEGER` | `NOT NULL` | Orden en la sesión |
| `superset_group` | `TEXT` | `NULL` | Grupo de superserie |
| `notes` | `TEXT` | `NULL` | Notas puntuales de la sesión |

#### 8. `workout_sets`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | UUID |
| `workout_exercise_id` | `TEXT` | `NOT NULL REFERENCES workout_exercises(id) ON DELETE CASCADE` | FK al bloque de ejercicio |
| `exercise_id` | `TEXT` | `NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT` | Desnormalizado para acelerar historial, última sesión y PRs |
| `set_number` | `INTEGER` | `NOT NULL` | Número correlativo de serie (`1..N`) |
| `set_type` | `TEXT` | `NOT NULL DEFAULT 'working'` | `'warmup' \| 'working' \| 'dropset' \| 'failure'` |
| `weight_kg` | `REAL` | `NULL` | Peso en kg (`NULL` si es solo duración) |
| `reps` | `INTEGER` | `NULL` | Repeticiones completadas |
| `rir` | `INTEGER` | `NULL` | Reps In Reserve (`0..5+`), base del cálculo de fatiga |
| `duration_seconds` | `INTEGER` | `NULL` | Duración para ejercicios tipo `duration` |
| `is_completed` | `INTEGER` | `NOT NULL DEFAULT 0` | `0` pendiente, `1` completada |
| `completed_at` | `INTEGER` | `NULL` | Timestamp Unix ms al marcar la serie |

#### 9. `user_settings`
| Columna | Tipo SQLite | Restricciones / Default | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY DEFAULT 1` | Fila única (`id = 1`) |
| `weight_unit` | `TEXT` | `NOT NULL DEFAULT 'kg'` | `'kg' \| 'lb'` |
| `default_rest_seconds` | `INTEGER` | `NOT NULL DEFAULT 90` | Descanso global por defecto |
| `recovery_factor` | `REAL` | `NOT NULL DEFAULT 1.0` | Multiplicador personal de recuperación (`0.7` a `1.4`) |
| `current_bodyweight_kg` | `REAL` | `NULL` | Peso corporal actual |
| `body_map_gender` | `TEXT` | `NOT NULL DEFAULT 'male'` | `'male' \| 'female'` para `react-native-body-highlighter` |
| `available_equipment` | `TEXT` | `NOT NULL DEFAULT '[]'` | JSON `string[]` de equipamiento disponible en el gimnasio |
| `rest_sound_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | Sonido al terminar descanso |
| `rest_vibration_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | Vibración háptica al terminar descanso |
| `catalog_seed_version` | `INTEGER` | `NOT NULL DEFAULT 0` | Control de versión para actualizar el catálogo sin tocar datos custom |

### Índices explícitos en Drizzle
- `idx_workout_sets_exercise_completed` en `workout_sets(exercise_id, completed_at)` — acelera carga de última sesión, PRs y fatiga.
- `idx_workout_sessions_finished` en `workout_sessions(finished_at)` — acelera detección de sesión activa (`IS NULL`) e historial reciente.
- `idx_exercise_muscles_muscle_role` en `exercise_muscles(muscle_id, role)` — acelera filtrado de sustituciones por músculo primario.

### Estrategia de Seeding y Actualizaciones
- Al iniciar la app, se compara `user_settings.catalog_seed_version` con la constante `CURRENT_CATALOG_VERSION` del bundle.
- Si `catalog_seed_version < CURRENT_CATALOG_VERSION`, dentro de una transacción SQLite se hace *upsert* de `muscles`, `exercises` (únicamente donde `is_custom = 0`) y `exercise_muscles`, sin borrar ni sobrescribir ejercicios creados por el usuario (`is_custom = 1`) ni su historial.

### Formato de Respaldo JSON (`schema_version`)

```json
{
  "schema_version": 1,
  "exported_at": "2026-12-05T21:00:00.000Z",
  "app_version": "1.0.0",
  "data": {
    "user_settings": [],
    "custom_exercises": [],
    "custom_exercise_muscles": [],
    "routines": [],
    "routine_exercises": [],
    "workout_sessions": [],
    "workout_exercises": [],
    "workout_sets": []
  }
}
```

- **Validación al importar:** Verificar presencia de `schema_version` numérico soportado, estructura de arrays requerida e integridad referencial básica antes de tocar la base de datos.
- **Modo de importación:** Reemplazo limpio ejecutado dentro de una **transacción atómica** (`BEGIN ... COMMIT` / `ROLLBACK` ante cualquier error), conservando el catálogo base (`is_custom = 0`).

---

## 6. Especificación de Lógica de Negocio (Algoritmos)

Toda la lógica descrita aquí vive en `src/domain/` como funciones puras deterministas.

### A. Fatiga Muscular Dinámica (ventana de 96 horas)

> **Naturaleza del modelo:** Es una **heurística orientativa de carga de entrenamiento** (no un modelo fisiológico ni diagnóstico médico). En la UI debe presentarse explícitamente como *"Carga estimada / Recuperación orientativa"*. Los casos borde (`failure`, `dropset`, `duration`) y el conteo fraccional de volumen semanal se rigen por [docs/GUIA_KINESIOLOGIA_Y_CARGA.md](docs/GUIA_KINESIOLOGIA_Y_CARGA.md).

La fatiga no se almacena como estado estático; se recalcula bajo demanda a partir de las series completadas en las últimas **96 horas** (`completed_at >= now - 96h`), excluyendo series con `set_type === 'warmup'`.

1. **Factor de intensidad por RIR (`rirFactor`):**
   - `rir === 0`: `1.00`
   - `rir === 1`: `0.85`
   - `rir === 2` (o `rir === null`, valor por defecto si el usuario no lo registra): `0.70`
   - `rir === 3`: `0.55`
   - `rir >= 4`: `0.40`
2. **Contribución de cada serie a un músculo:**
   $$\text{recoveryHours} = \text{muscle.base\_recovery\_hours} \times \text{user\_settings.recovery\_factor}$$
   $$\text{hoursElapsed} = \frac{\text{now} - \text{set.completed\_at}}{3\,600\,000}$$
   $$\text{decay} = \max\left(0,\ 1 - \frac{\text{hoursElapsed}}{\text{recoveryHours}}\right)$$
   $$\text{setLoad} = \text{BASE\_SET\_FATIGUE} \times \text{exercise.fatigue\_multiplier} \times \text{activation\_factor} \times \text{rirFactor} \times \text{decay}$$
   *(Valor inicial sugerido: `BASE_SET_FATIGUE = 18`, de modo que ~5–6 series efectivas al fallo en un ejercicio estándar sitúan al músculo cerca del 85–100% de carga estimada. Tanto `BASE_SET_FATIGUE`, `fatigue_multiplier` como `base_recovery_hours` son parámetros calibrables tras revisión kinesiológica y pruebas reales).*
3. **Normalización por músculo:**
   $$\text{fatigue}(m) = \min\left(100,\ \sum \text{setLoad}\right)$$
4. **Agregación visual N:1 hacia `react-native-body-highlighter`:**
   - Para cada `svg_slug`, se calcula `MAX(fatigue(m))` entre todos los músculos asociados a ese slug.
   - **Escala de 5 niveles de color** (ejemplo para tema oscuro/claro):
     - `0%` (Recuperado): color neutro base (`defaultFill`)
     - `1–25%` (Carga ligera): verde/azul suave
     - `26–50%` (Fatiga moderada): amarillo
     - `51–75%` (Fatiga alta): naranja
     - `76–100%` (Fatiga máxima / necesita descanso): rojo

### B. Check-in Diario (Energía 1–5 + Minutos Disponibles)

Antes de iniciar una rutina, el usuario puede indicar su energía (`1..5`) y el tiempo disponible (`available_minutes`). El algoritmo en `src/domain/checkin.ts` devuelve un plan ajustado no destructivo (no modifica la plantilla original):

| Nivel de Energía | Ajuste de series por ejercicio | Ajuste de descanso | Nota al usuario |
| :---: | :--- | :--- | :--- |
| **1 (Muy baja)** | `-40%` (mínimo 1 serie efectiva) | `+30s` | "Sesión de mantenimiento / descarga ligera" |
| **2 (Baja)** | `-20%` (mínimo 2 series) | `+15s` | "Volumen reducido para priorizar técnica" |
| **3 (Normal)** | `0%` (plan original) | `0s` | "Volumen estándar" |
| **4 (Alta)** | `0%` (o `+1` serie en compuesto principal si hay tiempo) | `0s` | "Buen día para buscar progreso" |
| **5 (Máxima)** | `+1` serie en compuestos principales (si cabe en tiempo) | `0s` | "Energía al máximo" |

- **Restricción de tiempo (`available_minutes`):** Se estima el tiempo de cada ejercicio como `sets * (45s ejecución + rest_seconds)`. Si la suma supera `available_minutes`, primero se reducen descansos accesorios (hasta mínimo 60s) y, si aún excede, se marcan los últimos ejercicios de aislamiento (`mechanic === 'isolation'`) como *"Omitibles hoy por tiempo"* para que el usuario confirme con un toque.

### C. Sobrecarga Progresiva y 1RM Estimado

Evaluado sobre las series completadas de tipo `working` de la **última sesión válida** del mismo ejercicio (`weight_increment_kg` toma por defecto `exercises.default_weight_increment_kg`, diferenciado por tipo de ejercicio y equipamiento para evitar saltos desproporcionados en aislamiento):

- **Regla `double` (Doble Progresión — recomendada por defecto):**
  - Si **todas** las series de trabajo alcanzaron `reps >= target_reps_max` con el mismo peso (o superior): sugerir **`weight_kg + weight_increment_kg`** y reiniciar objetivo al rango `target_reps_min`.
  - En caso contrario: mantener `weight_kg` y sugerir intentar `+1 rep` respecto a la sesión anterior.
- **Regla `linear` (Progresión Lineal):**
  - Si **todas** las series de trabajo alcanzaron `reps >= target_reps_min`: sugerir **`weight_kg + weight_increment_kg`**.
  - **Detección de estancamiento:** Si en **2 sesiones consecutivas** no alcanza `target_reps_min`, mostrar aviso discreto de posible descarga (`-10%` del peso).
- **Regla `none`:** Mostrar únicamente los valores de la última sesión sin sugerencia automática de incremento.
- **1RM Estimado (fórmula de Epley):**
  $$\text{1RM} = \text{weight\_kg} \times \left(1 + \frac{\text{reps}}{30}\right)$$
  *(Aplicada únicamente cuando `1 <= reps <= 12` para evitar distorsiones en series muy largas; si `reps === 1`, `1RM = weight_kg`).*

### D. Sustitución Rápida en el Gimnasio

Cuando una máquina está ocupada o un ejercicio genera molestia, `src/domain/substitution.ts` filtra y ordena alternativas desde SQLite:
1. **Filtro obligatorio:** `is_archived = 0`, distinto al ejercicio actual, excluir ejercicios ya presentes en la sesión activa, y compartir al menos un músculo con `role = 'primary'`.
2. **Filtro de equipamiento:** Si `user_settings.available_equipment` no está vacío, priorizar o filtrar por equipamiento disponible (incluyendo siempre `body only`).
3. **Puntuación de similitud (orden descendente):**
   - `+3` si coincide el músculo primario principal.
   - `+2` si coincide `mechanic` (`compound` vs `isolation`).
   - `+1` si coincide `force` (`push` / `pull` / `static`).
   - `+1` si coincide `tracking_type`.
4. **Alcance elegido por el usuario:** *"Solo para esta sesión"* (registra `substituted_from_id` en `workout_exercises`) o *"Actualizar también la rutina"*.
5. **Nota de seguridad:** Si la sustitución se motiva por molestia o dolor articular, mostrar un recordatorio breve de no entrenar sobre dolor agudo y consultar a un profesional si persiste (sin emitir diagnósticos).

### E. Temporizador de Descanso Confiable en Segundo Plano

- **Basado en timestamps absolutos:** Al completar una serie, se calcula `restEndsAt = Date.now() + restSeconds * 1000` y se guarda en `restTimerStore`. **Nunca** depender de `setInterval` para medir el tiempo transcurrido.
- **Notificación local programada:** Al iniciar el descanso, se programa una notificación con `expo-notifications` para `restEndsAt` en un canal Android dedicado (`"rest-timer"`, importancia alta, sonido/vibración según `user_settings`).
- **Controles en vivo:**
  - `-15s` / `+15s`: recalculan `restEndsAt`, cancelan la notificación previa y reprograman la nueva.
  - `Saltar`: limpia `restEndsAt` y cancela la notificación pendiente.
- **Resincronización con `AppState`:** Cuando la app vuelve a primer plano (`active`), la UI recalcula `Math.max(0, Math.ceil((restEndsAt - Date.now()) / 1000))`. Si ya expiró en segundo plano, dispara `expo-haptics` (si procede) y limpia el estado.

---

## 7. Arquitectura de Pantallas y Flujos UX

### 5 Pestañas Principales (`app/(tabs)/`) y Planes (`/plans`)
1. **Inicio / Hoy (`index.tsx`):**
   - Resumen rápido de recuperación (mini vista de mapa muscular o estado general).
   - Acceso directo a **Check-in diario** (energía 1–5 + minutos disponibles) y botón principal para iniciar la rutina del día o un entrenamiento libre.
   - Banner de recuperación automática si existe una sesión con `finished_at IS NULL`.
2. **Biblioteca y Rutinas (`library.tsx`):**
   - Segmento **Mis Rutinas**: lista ordenable, duración estimada, músculos principales y botón de crear/editar.
   - Segmento **Ejercicios**: buscador bilingüe (`name_es` y `name`), filtros por músculo, equipamiento y categoría, más botón para crear ejercicio personalizado (`is_custom = 1`).
3. **Progreso y Mapa Corporal (`progress.tsx`):**
   - **Mapa muscular interactivo** (`react-native-body-highlighter`) con selector Frontal/Posterior, Género y modo de vista: *Carga estimada (96h)* / *Recuperación orientativa* vs *Volumen semanal (series por músculo)*. Debe incluir una breve nota explicativa de qué mide y de las zonas agrupadas (`shoulders`, `upper-back`, `gluteal`). Al tocar un músculo, muestra un panel inferior con el porcentaje estimado, horas restantes orientativas de recuperación y ejercicios recientes.
   - Gráficos (`react-native-gifted-charts`) de progresión de 1RM estimado por ejercicio y volumen semanal total.
   - Historial cronológico de sesiones pasadas.
4. **Ajustes (`settings/index.tsx`):**
   - Unidad de peso (`kg` / `lb`), descanso por defecto, factor de recuperación personal (`recovery_factor`), género del mapa corporal y equipamiento disponible.
   - **Respaldo de datos:** Exportar JSON / Importar JSON.
   - Acceso a **Aviso de uso deportivo (no médico)** y a **Licencias de código abierto** (`settings/licenses.tsx`).

### Flujo de Entrenamiento Activo (`app/workout/[sessionId].tsx`) y Detalle (`app/exercise/[id].tsx`)
- **Entrenamiento Activo:** pantalla modal dedicada sin distracciones (oculta la barra de pestañas).
- **Detalle de ejercicio (`app/exercise/[id].tsx`):** muestra siluetas propias en 2 poses (intercambiables por renders 3D propios en versiones futuras sin cambiar la UI), instrucciones propias (*Posición inicial*, *Ejecución y respiración*), bloque de *Errores frecuentes* (`common_mistakes`), historial y PRs.
- Cabecera fija: nombre de sesión, cronómetro total de entrenamiento y botón **Finalizar** (con confirmación si quedan series sin marcar).
- Por cada ejercicio: nombre, enlace rápido a técnica/imágenes, etiqueta de **última sesión** (`Ej. Anterior: 80 kg × 10, 10, 9`) y badge de sugerencia de progresión.
- Tabla de series optimizada para una mano: número/tipo (`W` warmup, `1..N` working, `D` dropset, `F` failure), input de peso, input de reps (o duración), selector rápido opcional de RIR y botón grande de check (`✓`) que dispara `expo-haptics` y arranca automáticamente el temporizador de descanso.
- Barra inferior/flotante persistente del temporizador de descanso (`01:15`, `-15s`, `+15s`, `Saltar`).
- Menú rápido por ejercicio: *Sustituir ejercicio*, *Añadir nota*, *Reordenar*, *Agrupar superserie*.

---

## 8. Pipeline de Curación de Catálogo, Rigor Kinesiológico y Assets Visuales (Etapa 1)

### Criterios de selección de ~150–200 ejercicios
- Usar `free-exercise-db` **únicamente como inventario factual de partida** para seleccionar un conjunto equilibrado que cubra los **17 músculos** (mínimo 6–8 ejercicios por grupo principal y 3–5 por grupos menores como cuello o antebrazos), añadiendo ejercicios modernos relevantes ausentes o mal cubiertos (ej. *hip thrust*, *sentadilla búlgara*, variantes actuales de polea y máquinas).
- La curación puede abordarse **por lotes**: un lote inicial de **50–60 ejercicios fundamentales** para validar el formato, la taxonomía y el flujo del MVP, escalando después a **150–200 ejercicios**.
- Priorizar equipamiento estándar de gimnasio y casa: `barbell`, `dumbbell`, `cable`, `machine`, `body only`, `kettlebells`, `e-z curl bar`, `bands`.
- Incluir variantes clave de `strength`, `powerlifting` y algunos básicos de `stretching`/`cardio` para validar el `tracking_type = 'duration'`.

### Curación kinesiológica e instrucciones propias
- Corregir manualmente las asignaciones de `primaryMuscles` / `secondaryMuscles`, `activation_factor` y campos nulos (`force`, `mechanic`, `equipment`) con criterio biomecánico.
- Asignar `fatigue_multiplier` (ej. `0.8` en máquinas de aislamiento, `1.0` estándar, `1.2`–`1.3` en compuestos axiales o de alto daño excéntrico) y `default_weight_increment_kg` diferenciado por ejercicio/equipo.
- Redactar **desde cero en español** `instructions` (*Posición inicial → Ejecución y respiración*) y `common_mistakes` (errores técnicos frecuentes y *cues* de seguridad), basados en literatura de ciencias del ejercicio y con revisión profesional recomendada (kinesiólogo deportivo / licenciado en ciencias del ejercicio) antes de lanzar a producción.

### Estrategia de assets visuales en 2 fases
- **Fase 1 (MVP):** Siluetas simples propias en 2 poses (inicio → fin), en formato SVG o WebP liviano (con fallback por patrón de movimiento durante el desarrollo si algún ejercicio aún no tiene ilustración). Cero fotografías ni ilustraciones de terceros.
- **Fase 2 (Post-MVP / v1.1+):** Reemplazo progresivo por **renders 3D propios** (maniquí neutro riggeado en Blender, pose library reutilizable y render por lotes a WebP de 2–3 frames o loop corto) manteniendo exactamente el mismo contrato `EXERCISE_IMAGES`.

### Especificación del script `scripts/curate-exercises.mjs`
1. **No lee ni convierte fotografías ni textos de `free-exercise-db`.** Lee la fuente curada propia (`exercises.seed.json` y `muscles.seed.json`) con sus `instructions` y `common_mistakes` redactados desde cero en español, `tracking_type`, `default_rest_seconds`, `default_weight_increment_kg` y `fatigue_multiplier`.
2. Valida integridad: ningún músculo inválido, campos obligatorios no vacíos, rangos válidos de `fatigue_multiplier`, `default_weight_increment_kg` y `activation_factor`, sin IDs duplicados, y existencia de los assets propios referenciados.
3. Procesa/optimiza los assets propios desde la carpeta fuente hacia `assets/exercises/<exercise_id>/0.webp` y `1.webp` (ancho máximo **600 px**, WebP calidad `75`, o valida los SVG/WebP propios equivalentes) para mantener el peso total ligero.
4. Genera automáticamente `src/data/exerciseImages.ts`:

```ts
// Archivo autogenerado por scripts/curate-exercises.mjs — NO editar manualmente
import type { ImageSourcePropType } from 'react-native';

export const EXERCISE_IMAGES: Record<string, ImageSourcePropType[]> = {
  'Barbell_Bench_Press_-_Medium_Grip': [
    require('../../assets/exercises/Barbell_Bench_Press_-_Medium_Grip/0.webp'),
    require('../../assets/exercises/Barbell_Bench_Press_-_Medium_Grip/1.webp'),
  ],
};
```

---

## 9. Plan de Acción por Etapas (Roadmap y Criterios de Aceptación)

### Etapa 1 — Curación Biomecánica, Textos Propios, Siluetas MVP y Wireframes
- [x] Definir lista curada inicial: lote base de **56 ejercicios fundamentales** cubriendo los 17 músculos, 4 `tracking_type` y 9 `movement_pattern` (listo para escalar a 150–200 en Lotes 2 y 3).
- [x] Construir `src/data/muscles.seed.json` con los 17 músculos, `svg_slug` y `base_recovery_hours`.
- [x] Realizar curación biomecánica propia: corregir músculos primarios/secundarios y campos nulos, asignar `tracking_type`, `movement_pattern`, `load_input_mode`, `default_rest_seconds`, `default_weight_increment_kg` y `fatigue_multiplier`, y redactar desde cero en español `instructions` y `common_mistakes` (`src/data/catalog/*.json` → `src/data/exercises.seed.json` + `docs/auditoria_catalogo.csv`).
- [x] Crear los 9 pares de siluetas SVG fuente (`art/silhouettes/_fallbacks/<pattern>/0.svg` y `1.svg`) e implementar/ejecutar `scripts/curate-exercises.mjs` para validar el catálogo y generar `src/data/exerciseImages.ts` *(la rasterización `.svg → .webp` con `sharp` se ejecuta al inicializar Node/Expo al inicio de Etapa 2)*.
- [x] Definir wireframes/estructura visual de las 4 pestañas base y la pantalla de entrenamiento activo (`docs/WIREFRAMES_MVP.md`).
- **Criterio de aceptación (DoD):** Catálogo JSON validado sin errores de esquema ni campos críticos nulos (`56/56` ejercicios, `17/17` músculos, `4/4` tracking, `9/9` patrones), 0 assets o textos copiados de terceros, y mapa estático `src/data/exerciseImages.ts` generado.

### Etapa 2 — MVP Offline Funcional
- [x] Inicializar proyecto Expo (SDK 58, TypeScript estricto) + Expo Router + NativeWind v4 dentro de `Proyecto-7/`, y rasterizar los 18 SVGs base a `.webp` con `sharp`.
- [x] Verificar compatibilidad de `react-native-body-highlighter` v3.2.0 con Expo / `react-native-svg` (`BodyMap.tsx` encapsulado y tipado sin errores).
- [x] Configurar `expo-sqlite` + Drizzle ORM (`schema.ts`, migraciones SQL generadas en `src/db/migrations/`, índices explícitos, `seed.ts` versionado y repositorios).
- [x] Implementar CRUD de rutinas (`app/routine/[id].tsx`) y biblioteca de ejercicios (`app/(tabs)/library.tsx` con búsqueda bilingüe normalizada, filtros y creación custom).
- [x] Implementar pantalla de entrenamiento activo (`app/workout/[sessionId].tsx`, `activeWorkoutStore` con persistencia inmediata en SQLite, historial anterior y `expo-haptics`).
- [x] Implementar temporizador de descanso basado en `restEndsAt` + `expo-notifications` + resincronización con `AppState`.
- [x] Escribir tests unitarios base en `__tests__/domain/` para `units.ts`, `oneRepMax.ts`, `restTimer.ts` y `search.ts` (`4 suites / 10 tests` en verde).
- **Criterio de aceptación (DoD):** Base de código MVP compilando sin errores (`tsc --noEmit`), migraciones SQLite generadas, 18 fallbacks WebP optimizados y suite de tests Jest en verde *(prueba en dispositivo físico pendiente para validación de campo)*.

### Etapa 3 — Inteligencia Adaptativa y Visualización
- [x] Implementar `src/domain/fatigue.ts` (ventana 96h, `fatigue_multiplier`, RIR, decaimiento y agregación `MAX` por `svg_slug`) + tests unitarios.
- [x] Integrar mapa muscular interactivo en `Progreso` (modos Carga estimada / Recuperación orientativa y Volumen semanal, frontal/posterior, toque por zona y nota explicativa).
- [x] Implementar `src/domain/checkin.ts` y flujo de Check-in diario en `Inicio / Hoy`.
- [x] Implementar `src/domain/progression.ts` (`double`, `linear`, detección de estancamiento e incrementos diferenciados por ejercicio) + tests unitarios y badges en sesión activa.
- [x] Implementar `src/domain/substitution.ts` + modal de sustitución rápida en gimnasio (incluyendo aviso no médico ante molestia/dolor).
- [x] Integrar gráficos de 1RM y volumen semanal con componentes SVG (`SimpleBarChart`, `SimpleLineChart` sobre `react-native-svg`).
- **Criterio de aceptación (DoD):** Toda la lógica de `src/domain/` cubierta con tests Jest en verde (`10 suites / 31 tests`) y flujo completo adaptable operando 100% offline.

### Etapa 4 — Validación Real, Respaldos y Pulido
- [x] Implementar `src/domain/backup.ts` y UI de exportación/importación JSON con `schema_version` y transacción atómica + tests de ida y vuelta (*round-trip*).
- [x] Validar recuperación automática de sesión interrumpida (`finished_at IS NULL`).
- [ ] Pruebas de uso real en gimnasio durante 1–2 semanas (ergonomía a una mano, contraste, tiempos de carga en dispositivo físico).
- [x] Optimización de consultas SQLite y rendimiento de listas largas (`FlatList` virtualizado y consulta consolidada con `inArray`).
- **Criterio de aceptación (DoD):** Cero pérdida de datos ante cierre forzado de app y respaldo JSON exportado/importado sin discrepancias.

### Etapa 5 — Empaquetado, Branding, Portafolio y Preparación Play Store (y evolución v1.1+)
- [x] Definir branding propio (iconos adaptativos/monocromo, splash screen y paleta gris oscuro + verde esmeralda generados con `scripts/build-brand-assets.mjs`).
- [x] Completar pantallas de **Aviso de uso deportivo (no médico)**, **Política de privacidad** (`app/settings/privacy.tsx`) y **"Licencias de código abierto"** (`app/settings/licenses.tsx`) en Ajustes.
- [x] Crear página HTML pública de **Política de Privacidad** (`docs/privacy-policy.html`, lista para GitHub Pages declarando almacenamiento 100% local sin recolección de datos).
- [x] Documentar respuestas exactas para *Health Apps Declaration* y *Data Safety* en `docs/GUIA_PUBLICACION_PLAY_STORE.md`, además de `README.md` y `LICENSE` (MIT) para portafolio GitHub.
- [x] Configurar perfiles de compilación APK (`preview`) y AAB (`production`) en `eas.json` + verificación de bundle `expo export --platform android`.
- [ ] *(Opcional, solo si se decide publicar en tienda)* Ejecutar compilación EAS en la nube y fase de pruebas cerradas en Google Play Console.
- [ ] **Hito Post-MVP (v1.1+):** Sustitución progresiva de las siluetas MVP por **renders 3D propios** (Blender + maniquí neutro) manteniendo el contrato `EXERCISE_IMAGES`.
- **Criterio de aceptación (DoD):** Proyecto completo listo para uso personal (APK/Web), portafolio público en GitHub y publicación opcional en Play Store.

---

## 10. Prompt Maestro para Retomar y Estado Actual

### Prompt de arranque (copiar al abrir una nueva sesión dentro de `Proyecto-7/`)

```text
Actúa como un arquitecto de software e ingeniero móvil senior especializado en React Native (Expo), TypeScript estricto y diseño de aplicaciones local-first. Lee el archivo `PLAN_PROYECTO_7.md` en la raíz de este workspace y las directrices obligatorias en `docs/` (`GUIA_KINESIOLOGIA_Y_CARGA.md`, `PROTOCOLO_CURACION_CATALOGO.md`, `GUIA_ASSETS_VISUALES.md`):
- Estrategia legal clean-room estricta (cero código o assets de repos AGPL-3.0; prohibido usar fotos JPG o traducciones literales de free-exercise-db — solo referencia factual; solo react-native-body-highlighter [MIT] y lucide-react-native [MIT] como dependencias de UI/mapa).
- Assets visuales propios en 2 fases (siluetas simples en MVP -> renders 3D propios en v1.1+ tras contrato `EXERCISE_IMAGES`).
- Curación biomecánica propia en español (`instructions`, `common_mistakes`, `default_weight_increment_kg`, `fatigue_multiplier`), fatiga presentada como heurística orientativa y aviso de uso deportivo (no médico).
- Stack: Expo + Expo Router + TypeScript + expo-sqlite + Drizzle ORM + Zustand + NativeWind + react-native-gifted-charts + expo-notifications + expo-haptics.
- Persistencia siempre en kg; conversión a lb solo en UI.
- Lógica de dominio pura en `src/domain/` testeable con Jest.
- Idioma de la app y código de interfaz: español.

Tarea actual: [INDICA AQUÍ EL PASO O ETAPA QUE QUIERES EJECUTAR — ej. "Iniciemos la Etapa 1: ayúdame a definir el primer lote de 50-60 ejercicios fundamentales, `muscles.seed.json` y el script `scripts/curate-exercises.mjs`."]
```

### Estado actual y decisiones cerradas
- **Estado actual:** **Proyecto listo (Etapas 1–5 preparadas)** — branding propio, Política de Privacidad HTML + pantalla in-app, `eas.json` listo para APK/AAB, `README.md` + `LICENSE` (MIT) para GitHub, `120` ejercicios validados, `11/11` suites Jest en verde y bundle Android verificado. Solo quedan las pruebas de campo personales en dispositivo físico (y la subida opcional si en algún momento decides publicarlo en tienda).
- **Decisiones cerradas:**
  - Estrategia legal *clean-room* estricta: cero código o assets de repos AGPL-3.0, y exclusión total de fotos JPG e instrucciones literales de `free-exercise-db` (solo referencia factual de inventario/taxonomía).
  - Estrategia visual en 2 fases: siluetas simples propias en MVP (2 poses inicio/fin), evolucionando a renders 3D propios en v1.1+ detrás del mismo contrato `EXERCISE_IMAGES`.
  - Curación biomecánica y kinesiológica propia: corrección manual de músculos y campos nulos, `instructions` y `common_mistakes` redactados desde cero en español, `default_weight_increment_kg` diferenciado por ejercicio y `fatigue_multiplier` calibrable.
  - Rigor y transparencia: modelo de fatiga presentado como estimación orientativa (no médica) y aviso explícito de uso deportivo (no médico) en la app.
  - Stack: Expo + TypeScript + Expo Router + `expo-sqlite` + Drizzle ORM + Zustand + NativeWind.
  - Persistencia siempre en `kg`; conversión a `lb` solo en capa de presentación.
  - Mapeo N:1 explícito de los 17 músculos base hacia los `svg_slug` de `react-native-body-highlighter` (agregación visual `MAX(fatiga)`).
  - Campo `tracking_type` (`weight_reps`, `bodyweight_reps`, `assisted_bodyweight`, `duration`) e índices explícitos en `workout_sets(exercise_id, completed_at)`, `workout_sessions(finished_at)` y `exercise_muscles(muscle_id, role)`.
  - Temporizador de descanso basado en timestamp (`restEndsAt`) + `expo-notifications` + resincronización con `AppState`.
  - Assets propios offline con mapa estático autogenerado de `require(...)`.
