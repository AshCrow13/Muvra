# Guía de Assets Visuales (Siluetas MVP → Renders 3D) — Proyecto 7

> Especificación gráfica, técnica, de accesibilidad e integración para producir assets visuales 100% propios, ligeros y offline, desacoplados detrás de `src/data/exerciseImages.ts`.

---

## 1. Principios de diseño e identidad visual

1. **Propiedad intelectual 100% propia:** Cero fotografías de terceros, cero rostros reales y cero marcas comerciales en vestimenta o equipamiento.
2. **Legibilidad en gimnasio:** El usuario consulta la imagen de reojo entre series en pantallas pequeñas. La silueta debe comunicar la **postura, el agarre y el movimiento** en menos de 2 segundos.
3. **Arquitectura técnica unificada (SVG fuente → WebP en bundle):**
   - React Native `<Image />` (`ImageSourcePropType`) **no renderiza archivos `.svg` de forma nativa** sin transformadores adicionales.
   - Por ello, en **Fase 1** los archivos fuente editables se dibujan como **SVG** en `art/silhouettes/<id>/0.svg` y `1.svg` (fuera del bundle), y `scripts/curate-exercises.mjs` los rasteriza con `sharp` a **`assets/exercises/<id>/0.webp` y `1.webp`**.
   - De este modo, **Fase 1 y Fase 2 entregan exactamente el mismo formato `.webp` a la app**, y migrar a renders 3D no requiere cambiar ni una línea de código React Native.

---

## 2. Paleta Gris Oscuro + Verde Esmeralda (Tema Predeterminado)

La aplicación utiliza de forma nativa una paleta **Gris Oscuro (`zinc`) con acentos Verde Esmeralda (`emerald`)** para garantizar legibilidad en gimnasio y contraste consistente en iOS, Android y Web:

- **Superficies de interfaz:** fondo base `#09090B` (`bg-zinc-950`), tarjetas `#18181B` (`bg-zinc-900`) con borde `#27272A` (`border-zinc-800`), y controles secundarios `#27272A` (`bg-zinc-800`).
- **Acento principal de marca/interfaz:** Verde Esmeralda `#10B981` (`emerald-500`) / `#059669` (`bg-emerald-600`).
- **Fondo del contenedor en `ExerciseVisualCard`:** `#18181B` (`bg-zinc-900 border border-zinc-800`), con bordes redondeados y fondo de la imagen **transparente**.
- **Paleta fija de la ilustración:**
  - Silueta corporal base: `#64748B` con contorno de definición `#334155` (`1.5–2 px`) y marcas articulares sutiles `#94A3B8` (legible sobre gris oscuro).
  - Músculo primario (`1.0`): `#EF4444` (opacidad `85%`) en ilustraciones anatómicas para diferenciar claramente la musculatura activa del acento esmeralda de la UI.
  - Músculo secundario opcional (`0.5`): `#FB923C` (opacidad `40%`).
  - Equipamiento (barra, mancuernas, banco, polea): `#475569` con aristas/destacados `#CBD5E1`.
  - Flechas direccionales de movimiento (opcional, máx. 1–2): `#0EA5E9`.

---

## 3. Fase 1 — Siluetas Simples (MVP v1)

### 2 poses obligatorias por ejercicio
- **`0` (Posición inicial):** Preparación segura / inicio del recorrido (ej. barra arriba en press de banca, de pie en sentadilla, colgado en dominadas).
- **`1` (Posición final / contracción máxima):** Punto de máxima exigencia o final de la fase principal (ej. barra en el pecho, sentadilla paralela, barbilla sobre la barra).

### Ángulos de cámara estandarizados por patrón

| Ángulo recomendado | Patrones y ejercicios |
| :--- | :--- |
| **Perfil lateral (90°)** | Sentadilla, peso muerto, RDL, hip thrust, press de banca, fondos, plancha frontal, extensión de cuádriceps, curl femoral |
| **Vista 3/4 anterior (35–45°)** | Press militar, elevaciones laterales, aperturas, curls de bíceps, prensa, sentadilla búlgara, zancadas, press Pallof |
| **Vista posterior o 3/4 posterior** | Dominadas, jalón al pecho, remos, *face pull*, pájaros posteriores, encogimientos |

### Especificaciones técnicas del archivo y reglas de autoría SVG
- **Fuente SVG (`art/silhouettes/`):** `viewBox="0 0 600 600"`, margen de seguridad del **10%** (`60 px` libres por lado), fondo transparente.
- **Reglas de limpieza SVG:** usar únicamente `<path>`, `<circle>`, `<rect>` y `<line>` (prohibido `<image>` embebido, `<text>` sin convertir a trazos o filtros `<feGaussianBlur>`), organizados en grupos estandarizados: `layer_equipment`, `layer_body`, `layer_muscle_secondary`, `layer_muscle_primary`, `layer_guides`.
- **Salida compilada (`assets/exercises/`):** **WebP** `600 × 600 px`, **< 25 KB por frame** (~2.5–3 MB para el lote base; **< 10 MB** al escalar a 200 ejercicios).
  - *Benchmark real verificado (10 patrones):* `20` archivos `.webp` generados con `sharp` ocupan **~90 KB totales**, muy por debajo del presupuesto máximo.
- **Parámetros recomendados de `sharp` en `scripts/curate-exercises.mjs`:**

```js
sharp(svgPath, { density: 150 })
  .resize(600, 600, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .webp({ quality: 80, alphaQuality: 90, nearLossless: true })
  .toFile(outWebpPath);
```

### Checklist de QA visual (7 puntos)
Antes de aprobar un par `0.webp` / `1.webp`:
1. Contraste legible sobre superficie gris oscuro `#18181B` (`bg-zinc-900`) y neutro en visores externos.
2. Margen del 10% respetado sin recortes en extremidades ni barras/discos.
3. Alineación articular y proporciones anatómicas coherentes.
4. Diferenciación clara del recorrido articular entre pose `0` (inicio) y pose `1` (fin).
5. Color del músculo primario (`#EF4444`) coincidente con `exercises.seed.json`.
6. Peso `< 25 KB` por frame en siluetas MVP (`< 80 KB` en renders 3D).
7. Sin trazos o líneas de equipamiento flotantes sin anclaje visual claro (ej. soportes de rack o cables deben conectar de forma lógica con el suelo o la máquina).

### Comportamiento UX y accesibilidad en `exercise/[id].tsx`
- En la vista de detalle, la tarjeta alterna automáticamente cada **`1.4 s`** entre `0.webp` (*Inicio*) y `1.webp` (*Fin*), mostrando un badge de fase (`1/2 Inicio` / `2/2 Fin`) y control táctil para pausar o cambiar manualmente.
- **Accesibilidad obligatoria:** Consultar `AccessibilityInfo.isReduceMotionEnabled()`. Si el usuario tiene *"Reducir movimiento"* activo en el sistema, desactivar la alternancia automática y mostrar selector manual `Inicio | Fin` (o vista comparativa estática).

### Fallbacks de desarrollo por `movement_pattern`
Durante la Etapa 2, si un ejercicio aún no tiene sus 2 poses individuales, la UI usa un fallback genérico almacenado en `assets/exercises/_fallbacks/<movement_pattern>/0.webp` y `1.webp` para los **10 patrones**:
`push_horizontal`, `push_vertical`, `pull_horizontal`, `pull_vertical`, `hinge`, `squat`, `isolation_upper`, `isolation_lower`, `core`, `cardio`.

---

## 4. Fase 2 — Pipeline de Renders 3D propios en Blender (Post-MVP v1.1+)

Todo el material fuente pesado vive en `art/blender/` (excluido del bundle de Expo y listado en `.easignore` / `.gitignore` para no inflar el `.aab`):

1. **Maniquí único riggeado (`studio_master.blend`):** Un solo modelo humanoide neutro/estilizado con rig estándar (creación propia o licencia CC0/comercial verificada) y materiales separados por músculo:
   - `mat_body_base`, `mat_equipment` y `mat_muscle_<muscle_id>` para los 17 músculos oficiales (reemplazando espacios por `_`, ej. `mat_muscle_lower_back`, `mat_muscle_middle_back`).
2. **Escena maestra fija:**
   - Cámara ortográfica o lente teleobjetivo (`85 mm`) con 3 *presets* bloqueados (lateral, 3/4 anterior, 3/4 posterior).
   - Iluminación neutra de estudio de 3 puntos (Eevee para render rápido) y fondo transparente (`Render Properties > Film > Transparent`).
3. **Equipamiento modular simple:** Props reutilizables de geometría limpia (barra olímpica, discos, mancuernas, banco plano/inclinable, barra de dominadas, torre de polea).
4. **Automatización con *Pose Library* + `art/blender/render_batch.py`:**
   - Se guardan 2–3 *keyframes* por ejercicio (`<exercise_id>_0`, `<exercise_id>_1` y opcional `<exercise_id>_mid`).
   - El script Python lee `src/data/exercises.seed.json`, selecciona el *preset* de cámara según `movement_pattern`, enciende `mat_muscle_*` en rojo para primarios (`1.0`) y naranja suave para secundarios (`0.5`), y exporta PNGs transparentes que `scripts/curate-exercises.mjs` convierte a **WebP `600 × 600 px`** (**40–80 KB** por ejercicio).
5. **Despliegue incremental:** Empezar sustituyendo el **Top 40–50 ejercicios más frecuentes**; el resto conserva su silueta MVP hasta completar el catálogo.

### Mapa de cámaras y materiales en `studio_master.blend`
- **Cámaras por `movement_pattern`:**
  - `cam_side` (90°): `hinge`, `squat` (bilaterales de barra), `push_horizontal`, `isolation_lower` (curl femoral / extensión cuádriceps).
  - `cam_34_front` (35–45°): `push_vertical`, `isolation_upper` (curls / elevaciones), `core`, `squat` (unilaterales / prensa).
  - `cam_34_back` (posterior / 3/4): `pull_vertical`, `pull_horizontal`, `isolation_upper` (pájaros / encogimientos).
- **Tabla de los 17 materiales musculares exactos:**

| `muscle_id` | Material en Blender | `muscle_id` | Material en Blender |
| :--- | :--- | :--- | :--- |
| `abdominals` | `mat_muscle_abdominals` | `lats` | `mat_muscle_lats` |
| `abductors` | `mat_muscle_abductors` | `lower back` | `mat_muscle_lower_back` |
| `adductors` | `mat_muscle_adductors` | `middle back` | `mat_muscle_middle_back` |
| `biceps` | `mat_muscle_biceps` | `neck` | `mat_muscle_neck` |
| `calves` | `mat_muscle_calves` | `quadriceps` | `mat_muscle_quadriceps` |
| `chest` | `mat_muscle_chest` | `shoulders` | `mat_muscle_shoulders` |
| `forearms` | `mat_muscle_forearms` | `traps` | `mat_muscle_traps` |
| `glutes` | `mat_muscle_glutes` | `triceps` | `mat_muscle_triceps` |
| `hamstrings` | `mat_muscle_hamstrings` | — | — |

---

## 5. Contrato técnico de integración y validación

### Estructura de carpetas
```text
Proyecto-7/
├── art/                          # Fuente editable (FUERA del bundle de Expo)
│   ├── silhouettes/<id>/         # 0.svg, 1.svg (Fase 1)
│   └── blender/                  # studio_master.blend + render_batch.py (Fase 2)
└── assets/
    └── exercises/
        ├── _fallbacks/<pattern>/ # 0.webp, 1.webp (10 patrones base)
        └── <exercise_id>/        # 0.webp, 1.webp (artefacto compilado al bundle)
```

### Archivo autogenerado (`src/data/exerciseImages.ts`)
Metro/React Native requiere `require(...)` estáticos. `scripts/curate-exercises.mjs --build-images` genera automáticamente este mapa:

```ts
// Archivo autogenerado por scripts/curate-exercises.mjs — NO editar manualmente
import type { ImageSourcePropType } from 'react-native';

export type MovementPattern =
  | 'push_horizontal'
  | 'push_vertical'
  | 'pull_horizontal'
  | 'pull_vertical'
  | 'hinge'
  | 'squat'
  | 'isolation_upper'
  | 'isolation_lower'
  | 'core'
  | 'cardio';

export const EXERCISE_IMAGES: Record<string, ImageSourcePropType[]> = {
  barbell_bench_press: [
    require('../../assets/exercises/barbell_bench_press/0.webp'),
    require('../../assets/exercises/barbell_bench_press/1.webp'),
  ],
};

export const PATTERN_FALLBACK_IMAGES: Partial<Record<MovementPattern, ImageSourcePropType[]>> = {
  // Generado automáticamente desde assets/exercises/_fallbacks/<pattern>/
};

export function getExerciseImages(
  id: string,
  pattern: MovementPattern
): ImageSourcePropType[] {
  return EXERCISE_IMAGES[id] ?? PATTERN_FALLBACK_IMAGES[pattern] ?? [];
}
```

### Flujo operativo de activación de assets (Etapa 1 → Etapa 2 → Post-MVP)
1. **Etapa 1–2 (completada):** Los 20 SVGs base de los 10 patrones están creados, validados y rasterizados a `assets/exercises/_fallbacks/*.webp` con `require(...)` generados en `src/data/exerciseImages.ts`.
3. **Post-MVP (v1.1+):** Añadir siluetas individuales (`art/silhouettes/<id>/`) o renders 3D (`art/blender/`) y volver a ejecutar `--build-images` sin modificar código de UI.

### Controles automáticos de `scripts/curate-exercises.mjs`
1. Verificar presencia de `0.webp` y `1.webp` por ejercicio (o su fallback de patrón en fase temprana).
2. Validar dimensiones exactas (`<= 600 × 600 px`) al rasterizar/optimizar con `sharp`.
3. Emitir advertencia si un frame individual supera `80 KB` y fallar si el peso total de `assets/exercises/` supera el presupuesto definido (`12 MB` en MVP).
