# Auditoría Documentada de Directrices, Catálogo y Concordancia — Muvra

> **Fecha de auditoría:** 2026-12-15  
> **Alcance:** Revisión completa de las directrices en `docs/` (`GUIA_KINESIOLOGIA_Y_CARGA.md`, `GUIA_PLANES_Y_CARDIO.md`, `PROTOCOLO_CURACION_CATALOGO.md`, `GUIA_ASSETS_VISUALES.md`, `WIREFRAMES_MVP.md`), documento maestro `docs/PLAN_ARQUITECTURA.md`, catálogo de ejercicios (`src/data/exercises.seed.json`, auditado en 114 → ampliado a **120 ejercicios**) y concordancia con el código fuente (`src/domain/`, `app/`).

---

## 1. Resumen ejecutivo

1. **Rigor bibliográfico:** Todas las citas existentes se contrastaron con PubMed/DOI. Se corrigió una revista mal citada (**Helms et al., 2020** fue publicado en *Journal of Human Kinetics*, no en *Sports Med Open*), se completaron 4 PMIDs/DOIs faltantes y se incorporaron **8 nuevas referencias verificadas** (totalizando **25** en la guía kinesiológica y **7** en la guía de planes/cardio) para respaldar doble progresión, límite de 1RM, descargas (*deload*), kettlebells, estiramientos y *Talk Test*.
2. **Auditoría biomecánica del catálogo:** De los 114 ejercicios previos:
   - Se detectó y corrigió una inconsistencia (`wall_sit` tenía `mechanic: "isolation"` con `movement_pattern: "squat"`, corregido a `"compound"`).
   - Se documentaron explícitamente dos convenciones biomecánicas válidas: `dumbbell + total` para ejercicios sostenidos a dos manos con una sola mancuerna (`goblet_squat`, `overhead_dumbbell_triceps_extension`) y `hinge + push` para extensiones de cadera en banco/suelo (`barbell_hip_thrust`, `glute_bridge`, `single_leg_hip_thrust`, `band_glute_bridge`) frente a `hinge + pull` en bisagras de tracción.
   - Se detectaron brechas de cobertura muscular (`abductors`: 1 primario, `lower back`: 1 primario, `adductors`: 2 primarios, `neck`: 1 primario, `kettlebells`: 4 ejercicios) y se añadieron **6 ejercicios *clean-room*** en `src/data/catalog/09-audit-additions.json` (total: **120 ejercicios**).
3. **Concordancia Directrices ↔ Código:** Se corrigieron discrepancias puntuales detectadas en la interfaz y buscador (microcopy `per_side`, indicador `—` de RIR en series `warmup`, etiqueta `Lastre`/`Extra` en `bodyweight_reps`/`bands`, ampliación de sinónimos ES/LATAM en `search.ts`, aviso deportivo en `settings.tsx` y actualización de `WIREFRAMES_MVP.md`, `GUIA_ASSETS_VISUALES.md`, `PROTOCOLO_CURACION_CATALOGO.md` y `docs/PLAN_ARQUITECTURA.md`).

---

## 2. Verificación bibliográfica (PubMed / DOI)

### A. Correcciones y completado de citas existentes

| Referencia | Hallazgo en revisión | Corrección / Dato verificado |
| :--- | :--- | :--- |
| **Helms et al. (2020)** | Citada erróneamente como *Sports Med Open* sin PMID/DOI | Corregida a ***Journal of Human Kinetics***, 74:23–42 \| PMID `33312273` \| PMCID `PMC7706636` \| DOI `10.2478/hukin-2020-0011` |
| **Grgic et al. (2017)** | Sin PMID/DOI en lista | Completado: PMID `28641044` \| DOI `10.1080/17461391.2017.1340524` |
| **Helms et al. (2018)** | Sin PMID/DOI en lista | Completado: PMID `29786623` \| DOI `10.1519/JSC.0000000000002032` |
| **Schoenfeld et al. (2016)** | Sin PMID/DOI en lista | Completado: PMID `26605807` \| DOI `10.1519/JSC.0000000000001272` |
| **Zourdos et al. (2021)** | Sin PMID/DOI en lista | Completado: PMID `30747900` \| DOI `10.1519/JSC.0000000000002995` (*J Strength Cond Res*, 35(2S):S158–S165) |
| **Korak et al. (2015)** | Confirmación de índice | *Int J Exerc Sci*, 8(1):85–96 (revista de acceso abierto sin PMCID estándar; referencia válida y verificada) |

### B. Nuevas fuentes aprobadas incorporadas

| Regla / Sección respaldada | Fuente verificada | Identificadores |
| :--- | :--- | :--- |
| Doble progresión (progresión por reps vs. carga) | **Plotkin et al. (2022)** — *PeerJ*, 10:e14142 | PMID `36199287` \| PMCID `PMC9528903` \| DOI `10.7717/peerj.14142` |
| Precisión de 1RM ($\le 10$ reps y tren superior vs. inferior) | **Reynolds, Gordon & Robergs (2006)** — *J Strength Cond Res*, 20(3):584–592 | PMID `16937972` \| DOI `10.1519/R-15304.1` |
| Criterio de descarga (*Deload* `-30–50%` vol. o `-10%` carga) | **Bell et al. (2023)** — *Sports Med Open*, 9:87 (Consenso Delphi) | PMID `37730925` \| PMCID `PMC10511399` \| DOI `10.1186/s40798-023-00633-0` |
| Entrenamiento con kettlebells | **Meigh et al. (2019)** — *BMC Sports Sci Med Rehabil* (Scoping Review) | PMID `31497302` \| DOI `10.1186/s13102-019-0130-z` |
| Fuerza a ROM completo vs. estiramientos / orden post-sesión | **Afonso et al. (2021)** (*Healthcare*, 9(4):427) y **Behm et al. (2023)** (*Sports Med Open*) | PMID `33917036` / `37962880` \| PMCID `PMC8067745` / `PMC10646039` \| DOI `10.3390/healthcare9040427` / `10.1186/s40798-023-00652-x` |
| Validez del *Talk Test* para dosificación aeróbica sin sensores | **Reed & Pipe (2014)** (*Curr Opin Cardiol*) y **Reed & Pipe (2016)** (*Can J Cardiol*) | PMID `25010379` / `26897182` \| DOI `10.1097/HCO.0000000000000097` / `10.1016/j.cjca.2015.12.024` |

---

## 3. Auditoría biomecánica y cobertura del catálogo (114 → 120 ejercicios)

### Hallazgos corregidos y documentados
1. **`wall_sit` (`07-lower-variations.json`):** tenía `mechanic: "isolation"` con `movement_pattern: "squat"`. Corregido a `"mechanic": "compound"` por involucrar extensión simultánea de rodilla y cadera (`quadriceps` primario + `glutes` secundario).
2. **`single_leg_romanian_deadlift` (`07-lower-variations.json`):** afinado el paso 1 para explicitar la sujeción estándar con mancuerna en la mano contraria (coherente con `load_input_mode: "per_side"`).
3. **Convención `dumbbell + total`:** `goblet_squat` y `overhead_dumbbell_triceps_extension` usan `load_input_mode: "total"` porque se ejecutan sujetando **una sola mancuerna con ambas manos** (se documenta explícitamente en la Sección 5 de `GUIA_KINESIOLOGIA_Y_CARGA.md`).
4. **Convención `hinge + push` vs `hinge + pull`:** dentro del patrón `hinge`, las extensiones de cadera en banco/suelo (`barbell_hip_thrust`, `glute_bridge`, `single_leg_hip_thrust`, `band_glute_bridge`) mantienen `force: "push"` por su vector de empuje, mientras que las bisagras de tracción (`barbell_deadlift`, `romanian_deadlift`, `kettlebell_swing`, `band_good_morning`) usan `force: "pull"` (documentado en `PROTOCOLO_CURACION_CATALOGO.md`).

### Brechas cerradas en `src/data/catalog/09-audit-additions.json` (+6 ejercicios → 120)

| `id` | `name_es` | Equipo | Patrón | Brecha cubierta |
| :--- | :--- | :--- | :--- | :--- |
| `banded_clamshell` | Apertura de cadera con banda (*Clamshell*) | `bands` | `isolation_lower` | `abductors` primario (de 1 → 3 primarios) + `bands` |
| `side_lying_hip_abduction` | Abducción lateral de cadera tumbado | `body only` | `isolation_lower` | `abductors` primario sin equipamiento |
| `copenhagen_adductor_plank` | Plancha Copenhague de aductores | `body only` | `isolation_lower` | `adductors` primario (de 2 → 3 primarios) |
| `superman_hold` | Extensión lumbar isométrica (*Superman*) | `body only` | `core` | `lower back` primario (de 1 → 2 primarios) |
| `kettlebell_one_arm_row` | Remo unilateral con kettlebell | `kettlebells` | `pull_horizontal` | Amplía `kettlebells` (de 4 → 5) en tracción |
| `isometric_neck_lateral_flexion` | Isométrico lateral suave de cuello | `body only` | `isolation_upper` | `neck` primario (de 1 → 2 primarios) con presión manual suave |

---

## 4. Matriz de concordancia Directrices ↔ Código del Proyecto

| Área | Discrepancia detectada | Acción aplicada |
| :--- | :--- | :--- |
| **Sinónimos ES/LATAM** | `src/domain/search.ts` solo cubría 6 grupos (faltaban kettlebell/pesa rusa, bandas/ligas, fondos/dips, comba/soga, estiramientos/elongación, hip thrust, peso muerto) | Ampliado `SYNONYM_GROUPS` en `src/domain/search.ts`, tests en `search.test.ts` y tabla en `PROTOCOLO_CURACION_CATALOGO.md` |
| **Microcopy `per_side`** | `WIREFRAMES_MVP.md` y `GUIA_KINESIOLOGIA_Y_CARGA.md` especifican indicar que `✓` registra ambos lados | Añadido `"• ✓ registra ambos lados"` en `app/workout/[sessionId].tsx` cuando `load_input_mode === 'per_side'` |
| **RIR en `warmup`** | Series `W` mostraban `2` en el botón de RIR aunque `fatigue.ts` las excluye (`0`) | Renderizado `—` neutro en `app/workout/[sessionId].tsx` cuando `set_type === 'warmup'` |
| **Etiqueta `bodyweight_reps`/`bands`** | La cabecera mostraba `kg`/`lb` genérico en lugar de diferenciar lastre/extra opcional | Etiqueta `Lastre (kg/lb)` en `bodyweight_reps` y `Extra (kg/lb)` cuando `equipment === 'bands'` |
| **Aviso deportivo (`settings.tsx`)** | Decía solo *"entrenamiento de fuerza"* omitiendo aeróbico y movilidad | Actualizado a *"entrenamiento de fuerza, aeróbico y movilidad"* |
| **Docs desactualizados** | `GUIA_ASSETS_VISUALES.md` aún mencionaba `9 patrones / 18 SVGs`; `WIREFRAMES_MVP.md` mencionaba 4 pestañas y fondo claro; `docs/PLAN_ARQUITECTURA.md` mencionaba 4 pestañas y omitía `'cardio'` en tabla `exercises` | Todos los documentos sincronizados a **5 pestañas**, **10 patrones / 20 SVGs**, **120 ejercicios** y paleta **Gris Oscuro + Verde Esmeralda** |
