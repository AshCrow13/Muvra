# Protocolo de Curación del Catálogo — Proyecto 7

> Procedimiento operativo para construir `src/data/muscles.seed.json` y `src/data/exercises.seed.json` en la Etapa 1, validar el esquema con `scripts/curate-exercises.mjs` y preparar la auditoría kinesiológica antes de escalar a 150–200 ejercicios.

---

## 1. Reglas *clean-room* y convención de identificadores

1. **Uso exclusivo de inventario factual:** `yuhonas/free-exercise-db` puede consultarse únicamente para contrastar inventario de ejercicios y la taxonomía base de 17 músculos. **Prohibido** copiar sus fotografías JPG o traducir literalmente sus `instructions`.
2. **IDs canónicos propios:** Usar identificadores estables en `snake_case` inglés (ej. `barbell_bench_press`, `bulgarian_split_squat`, `barbell_hip_thrust`). Este `id` es simultáneamente:
   - la clave primaria (`exercises.id`) en SQLite,
   - el nombre de la carpeta de assets (`assets/exercises/<id>/`),
   - y la clave en `src/data/exerciseImages.ts`.
3. **Respeto a datos custom:** Al actualizar el catálogo en futuras versiones (`CURRENT_CATALOG_VERSION`), el seeder solo hace *upsert* sobre filas con `is_custom = 0` y nunca sobrescribe ejercicios creados por el usuario (`is_custom = 1`).

---

## 2. Contrato JSON estricto y validaciones (`scripts/curate-exercises.mjs`)

### Formato de `src/data/muscles.seed.json`
Debe contener exactamente los 17 músculos oficiales mapeados a `react-native-body-highlighter`:

```json
[
  {
    "id": "chest",
    "name_es": "Pecho / Pectorales",
    "svg_slug": "chest",
    "base_recovery_hours": 48
  }
]
```

Claves válidas obligatorias (17): `abdominals`, `abductors`, `adductors`, `biceps`, `calves`, `chest`, `forearms`, `glutes`, `hamstrings`, `lats`, `lower back`, `middle back`, `neck`, `quadriceps`, `shoulders`, `traps`, `triceps`.

### Ejemplos canónicos de `src/data/exercises.seed.json`

> **Arquitectura fuente modular:** Para mantener la edición limpia y escalable, los ejercicios fuente viven divididos por bloques en `src/data/catalog/*.json` (`01-upper-push.json` .. `09-audit-additions.json`) y se ensamblan automáticamente en `src/data/exercises.seed.json` mediante `node scripts/curate-exercises.mjs --build-catalog`.

#### 1) Ejercicio estándar (`total` + `weight_reps`)
```json
{
  "id": "barbell_bench_press",
  "name": "Barbell Bench Press",
  "name_es": "Press de banca plano con barra",
  "force": "push",
  "level": "beginner",
  "mechanic": "compound",
  "equipment": "barbell",
  "category": "strength",
  "tracking_type": "weight_reps",
  "movement_pattern": "push_horizontal",
  "load_input_mode": "total",
  "default_rest_seconds": 150,
  "default_weight_increment_kg": 2.5,
  "fatigue_multiplier": 1.0,
  "instructions": [
    "Acuéstate en el banco plano con los ojos bajo la barra, pies firmes en el suelo y escápulas retraídas.",
    "Toma la barra con un agarre algo más ancho que los hombros y llévala sobre el pecho con los codos bloqueados.",
    "Inhala, estabiliza el abdomen y baja la barra de forma controlada (~2–3 s) hasta rozar la zona media del pecho.",
    "Empuja la barra hacia arriba con firmeza exhalando al superar el punto de mayor esfuerzo, sin despegar los glúteos del banco."
  ],
  "common_mistakes": [
    "Abrir los codos a 90° respecto al torso → mantenlos en un ángulo cómodo de ~45–60° para proteger el hombro.",
    "Rebotar la barra contra el pecho → controla el descenso y haz un toque limpio."
  ],
  "images": ["barbell_bench_press/0.webp", "barbell_bench_press/1.webp"],
  "muscles": [
    { "muscle_id": "chest", "role": "primary", "activation_factor": 1.0 },
    { "muscle_id": "triceps", "role": "secondary", "activation_factor": 0.5 },
    { "muscle_id": "shoulders", "role": "secondary", "activation_factor": 0.5 }
  ]
}
```

#### 2) Ejercicio unilateral (`per_side` + `weight_reps`)
```json
{
  "id": "bulgarian_split_squat",
  "name": "Bulgarian Split Squat",
  "name_es": "Sentadilla búlgara con mancuernas",
  "force": "push",
  "level": "intermediate",
  "mechanic": "compound",
  "equipment": "dumbbell",
  "category": "strength",
  "tracking_type": "weight_reps",
  "movement_pattern": "squat",
  "load_input_mode": "per_side",
  "default_rest_seconds": 120,
  "default_weight_increment_kg": 2.0,
  "fatigue_multiplier": 1.25,
  "instructions": [
    "Colócate de espaldas a un banco, apoya el empeine trasero sobre él y adelanta el pie delantero a una distancia cómoda.",
    "Sostén las mancuernas a los lados con el torso ligeramente inclinado hacia adelante y el abdomen firme.",
    "Inhala y desciende de forma controlada (~2–3 s) flexionando la rodilla delantera hasta lograr un rango cómodo y profundo.",
    "Empuja el suelo con toda la planta del pie delantero exhalando al subir, sin perder la alineación de la rodilla."
  ],
  "common_mistakes": [
    "Colapsar la rodilla delantera hacia adentro → empújala suavemente alineada con la punta del pie.",
    "Apoyar demasiado peso en la pierna trasera → úsala solo para equilibrio; la fuerza nace de la pierna delantera."
  ],
  "images": ["bulgarian_split_squat/0.webp", "bulgarian_split_squat/1.webp"],
  "muscles": [
    { "muscle_id": "quadriceps", "role": "primary", "activation_factor": 1.0 },
    { "muscle_id": "glutes", "role": "primary", "activation_factor": 1.0 },
    { "muscle_id": "adductors", "role": "secondary", "activation_factor": 0.5 },
    { "muscle_id": "abductors", "role": "secondary", "activation_factor": 0.25 },
    { "muscle_id": "hamstrings", "role": "secondary", "activation_factor": 0.25 }
  ]
}
```

#### 3) Ejercicio por tiempo (`total` + `duration`)
```json
{
  "id": "front_plank",
  "name": "Front Plank",
  "name_es": "Plancha abdominal frontal",
  "force": "static",
  "level": "beginner",
  "mechanic": "isolation",
  "equipment": "body only",
  "category": "strength",
  "tracking_type": "duration",
  "movement_pattern": "core",
  "load_input_mode": "total",
  "default_rest_seconds": 60,
  "default_weight_increment_kg": 0,
  "fatigue_multiplier": 0.8,
  "instructions": [
    "Apoya los antebrazos en el suelo con los codos bajo los hombros y extiende las piernas apoyando las puntas de los pies.",
    "Alinea cabeza, tronco y pelvis contrayendo abdomen y glúteos para evitar que la cadera caiga.",
    "Mantén la posición el tiempo objetivo respirando de forma continua y controlada sin bloquear la respiración."
  ],
  "common_mistakes": [
    "Hundir la zona lumbar → activa glúteos y abdomen llevando el ombligo ligeramente hacia adentro.",
    "Elevar demasiado la cadera → busca una línea recta desde los hombros hasta los tobillos."
  ],
  "images": ["front_plank/0.webp", "front_plank/1.webp"],
  "muscles": [
    { "muscle_id": "abdominals", "role": "primary", "activation_factor": 1.0 },
    { "muscle_id": "shoulders", "role": "secondary", "activation_factor": 0.25 }
  ]
}
```

### Regla determinista para `force` (consistencia en sustituciones)
Para que el algoritmo de `src/domain/substitution.ts` puntúe de forma coherente:
- **`push`:** empujes horizontales y verticales, extensiones de rodilla/codo/cadera en banco o suelo (`barbell_hip_thrust`, `glute_bridge`, `single_leg_hip_thrust`, `band_glute_bridge`), aperturas de pecho, elevación de talones y abducción de cadera.
- **`pull`:** tracciones horizontales y verticales, flexiones de codo/rodilla/muñeca/tronco, bisagras de cadera con tracción (`barbell_deadlift`, `romanian_deadlift`, `sumo_deadlift`, `kettlebell_swing`, `band_good_morning`), encogimientos, aducción de cadera, elevaciones laterales de hombro y pájaros.
- **`static`:** ejercicios isométricos o de antirrotación (`front_plank`, `side_plank`, `pallof_press`, `isometric_neck_flexion_extension`).

### Reglas automáticas de validación en `scripts/curate-exercises.mjs`
El script debe abortar con código de error si falla cualquiera de estas comprobaciones:
1. **IDs únicos** con patrón `^[a-z0-9_]+$`.
2. **Textos propios obligatorios:** `name` y `name_es` no vacíos; `instructions` con al menos **3 pasos** no vacíos; `common_mistakes` con al menos **2 ítems** no vacíos.
3. **Enumeraciones válidas:**
   - `force`: `'push' | 'pull' | 'static'` (no `null` en catálogo curado).
   - `level`: `'beginner' | 'intermediate' | 'expert'`.
   - `mechanic`: `'compound' | 'isolation'`.
   - `equipment`: `'barbell' | 'dumbbell' | 'body only' | 'cable' | 'machine' | 'kettlebells' | 'bands' | 'e-z curl bar' | 'exercise ball' | 'medicine ball' | 'foam roll' | 'other'`.
   - `category`: `'strength' | 'powerlifting' | 'olympic weightlifting' | 'plyometrics' | 'strongman' | 'stretching' | 'cardio'`.
   - `tracking_type`: `'weight_reps' | 'bodyweight_reps' | 'assisted_bodyweight' | 'duration'`.
   - `movement_pattern`: `'push_horizontal' | 'push_vertical' | 'pull_horizontal' | 'pull_vertical' | 'hinge' | 'squat' | 'isolation_upper' | 'isolation_lower' | 'core' | 'cardio'`.
   - `load_input_mode`: `'total' | 'per_dumbbell' | 'per_side'`.
4. **Músculos válidos:** todos los `muscle_id` existen en `muscles.seed.json`; sin músculos repetidos dentro del mismo ejercicio; al menos **1 músculo con `role === 'primary'` y `activation_factor === 1.0`**; secundarios con `activation_factor` entre `0.25` y `0.75`.
5. **Rangos numéricos válidos (según `tracking_type`):**
   - `fatigue_multiplier` en `[0.6, 1.5]`.
   - `default_rest_seconds` en `[30, 300]`.
   - `default_weight_increment_kg`:
     - Si `tracking_type` es `'weight_reps'` o `'assisted_bodyweight'`: exigir `> 0`.
     - Si `tracking_type === 'bodyweight_reps'`: permitir `>= 0` (`0` si progresa por reps/palanca; `> 0` si admite lastre).
     - Si `tracking_type === 'duration'`: exigir `=== 0`.
6. **Cobertura global del catálogo:** cada uno de los **17 `muscle_id`** aparece al menos 1 vez como primario o secundario relevante, los 4 `tracking_type` y los **10 `movement_pattern`** están representados (62 en Lote 1, 114 en Lote 2 y **120 ejercicios** tras el cierre de auditoría en `09-audit-additions.json`).
7. **Assets propios existentes:** cada ruta en `images` existe físicamente en `assets/exercises/` (o en modo `--validate` con siluetas pendientes, cuenta con su fallback en `_fallbacks/<movement_pattern>/`).
8. **Filtro automático de vocabulario clínico prohibido:** `name_es`, `instructions` y `common_mistakes` no pueden contener términos clínicos/médicos prohibidos (`rehabilit`, `curar`, `patolog`, `diagnóstic`, `prescrip`, `lesión`, `tratamiento`).
9. **Validación estructural de los 18 SVGs base:** todos los archivos en `art/silhouettes/_fallbacks/<pattern>/0.svg` y `1.svg` deben incluir `viewBox="0 0 600 600"`, las 5 capas `<g id="...">` estándar y carecer de `<image>`, `<text>` o `<feGaussianBlur>`.

---

## 3. Lote base priorizado: 56 ejercicios fundamentales

Este lote inicial cubre los **6 patrones de movimiento**, los **17 músculos** oficiales y los **4 `tracking_type`** para validar el MVP antes de escalar a 150–200 ejercicios.  
*(Abreviaturas: `beg` = `beginner`, `int` = `intermediate`; `manc.` = `per_dumbbell`, `c/lado` = `per_side`).*

### A. Empuje horizontal (Pecho) — 6 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `barbell_bench_press` | Press de banca plano con barra | `barbell` | `compound` | `push` | `beg` | `weight_reps` | `push_horizontal` | `total` | `chest` | `triceps` (0.5), `shoulders` (0.5) | 1.00 | 2.5 | 150 |
| `incline_dumbbell_press` | Press inclinado con mancuernas | `dumbbell` | `compound` | `push` | `beg` | `weight_reps` | `push_horizontal` | `manc.` | `chest` | `shoulders` (0.5), `triceps` (0.5) | 1.00 | 2.0 | 120 |
| `machine_chest_press` | Press de pecho en máquina | `machine` | `compound` | `push` | `beg` | `weight_reps` | `push_horizontal` | `total` | `chest` | `triceps` (0.5), `shoulders` (0.5) | 0.90 | 2.5 | 120 |
| `dumbbell_fly` | Aperturas planas con mancuernas | `dumbbell` | `isolation` | `push` | `int` | `weight_reps` | `isolation_upper` | `manc.` | `chest` | `shoulders` (0.25) | 0.90 | 1.0 | 90 |
| `cable_crossover` | Cruces en polea alta | `cable` | `isolation` | `push` | `beg` | `weight_reps` | `isolation_upper` | `total` | `chest` | `shoulders` (0.25) | 0.85 | 2.5 | 90 |
| `push_up` | Flexiones de brazos | `body only` | `compound` | `push` | `beg` | `bodyweight_reps` | `push_horizontal` | `total` | `chest` | `triceps` (0.5), `shoulders` (0.5), `abdominals` (0.25) | 0.90 | 2.5 | 90 |

### B. Empuje vertical y hombros — 6 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `barbell_overhead_press` | Press militar de pie con barra | `barbell` | `compound` | `push` | `int` | `weight_reps` | `push_vertical` | `total` | `shoulders` | `triceps` (0.5), `traps` (0.25), `abdominals` (0.25) | 1.15 | 2.5 | 150 |
| `seated_dumbbell_shoulder_press` | Press de hombros sentado con mancuernas | `dumbbell` | `compound` | `push` | `beg` | `weight_reps` | `push_vertical` | `manc.` | `shoulders` | `triceps` (0.5), `traps` (0.25) | 1.00 | 2.0 | 120 |
| `dumbbell_lateral_raise` | Elevaciones laterales con mancuernas | `dumbbell` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `manc.` | `shoulders` | `traps` (0.25) | 0.85 | 1.0 | 60 |
| `cable_lateral_raise` | Elevación lateral en polea baja | `cable` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `c/lado` | `shoulders` | `traps` (0.25) | 0.80 | 1.25 | 60 |
| `face_pull` | Tirón a la cara en polea (*Face pull*) | `cable` | `compound` | `pull` | `beg` | `weight_reps` | `pull_horizontal` | `total` | `shoulders` | `middle back` (0.5), `traps` (0.5) | 0.85 | 2.5 | 90 |
| `reverse_pec_deck` | Pájaros en máquina (*Reverse pec deck*) | `machine` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `total` | `shoulders` | `middle back` (0.5), `traps` (0.25) | 0.80 | 2.5 | 60 |

### C. Tracción vertical y horizontal (Espalda) — 8 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `pull_up` | Dominadas pronas | `body only` | `compound` | `pull` | `int` | `bodyweight_reps` | `pull_vertical` | `total` | `lats` | `middle back` (0.5), `biceps` (0.5), `forearms` (0.25) | 1.15 | 2.5 | 150 |
| `assisted_pull_up` | Dominadas asistidas en máquina | `machine` | `compound` | `pull` | `beg` | `assisted_bodyweight` | `pull_vertical` | `total` | `lats` | `middle back` (0.5), `biceps` (0.5), `forearms` (0.25) | 1.00 | 2.5 | 120 |
| `lat_pulldown` | Jalón al pecho en polea | `cable` | `compound` | `pull` | `beg` | `weight_reps` | `pull_vertical` | `total` | `lats` | `middle back` (0.5), `biceps` (0.5), `forearms` (0.25) | 1.00 | 2.5 | 120 |
| `barbell_bent_over_row` | Remo inclinado con barra | `barbell` | `compound` | `pull` | `int` | `weight_reps` | `pull_horizontal` | `total` | `middle back`, `lats` | `biceps` (0.5), `lower back` (0.5), `forearms` (0.25) | 1.15 | 2.5 | 120 |
| `chest_supported_row` | Remo con apoyo en pecho en máquina | `machine` | `compound` | `pull` | `beg` | `weight_reps` | `pull_horizontal` | `total` | `middle back`, `lats` | `biceps` (0.5), `shoulders` (0.25) | 0.95 | 2.5 | 120 |
| `seated_cable_row` | Remo sentado en polea baja | `cable` | `compound` | `pull` | `beg` | `weight_reps` | `pull_horizontal` | `total` | `middle back`, `lats` | `biceps` (0.5), `forearms` (0.25) | 1.00 | 2.5 | 120 |
| `one_arm_dumbbell_row` | Remo unilateral con mancuerna | `dumbbell` | `compound` | `pull` | `beg` | `weight_reps` | `pull_horizontal` | `c/lado` | `lats`, `middle back` | `biceps` (0.5), `forearms` (0.25) | 1.00 | 2.0 | 90 |
| `straight_arm_pulldown` | Pullover en polea alta con brazos rectos | `cable` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `total` | `lats` | `triceps` (0.25), `abdominals` (0.25) | 0.85 | 2.5 | 90 |

### D. Dominante de rodilla (Cuádriceps) — 6 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `barbell_back_squat` | Sentadilla trasera con barra | `barbell` | `compound` | `push` | `int` | `weight_reps` | `squat` | `total` | `quadriceps`, `glutes` | `adductors` (0.5), `lower back` (0.5), `hamstrings` (0.25) | 1.25 | 2.5 | 180 |
| `goblet_squat` | Sentadilla copa con mancuerna (*Goblet*) | `dumbbell` | `compound` | `push` | `beg` | `weight_reps` | `squat` | `total` | `quadriceps`, `glutes` | `adductors` (0.5), `abdominals` (0.25) | 1.00 | 2.0 | 120 |
| `leg_press` | Prensa de piernas inclinada | `machine` | `compound` | `push` | `beg` | `weight_reps` | `squat` | `total` | `quadriceps` | `glutes` (0.5), `adductors` (0.5), `hamstrings` (0.25) | 1.15 | 5.0 | 150 |
| `bulgarian_split_squat` | Sentadilla búlgara con mancuernas | `dumbbell` | `compound` | `push` | `int` | `weight_reps` | `squat` | `c/lado` | `quadriceps`, `glutes` | `adductors` (0.5), `abductors` (0.25), `hamstrings` (0.25) | 1.25 | 2.0 | 120 |
| `walking_lunges` | Zancadas caminando con mancuernas | `dumbbell` | `compound` | `push` | `beg` | `weight_reps` | `squat` | `c/lado` | `quadriceps`, `glutes` | `hamstrings` (0.25), `abductors` (0.25) | 1.15 | 2.0 | 120 |
| `leg_extension` | Extensión de cuádriceps en máquina | `machine` | `isolation` | `push` | `beg` | `weight_reps` | `isolation_lower` | `total` | `quadriceps` | — | 0.85 | 2.5 | 90 |

### E. Bisagra de cadera y cadena posterior — 7 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `barbell_deadlift` | Peso muerto convencional con barra | `barbell` | `compound` | `pull` | `int` | `weight_reps` | `hinge` | `total` | `glutes`, `hamstrings` | `quadriceps` (0.5), `lower back` (0.5), `traps` (0.25), `forearms` (0.25), `lats` (0.25) | 1.30 | 5.0 | 180 |
| `romanian_deadlift` | Peso muerto rumano con barra | `barbell` | `compound` | `pull` | `int` | `weight_reps` | `hinge` | `total` | `hamstrings`, `glutes` | `lower back` (0.5), `forearms` (0.25) | 1.25 | 2.5 | 150 |
| `barbell_hip_thrust` | Empuje de cadera con barra (*Hip thrust*) | `barbell` | `compound` | `push` | `beg` | `weight_reps` | `hinge` | `total` | `glutes` | `hamstrings` (0.5), `quadriceps` (0.25) | 1.15 | 5.0 | 120 |
| `lying_leg_curl` | Curl femoral tumbado en máquina | `machine` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_lower` | `total` | `hamstrings` | `calves` (0.25) | 0.85 | 2.5 | 90 |
| `seated_leg_curl` | Curl femoral sentado en máquina | `machine` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_lower` | `total` | `hamstrings` | — | 0.90 | 2.5 | 90 |
| `back_extension` | Extensión lumbar en banco a 45° | `body only` | `compound` | `pull` | `beg` | `bodyweight_reps` | `hinge` | `total` | `lower back`, `glutes` | `hamstrings` (0.5) | 0.95 | 2.5 | 90 |
| `glute_bridge` | Puente de glúteos en suelo | `body only` | `compound` | `push` | `beg` | `bodyweight_reps` | `hinge` | `total` | `glutes` | `hamstrings` (0.5), `abdominals` (0.25) | 0.85 | 2.5 | 60 |

### F. Aductores, abductores y gemelos — 5 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `hip_adduction_machine` | Aductores de cadera en máquina | `machine` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_lower` | `total` | `adductors` | — | 0.80 | 2.5 | 60 |
| `hip_abduction_machine` | Abductores de cadera en máquina | `machine` | `isolation` | `push` | `beg` | `weight_reps` | `isolation_lower` | `total` | `abductors` | `glutes` (0.5) | 0.80 | 2.5 | 60 |
| `standing_calf_raise` | Elevación de talones de pie en máquina | `machine` | `isolation` | `push` | `beg` | `weight_reps` | `isolation_lower` | `total` | `calves` | — | 0.85 | 2.5 | 60 |
| `seated_calf_raise` | Elevación de talones sentado en máquina | `machine` | `isolation` | `push` | `beg` | `weight_reps` | `isolation_lower` | `total` | `calves` | — | 0.80 | 2.5 | 60 |
| `single_leg_calf_raise` | Elevación de talón unilateral con peso corporal | `body only` | `isolation` | `push` | `beg` | `bodyweight_reps` | `isolation_lower` | `c/lado` | `calves` | — | 0.80 | 1.25 | 60 |

### G. Brazos, trapecio y cuello — 11 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `barbell_bicep_curl` | Curl de bíceps con barra | `barbell` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `total` | `biceps` | `forearms` (0.5) | 0.90 | 1.25 | 90 |
| `incline_dumbbell_curl` | Curl de bíceps en banco inclinado | `dumbbell` | `isolation` | `pull` | `int` | `weight_reps` | `isolation_upper` | `manc.` | `biceps` | `forearms` (0.25) | 1.00 | 1.0 | 90 |
| `hammer_curl` | Curl martillo con mancuernas | `dumbbell` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `manc.` | `biceps`, `forearms` | — | 0.85 | 1.0 | 90 |
| `cable_bicep_curl` | Curl de bíceps en polea baja | `cable` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `total` | `biceps` | `forearms` (0.25) | 0.80 | 1.25 | 60 |
| `triceps_rope_pushdown` | Extensión de tríceps en polea con cuerda | `cable` | `isolation` | `push` | `beg` | `weight_reps` | `isolation_upper` | `total` | `triceps` | — | 0.80 | 1.25 | 60 |
| `overhead_cable_triceps_extension` | Extensión de tríceps sobre la cabeza en polea | `cable` | `isolation` | `push` | `int` | `weight_reps` | `isolation_upper` | `total` | `triceps` | — | 0.95 | 1.25 | 90 |
| `ez_bar_skull_crusher` | Press francés con barra Z | `e-z curl bar` | `isolation` | `push` | `int` | `weight_reps` | `isolation_upper` | `total` | `triceps` | `forearms` (0.25) | 0.95 | 1.25 | 90 |
| `parallel_bar_dip` | Fondos en paralelas | `body only` | `compound` | `push` | `int` | `bodyweight_reps` | `push_horizontal` | `total` | `triceps`, `chest` | `shoulders` (0.5) | 1.15 | 2.5 | 120 |
| `dumbbell_shrug` | Encogimientos de hombros con mancuernas | `dumbbell` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `manc.` | `traps` | `forearms` (0.25) | 0.85 | 2.0 | 60 |
| `wrist_curl` | Curl de muñeca con mancuerna en banco | `dumbbell` | `isolation` | `pull` | `beg` | `weight_reps` | `isolation_upper` | `manc.` | `forearms` | — | 0.80 | 1.0 | 60 |
| `isometric_neck_flexion_extension` | Isométrico suave de cuello (flexión/extensión)* | `body only` | `isolation` | `static` | `beg` | `duration` | `isolation_upper` | `total` | `neck` | — | 0.75 | 0 | 60 |

*\*Nota de seguridad (`isometric_neck_flexion_extension`):* Redactar explícitamente presión manual suave submáxima, columna cervical neutra y evitar movimientos bruscos o carga externa pesada.

### H. Core y estabilidad (`bodyweight_reps` / `duration`) — 7 ejercicios

| `id` | `name_es` | `equipment` | `mechanic` | `force` | `level` | `tracking_type` | `patrón` | `modo` | Primarios (`1.0`) | Secundarios (`0.5`/`0.25`) | `fat_mult` | `inc_kg` | `rest_s` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| `front_plank` | Plancha abdominal frontal | `body only` | `isolation` | `static` | `beg` | `duration` | `core` | `total` | `abdominals` | `shoulders` (0.25) | 0.80 | 0 | 60 |
| `side_plank` | Plancha lateral | `body only` | `isolation` | `static` | `beg` | `duration` | `core` | `c/lado` | `abdominals` | `abductors` (0.25) | 0.80 | 0 | 60 |
| `dead_bug` | Bicho muerto (*Dead bug*) | `body only` | `isolation` | `pull` | `beg` | `bodyweight_reps` | `core` | `total` | `abdominals` | — | 0.75 | 0 | 60 |
| `hanging_leg_raise` | Elevación de piernas colgado | `body only` | `compound` | `pull` | `int` | `bodyweight_reps` | `core` | `total` | `abdominals` | `forearms` (0.25) | 0.95 | 1.25 | 90 |
| `cable_crunch` | Encogimiento abdominal en polea alta | `cable` | `isolation` | `pull` | `beg` | `weight_reps` | `core` | `total` | `abdominals` | — | 0.85 | 2.5 | 60 |
| `pallof_press` | Press Pallof antirrotación en polea | `cable` | `isolation` | `static` | `beg` | `weight_reps` | `core` | `c/lado` | `abdominals` | `shoulders` (0.25) | 0.80 | 1.25 | 60 |
| `ab_wheel_rollout` | Rueda abdominal (*Ab wheel*) | `other` | `compound` | `pull` | `int` | `bodyweight_reps` | `core` | `total` | `abdominals` | `lats` (0.25), `shoulders` (0.25) | 1.00 | 0 | 90 |

> **Nota sobre `free-exercise-db`:** Ejercicios clave de este lote como `bulgarian_split_squat`, `chest_supported_row`, `ab_wheel_rollout` o `dead_bug` no figuran o están incompletos en `free-exercise-db`, y otros como `barbell_deadlift`, `barbell_back_squat` o `parallel_bar_dip` requieren corregir sus músculos primarios/equipamiento. Por ello el catálogo se cura con reglas propias.
>
> **Resumen real verificado del Lote 1 compilado:** `56` ejercicios (`43 weight_reps`, `9 bodyweight_reps`, `1 assisted_bodyweight`, `3 duration`; modos de carga: `41 total`, `8 per_dumbbell`, `7 per_side`) y `docs/auditoria_catalogo.csv` generado con `57` líneas (cabecera + 56 filas) en UTF-8 con BOM.

### Reglas para ejercicios personalizados (`is_custom = 1`)
Los ejercicios creados directamente desde la app (`createCustomExercise` en `src/db/repositories/exerciseRepository.ts`) deben respetar:
1. **Campos mínimos obligatorios:** `name_es`, `primary_muscle_id`, `equipment` y `tracking_type`.
2. **Valores seguros automáticos:** `default_weight_increment_kg = 0` si `tracking_type === 'duration'` (o `2.5` kg por defecto en otros casos), `fatigue_multiplier = 1.0`, y `movement_pattern` derivado del músculo primario para heredar el fallback visual correspondiente.
3. **Preservación:** `seed.ts` solo actualiza registros con `is_custom = 0` al subir `CURRENT_CATALOG_VERSION`, garantizando que los ejercicios personalizados nunca se sobrescriban ni pierdan su historial.

---

## 4. Normalización de búsqueda bilingüe y regionalismos en español

Para que el buscador de `library.tsx` funcione sin fricción en cualquier país hispanohablante:
- **Normalización:** aplicar `normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()` al consultar tanto `name_es` como `name`.
- **Sinónimos clave a contemplar en `name_es` o mapa de alias en el buscador:**

| Término en catálogo | Sinónimos frecuentes (ES / LATAM) |
| :--- | :--- |
| Gemelos / Talones | Pantorrillas, sóleo |
| Press francés | Rompecráneos, *skull crusher* |
| Jalón al pecho | Polea al pecho, *lat pulldown* |
| Zancadas | Estocadas, *lunges* |
| Dominadas | Barra fija, *pull-ups* |
| Plancha | *Plank*, puente abdominal |
| Kettlebell | Pesa rusa, pesas rusas |
| Banda elástica | Liga, ligas, goma, gomas |
| Fondos | *Dips*, paralelas |
| Comba | Cuerda, soga, *jump rope* |
| Estiramiento | Movilidad, elongación |
| Empuje de cadera | *Hip thrust*, puente de glúteo |
| Peso muerto | *Deadlift*, RDL |

---

## 5. Checklist de QA biomecánico por ejercicio (10 puntos)

Antes de aprobar un ejercicio en `exercises.seed.json`:
1. ID único en `snake_case`, sin duplicados ni tildes.
2. `name` (inglés) y `name_es` (español) permiten búsqueda bilingüe natural.
3. `force`, `mechanic`, `equipment`, `level`, `category`, `movement_pattern` y `load_input_mode` completos (sin `null` injustificado).
4. `tracking_type` coherente con el registro real en gimnasio.
5. Músculo(s) `primary` = `1.0` biomecánicamente exactos; sin sinergistas inflados ni omitidos.
6. `fatigue_multiplier` asignado según la rúbrica de 5 niveles de `GUIA_KINESIOLOGIA_Y_CARGA.md`.
7. `default_weight_increment_kg` y `default_rest_seconds` coherentes con equipo y perfil (`0` si es `duration`).
8. `instructions` redactadas desde cero en español (3–5 pasos: posición inicial, ejecución con tempo/ROM, respiración/bracing, retorno).
9. `common_mistakes` redactados desde cero en español (2–3 errores concretos con corrección práctica).
10. Cero lenguaje clínico/médico y cero texto copiado de terceros.

---

## 6. Especificación CLI de `scripts/curate-exercises.mjs` y CSV de auditoría

El script soporta cuatro modos explícitos (y ejecución completa por defecto):
- `node scripts/curate-exercises.mjs --build-catalog` → Ensambla `src/data/exercises.seed.json` leyendo en orden `src/data/catalog/*.json`.
- `node scripts/curate-exercises.mjs --validate` → Valida esquemas JSON, cobertura de los 17 músculos, 4 `tracking_type` y `${ENUMS.movement_pattern.size}` (10) `movement_pattern`, rangos numéricos, filtro clínico prohibido y los 20 SVGs base.
- `node scripts/curate-exercises.mjs --build-images` → Rasteriza SVG fuente desde `art/silhouettes/` u optimiza renders hacia `assets/exercises/` (`WebP 600×600` con `sharp`) y regenera `src/data/exerciseImages.ts`.
- `node scripts/curate-exercises.mjs --export-audit-csv` → Exporta `docs/auditoria_catalogo.csv` con BOM UTF-8 (compatible con Excel/Google Sheets) y estas columnas exactas:
  `id, name_es, category, equipment, mechanic, force, level, tracking_type, load_input_mode, primary_muscles, secondary_muscles, fatigue_multiplier, inc_kg, rest_s, instructions, common_mistakes, revision_estado, comentarios_kinesiologo`.
- *(Sin flags)* → Ejecuta `--build-catalog`, `--validate`, `--export-audit-csv` y genera `src/data/exerciseImages.ts` de forma segura (enlazando solo los `.webp` ya existentes).

---

## 7. Protocolo de auditoría externa con kinesiólogo deportivo (1–2 horas)

Para maximizar el rigor sin disparar costos ni tiempos, la revisión profesional se realiza **sobre el CSV ya generado**:
1. Ejecutar `--export-audit-csv` para entregar la tabla completa al profesional.
2. Solicitar al kinesiólogo deportivo o licenciado en ciencias del ejercicio validar específicamente estas **5 preguntas**:
   - ¿Hay algún músculo primario o secundario biomecánicamente incorrecto o faltante?
   - ¿El orden relativo de `fatigue_multiplier` (`0.80` vs `1.00` vs `1.30`) es razonable entre ejercicios?
   - ¿Alguna instrucción de respiración o postura representa un riesgo evitable para principiantes?
   - ¿Falta algún error técnico crítico en `common_mistakes` de los levantamientos compuestos principales?
   - ¿El borrador de *Aviso de uso deportivo (no médico)* resulta claro y prudente?
3. Registrar la fecha y versión auditada en el historial del catálogo (`CURRENT_CATALOG_VERSION`).

---

## 8. Escalado a 150–200 ejercicios

1. **Lote 1 (62 ejercicios — completado):** 56 ejercicios de fuerza/core + 6 aeróbicos en `01-`..`05-`.
2. **Lote 2 (+52 ejercicios → 114 totales):** `06-upper-variations.json` (18 variantes tren superior), `07-lower-variations.json` (14 variantes tren inferior) y `08-bands-mobility-cardio.json` (20 ejercicios: 10 `bands`, 3 core adicional, 4 `stretching` y 3 `cardio` adicional), manteniendo los 10 `movement_pattern`.
3. **Cierre de auditoría (`09-audit-additions.json`, +6 ejercicios → 120 totales, `CURRENT_CATALOG_VERSION = 4`):** refuerza `abductors`, `adductors`, `lower back`, `neck` y `kettlebells` (`banded_clamshell`, `side_lying_hip_abduction`, `copenhagen_adductor_plank`, `superman_hold`, `kettlebell_one_arm_row`, `isometric_neck_lateral_flexion`).
4. **Lote 3 (+40–80 ejercicios, futuro):** Variantes avanzadas de gimnasio (agarres neutros/supinos, máquinas unilaterales, variaciones de ángulo).
5. Cada lote incrementa `CURRENT_CATALOG_VERSION` para que `seed.ts` actualice las instalaciones existentes de forma idempotente sin tocar rutinas ni registros de usuario.
