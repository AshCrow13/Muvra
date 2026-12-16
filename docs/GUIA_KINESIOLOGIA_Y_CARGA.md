# Guía Kinesiológica, Biomecánica y de Carga — Muvra

> **Idioma / Language:** **Español** | [English](KINESIOLOGY_AND_LOAD_GUIDE.md)

> Directriz técnica basada en evidencia científica para parametrizar el catálogo de ejercicios, los algoritmos de fatiga/volumen/progresión/descanso, las convenciones de registro y la redacción técnica en **Muvra**.

---

## 1. Propósito y alcance

Esta guía traduce la literatura actual de ciencias del ejercicio y entrenamiento de fuerza/hipertrofia en **reglas numéricas operativas** para `src/data/exercises.seed.json`, `src/data/muscles.seed.json`, `src/domain/` y la interfaz de usuario.

> **Límite de alcance (uso deportivo, no médico):** Los modelos de fatiga, recuperación, 1RM y progresión aquí definidos son **heurísticas orientativas de entrenamiento deportivo**. No constituyen un modelo fisiológico clínico, diagnóstico ni prescripción médica o de rehabilitación.

---

## 2. Síntesis de evidencia científica

### A. Recuperación neuromuscular (24–72 h), proximidad al fallo y daño excéntrico
- **Ventana base de recuperación (24–72 h):** Tras sesiones de resistencia de intensidad moderada a alta, la restauración del rendimiento neuromuscular (contracción voluntaria máxima, pico de torque, activación neural) y los marcadores indirectos de daño muscular (DOMS, creatinkinasa) requieren típicamente entre **24 y 72 horas**. A las 48 h suele persistir un déficit residual tras alto volumen o énfasis excéntrico, alcanzando recuperación cercana a la basal hacia las 72 h en grupos musculares grandes.
- **Efecto de entrenar al fallo:** **Morán-Navarro et al. (2017)** (*Eur J Appl Physiol*, PMID `28965198`) demostraron en press de banca y sentadilla que llevar las series al fallo muscular ($3 \times 10$) frente a detenerse lejos del fallo igualando volumen ($6 \times 5$) provoca una caída aguda mayor y prolonga la recuperación mecánica y bioquímica entre **24 y 48 horas adicionales**.
- **Multiarticular vs. monoarticular (matiz entre daño localizado y rendimiento):**
  - **Soares et al. (2015)** (*J Strength Cond Res*, PMID `26035955`) compararon un ejercicio monoarticular (curl de bíceps) frente a uno multiarticular (remo sentado) a alto volumen ($8 \times 10\text{RM}$) y observaron un curso temporal disociado: el **monoarticular** produjo mayor caída aguda de torque isométrico y mayor DOMS localizado al concentrar la tensión mecánica en menos fibras.
  - **Korak et al. (2015)** (*Int J Exerc Sci*, 8(1):85–96) evaluaron rendimiento funcional (repeticiones completadas) tras fatiga y hallaron una caída significativamente mayor a las 24 h en **multiarticulares (`-1.7` reps)** frente a **monoarticulares (`-0.5` reps)**, persistiendo déficits a las 48 h en compuestos pesados de barra (press de banca, peso muerto), por lo que recomiendan hasta **72 h** para esos levantamientos.
- **Hipertrofia y estrés en longitudes musculares largas:** **Maeo et al. (2021)** (*Med Sci Sports Exerc*, DOI `10.1249/MSS.0000000000002523`, PMCID `PMC7969179`) mostraron que entrenar los isquiotibiales en posición alargada (curl femoral sentado vs. tumbado) produce mayor hipertrofia, mientras que la literatura de daño inducido por ejercicio confirma que acciones excéntricas intensas a longitudes largas generan mayor inhibición neuromuscular temporal; esto justifica incorporar ese factor en `fatigue_multiplier`.

### B. Autorregulación mediante RIR / RPE
- **Escala RPE basada en RIR:** **Zourdos et al. (2016)** (*J Strength Cond Res*, PMID `26049792`) validaron la escala de esfuerzo percibido específica para fuerza (1–10), donde `10 RPE = 0 RIR` (fallo), `9 RPE = 1 RIR` y `8 RPE = 2 RIR`, permitiendo vincular la percepción subjetiva con la proximidad real al fallo.
- **Autorregulación del volumen:** **Helms et al. (2018)** (*J Strength Cond Res*, PMID `29786623`) y **Helms et al. (2020)** (*J Hum Kinet*, PMID `33312273`, PMCID `PMC7706636`) mostraron cómo la autorregulación basada en RIR/RPE permite ajustar carga y volumen ante fluctuaciones diarias de sueño, estrés y fatiga.
- **Precisión según proximidad al fallo:** **Zourdos, Goldsmith, Helms et al. (2021)** (*J Strength Cond Res*) evidenciaron que la precisión para estimar RIR es alta cuando la serie se acerca al fallo ($\le 3$ RIR) y disminuye notablemente cuando se detiene lejos del fallo ($\ge 4$ RIR) o en series muy largas.

### C. Volumen semanal, frecuencia y doble progresión
- **Dosis-respuesta de volumen:** El metaanálisis de **Schoenfeld et al. (2017)** (*J Sports Sci*, PMID `27433992`) estableció una relación dosis-respuesta graduada entre volumen semanal (series duras por grupo muscular/semana) e hipertrofia, con mejores resultados en el rango de **10–20+ series semanales** según nivel de entrenamiento. Un amplio espectro de cargas (~5 a 30 reps) produce hipertrofia comparable cuando las series se aproximan al fallo.
- **Frecuencia semanal:** **Schoenfeld et al. (2019)** (*J Sports Sci*, PMID `30558493`) concluyeron que, igualando volumen semanal, la frecuencia no altera por sí sola la hipertrofia; no obstante, repartir el volumen en **2–3 sesiones semanales por músculo** facilita acumular series de alta calidad con menor fatiga aguda por sesión.
- **Doble progresión:** Se alinea directamente con estos hallazgos y con el ensayo de **Plotkin et al. (2022)** (*PeerJ*, PMID `36199287`, PMCID `PMC9528903`), que demostró adaptaciones comparables progresando repeticiones dentro de un rango objetivo antes de incrementar la carga externa.

### D. Intervalos de descanso entre series
- **Grgic, Schoenfeld et al. (2018)** (*Sports Med*, PMID `28933024`) y **Grgic et al. (2017)** (*Eur J Sport Sci*), junto al ensayo de **Schoenfeld et al. (2016)** (*J Strength Cond Res*), concluyen que descansos más largos (**2 a 3+ minutos**) optimizan tanto las ganancias de fuerza máxima como de hipertrofia en personas entrenadas frente a descansos cortos ($\le 60$ s), al permitir mejor resíntesis de fosfocreatina (PCr) y sostener mayor volumen e intensidad en series posteriores. En ejercicios de aislamiento o sesiones con restricción de tiempo, **60–90 s** representa un compromiso práctico válido.

### E. Sobrecarga progresiva segura
- **ACSM Position Stand (2009)** (*Med Sci Sports Exerc*, PMID `19204579`): recomienda incrementos de carga del **2% al 10%** cuando el practicante logra superar en 1–2 repeticiones el objetivo prescrito en todas las series (extremo inferior **2–5%** para tren superior y músculos pequeños; **5–10%** para tren inferior y grandes compuestos).
- **NSCA ("Regla 2-por-2"):** criterio conservador complementario que sugiere subir la carga cuando se superan por $\ge 2$ repeticiones el objetivo en la última serie durante **2 sesiones consecutivas**.

### F. Estimación de 1RM (Epley vs. Brzycki)
- Las ecuaciones de **Epley** y **Brzycki** ofrecen alta precisión relativa en rangos bajos de repeticiones ($\le 10$ reps; ideal **3–10 reps**), tal como confirmaron **Reynolds, Gordon & Robergs (2006)** (*J Strength Cond Res*, PMID `16937972`). Por encima de 10–12 repeticiones el error predictivo crece de forma marcada al intervenir la resistencia muscular local.
- La precisión predictiva es sistemáticamente mayor en ejercicios de tren superior (p. ej. press de banca) que en grandes compuestos de tren inferior (sentadilla, peso muerto), donde la fatiga técnica y sistémica distorsiona la relación carga-repeticiones.

### G. Tempo de ejecución (excéntrica vs. concéntrica)
- **Schoenfeld et al. (2015)** (*Sports Med*, PMID `25601394`, DOI `10.1007/s40279-015-0304-0`): encontraron resultados hipertróficos comparables en una ventana amplia de duración por repetición (**~0.5 a 8 segundos**), siempre que las series se realicen con esfuerzo equivalente; tempos excesivamente lentos (`> 10 s/rep`) limitan la carga externa y pueden ser inferiores.
- **Wilk et al. (2021)** (*Sports Med*, PMID `34043184`, DOI `10.1007/s40279-021-01465-2`): señalan que la combinación práctica óptima para fuerza e hipertrofia es mantener una **fase excéntrica controlada (~2–3 s)** junto con una **fase concéntrica intencionalmente vigorosa/rápida** bajo control articular.

### H. Rango de movimiento (ROM completo vs. estiramiento)
- **Wolf, Schoenfeld et al. (2023)** (*Int J Strength Cond*, DOI `10.47206/ijsc.v3i1.182`): metaanálisis bayesiano que muestra una ventaja ligera general del rango de movimiento completo (ROM) y destaca la alta eficacia del trabajo en **longitudes musculares largas**. Regla operativa: prescribir siempre **rango completo cómodo y sin compensaciones ni dolor articular**.

### I. Series de aproximación / calentamiento específico (`set_type === 'warmup'`)
- La evidencia sobre calentamiento específico muestra que realizar series progresivas con cargas crecientes antes del primer compuesto pesado activa el sistema neuromuscular (potenciación post-activación), reduce la rigidez articular y mejora el rendimiento de las series efectivas sin inducir fatiga prematura si el volumen se mantiene bajo.

---

## 3. Rúbrica operativa de recuperación, `fatigue_multiplier` y casos borde

La carga por serie en `src/domain/fatigue.ts` sigue la fórmula:

$$\text{setLoad} = \text{BASE\_SET\_FATIGUE} \times \text{exercise.fatigue\_multiplier} \times \text{activation\_factor} \times \text{rirFactor} \times \text{decay}$$

- `BASE_SET_FATIGUE = 18` (valor inicial sugerido).
- `muscles.base_recovery_hours`: `36` h (grupos pequeños/alta tolerancia: `abdominals`, `calves`, `forearms`, `neck`), `48` h (grupos medianos: `chest`, `lats`, `middle back`, `shoulders`, `biceps`, `triceps`, `traps`, `adductors`, `abductors`), `72` h (grupos grandes/axiales: `quadriceps`, `hamstrings`, `glutes`, `lower back`).
- `user_settings.recovery_factor` (`0.7` a `1.4`, default `1.0`) personaliza la ventana de recuperación individual sin alterar la base de datos.

### Tabla de `fatigue_multiplier` (5 niveles calibrables)

| Nivel | `fatigue_multiplier` | Perfil biomecánico y demanda | Ejemplos típicos |
| :---: | :---: | :--- | :--- |
| **1** | `0.80` | Aislamiento en máquina o polea estable, sin carga axial, bajo estrés en estiramiento | Extensión de tríceps en polea, aductores en máquina, curl polea |
| **2** | `0.90` | Aislamiento en peso libre/polea con rango moderado o multiarticular guiado ligero | Elevaciones laterales, *face pull*, press de pecho en máquina |
| **3** | `1.00` | **Referencia estándar:** multiarticulares de tren superior o aislamiento con buen estiramiento | Press de banca, remo con mancuerna, jalón al pecho, curl inclinado |
| **4** | `1.15` | Compuestos pesados de tren inferior guiados o tren superior muy demandante/inestable | Prensa de piernas, dominadas lastradas, fondos en paralelas, remo con barra |
| **5** | `1.25`–`1.30` | Compuestos axiales pesados o ejercicios con muy alto daño excéntrico en longitud larga | Sentadilla con barra (`1.25`), peso muerto convencional (`1.30`), RDL (`1.25`), búlgara (`1.25`) |

### Verificación matemática de referencia (`activation_factor = 1.0`, `recovery_factor = 1.0`)

| Perfil (`fatigue_multiplier`) | Carga por serie (`RIR 0`) | Carga por serie (`RIR 2`) | Series para ~100% (`RIR 0` / `RIR 2`) | Restante 1 serie a las 24 h (48 h / 72 h, `RIR 2`) | Restante 1 serie a las 48 h (48 h / 72 h, `RIR 2`) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `0.80` (Aislamiento estable) | `14.4` | `10.1` | ~7 / ~10 | `5.0` / `6.7` | `0.0` / `3.4` |
| `1.00` (Estándar) | `18.0` | `12.6` | ~6 / ~8 | `6.3` / `8.4` | `0.0` / `4.2` |
| `1.30` (Compuesto axial pesado) | `23.4` | `16.4` | ~4–5 / ~6 | `8.2` / `10.9` | `0.0` / `5.5` |

> **Nota de calibración:** `BASE_SET_FATIGUE`, `fatigue_multiplier` y `base_recovery_hours` son calibrables tras auditoría kinesiológica y pruebas reales (Etapa 4).

### Reglas para casos borde en `src/domain/fatigue.ts`
- `set_type === 'warmup'`: excluido del cálculo (`0`).
- `set_type === 'failure'`: forzar `rirFactor = 1.00` (equivalente a `rir = 0`) incluso si `rir === null`.
- `set_type === 'dropset'`: aplicar `rirFactor = 1.00` por cada fila completada (cada bajada de peso se registra como su propia fila en `workout_sets`).
- `tracking_type === 'duration'`: si `category === 'stretching'` o `'cardio'`, excluir de la fatiga de fuerza (`0`); si `category === 'strength'` (isométricos como planchas), aplicar `rirFactor` (default `0.70` cuando `rir === null`).

### Protocolo operativo de series de aproximación (`warmup`)
Para el **primer ejercicio compuesto pesado** de un grupo muscular en la sesión (estas series se marcan como `W` y quedan excluidas de fatiga y volumen):
1. **Calentamiento general breve:** 5 min de movilidad dinámica o aeróbico suave.
2. **Aproximación 1:** `~40–50%` del peso de trabajo × `8–10` reps (fluido, foco en trayectoria).
3. **Aproximación 2:** `~60–70%` del peso de trabajo × `3–5` reps.
4. **Aproximación 3 (solo cargas altas):** `~80–85%` del peso de trabajo × `1–2` reps (activación neural sin fatigar).
- Para ejercicios posteriores del mismo grupo muscular o aislamientos ligeros: `0–1` serie breve de toma de contacto.

---

## 4. Conteo de Volumen Semanal en `progress.tsx` (Series Efectivas)

Para el modo **Volumen semanal** del mapa corporal (ventana móvil de los últimos 7 días o semana calendario, excluyendo `set_type === 'warmup'` y categorías `stretching`/`cardio`):

- **Regla de conteo fraccional:**
  - `role === 'primary'` (`activation_factor === 1.0`): **`+1.0` serie efectiva**.
  - `role === 'secondary'` con `activation_factor >= 0.5`: **`+0.5` serie efectiva**.
  - Estabilizadores menores (`activation_factor < 0.5`, ej. `0.25`): **`0` series** (evita inflar artificialmente el volumen semanal de antebrazos, core o trapecio).
- **Referencia orientativa en la UI** (basada en Schoenfeld et al., 2017):
  - `< 6` series/semana: volumen bajo / mantenimiento.
  - `6–9` series/semana: volumen base / iniciación.
  - `10–20` series/semana: rango óptimo general para hipertrofia.
  - `> 20` series/semana: volumen alto / avanzado (vigilar recuperación).

---

## 5. Convención de registro para Mancuernas y Ejercicios Unilaterales

Para mantener coherencia entre el peso ingresado, el 1RM estimado, el volumen semanal y `default_weight_increment_kg`, cada ejercicio declara un `load_input_mode`:

| `load_input_mode` | Aplica a | Qué registra el usuario en la UI | Etiqueta UI |
| :--- | :--- | :--- | :--- |
| `total` | Barra, máquina bilateral, polea bilateral, peso corporal | Peso total movido (o lastre total) | `kg` / `lb` |
| `per_dumbbell` | Ejercicios bilaterales con 2 mancuernas (press inclinado, laterales, curl martillo) | Peso de **cada mancuerna**; `inc_kg` es el salto por mancuerna | `kg / manc.` |
| `per_side` | Ejercicios unilaterales (remo a 1 mano, búlgara, zancadas, elevación lateral polea, Pallof, plancha lateral) | Peso y reps/tiempo **por lado**; 1 fila marcada (`✓`) equivale a ambos lados completados (`1` serie efectiva bilateral) | `por lado` |

> Los gráficos de 1RM y progresión comparan cada ejercicio consigo mismo bajo su mismo `load_input_mode`, evitando inconsistencias.
>
> **Subcaso unilateral con dos mancuernas** (`equipment === 'dumbbell'` y `load_input_mode === 'per_side'`, p. ej. `bulgarian_split_squat`, `walking_lunges`): se registra el **peso de cada mancuerna** y las **repeticiones por pierna**, mostrando en la interfaz la etiqueta combinada `"kg / manc. • por lado"`.
>
> **Subcaso mancuerna única a dos manos** (`equipment === 'dumbbell'` y `load_input_mode === 'total'`, p. ej. `goblet_squat`, `overhead_dumbbell_triceps_extension`): se utiliza una sola mancuerna sostenida con ambas manos, por lo que se registra el peso total de esa mancuerna.

---

## 6. Rúbrica de asignación muscular (`activation_factor`) y correcciones típicas

### Criterio para `exercise_muscles.activation_factor`
- **`1.0` (`primary`):** Músculo(s) agonista(s) principal(es) que generan el torque dominante del movimiento.
- **`0.5` (`secondary`):** Sinergista relevante con aporte mecánico claro durante la mayor parte del recorrido.
- **`0.25` (`secondary`):** Sinergista menor o estabilizador significativo (p. ej. antebrazos en tracción pesada o isquiotibiales en sentadilla profunda).
- **Omitir (`0`):** Contribución meramente postural o trivial que ensucia la lectura del mapa corporal (p. ej. `calves` en sentadilla con barra).

### Correcciones biomecánicas típicas frente a bases públicas (ej. `free-exercise-db`)

| Ejercicio | Error frecuente en datos públicos | Asignación curada en Muvra |
| :--- | :--- | :--- |
| `barbell_deadlift` | Marca solo `lower back` como primario y da igual peso secundario a `glutes` y `calves` | **Primarios (`1.0`):** `glutes`, `hamstrings`. **Secundarios:** `quadriceps` (`0.5`), `lower back` (`0.5`), `traps` (`0.25`), `forearms` (`0.25`), `lats` (`0.25`). |
| `barbell_back_squat` | Da el mismo peso secundario a `calves` que a `glutes` | **Primarios (`1.0`):** `quadriceps`, `glutes`. **Secundarios:** `adductors` (`0.5`), `lower back` (`0.5`), `hamstrings` (`0.25`). Omitir `calves`. |
| `barbell_bench_press` | Correcto en general, pero varía según agarre o inclinación | **Primario (`1.0`):** `chest`. **Secundarios:** `triceps` (`0.5`), `shoulders` (`0.5`). |
| `pull_up` | A veces omite `middle back` o antebrazos | **Primario (`1.0`):** `lats`. **Secundarios:** `middle back` (`0.5`), `biceps` (`0.5`), `forearms` (`0.25`). |
| `barbell_hip_thrust` | Ausente o mal categorizado en datasets antiguos | **Primario (`1.0`):** `glutes`. **Secundarios:** `hamstrings` (`0.5`), `quadriceps` (`0.25`). |

### Interpretación visual N:1 en el mapa corporal
- `shoulders` agrupa las tres porciones del deltoides (anterior, lateral y posterior); un press de banca fatiga la porción anterior, no la posterior.
- `upper-back` agrupa `lats` y `middle back` mediante `MAX(fatiga)`.
- `gluteal` agrupa `glutes` y `abductors` mediante `MAX(fatiga)`.
- La UI debe incluir una nota breve explicando estas agrupaciones para evitar malas interpretaciones.

---

## 7. Rúbrica de `default_weight_increment_kg` y `default_rest_seconds`

### Incrementos de carga por defecto (`default_weight_increment_kg`, siempre en `kg`)
Alineados con la guía **ACSM (2–10%)** para evitar saltos desproporcionados en ejercicios de aislamiento:

| Perfil de ejercicio / equipo | `default_weight_increment_kg` | Justificación práctica |
| :--- | :---: | :--- |
| Aislamiento con mancuernas pequeñas / hombros / antebrazos | `1.0` kg | Un salto de `2.5` kg en elevaciones laterales de `6` kg supone >40% de carga |
| Aislamiento en barra Z / polea con microcarga | `1.25` kg | Progresión gradual en curls y extensiones |
| Compuestos/aislamiento medio con mancuernas (`per_dumbbell` / `per_side`) | `2.0` kg | Salto típico por mancuerna en pares comerciales estándar |
| Compuestos de tren superior / máquinas estándar | `2.5` kg | Salto estándar seguro (2–5%) en press banca, militar, remos y jalones |
| Compuestos pesados de tren inferior | `2.5`–`5.0` kg | `2.5` kg por defecto conservador en sentadilla/RDL; `5.0` kg en prensa/peso muerto/hip thrust |
| Peso corporal lastrado / asistido (`bodyweight_reps`, `assisted_bodyweight`) | `1.25`–`2.5` kg (o `0`) | `0` en ejercicios que progresan solo por reps/palanca (`dead_bug`, `ab_wheel_rollout`) |
| Ejercicios por tiempo (`duration`) | `0` kg | Progresan por segundos o regla `none` |

### Equivalencias prácticas de incremento en libras (`user_settings.weight_unit === 'lb'`)
Para evitar sugerencias imprácticas en la interfaz (como `+5.5 lb`), `src/domain/units.ts` y `progression.ts` mapean el incremento por defecto a saltos estándar de gimnasio en `lb` (guardando siempre en SQLite el equivalente exacto en `kg` al registrar):

| `default_weight_increment_kg` | Incremento sugerido en UI (`lb`) |
| :---: | :---: |
| `1.0` kg o `1.25` kg | `2.5` lb |
| `2.0` kg o `2.5` kg | `5` lb |
| `5.0` kg | `10` lb |

### Descansos por defecto (`default_rest_seconds`)
Alineados con **Grgic & Schoenfeld (2017, 2018)**:

| Perfil de ejercicio | `default_rest_seconds` | Notas |
| :--- | :---: | :--- |
| Compuestos axiales / alta demanda neural | `150`–`180` s | Sentadilla, peso muerto, press banca, press militar, dominadas |
| Compuestos moderados / máquinas multiarticulares | `120` s | Prensa, remos, jalones, fondos, hip thrust, zancadas |
| Aislamientos / core / duración | `60`–`90` s | `90` s en aislamientos pesados (curl barra, skull crusher); `60` s en gemelos, antebrazos y core |

---

## 8. Rúbrica de RIR, Progresión, 1RM y Descarga (*Deload*)

- **Selector rápido de RIR:** Botones rápidos `0`, `1`, `2`, `3`, `4+` (valor por defecto `2` si el usuario no lo registra, ubicado dentro de la zona de alta precisión $\le 3$ RIR descrita por Zourdos et al., 2021).
- **Progresión según `tracking_type`:**
  - `weight_reps` y `bodyweight_reps` (lastre): `double` por defecto (subir peso cuando todas las series de trabajo alcanzan `target_reps_max`); `linear` opcional con aviso discreto de descarga (`-10%`) tras 2 sesiones consecutivas sin alcanzar `target_reps_min`.
  - `assisted_bodyweight` (`assisted_pull_up`): **progresión invertida** — progresar significa **reducir** la asistencia (`Math.max(0, weight_kg - weight_increment_kg)`), nunca aumentarla. Al llegar a `0 kg`, sugerir migrar a la variante libre (`pull_up`).
  - `duration` (`front_plank`, `side_plank`, `isometric_neck_flexion_extension`): no sugiere incremento de peso (`inc_kg === 0`); progresa aumentando el tiempo objetivo (`+5` a `+10 s`) o mediante regla `none`.
- **1RM estimado (Epley `1 <= reps <= 12`, máxima precisión en `1–10` reps) según `tracking_type` (`src/domain/oneRepMax.ts`):**
  - `weight_reps`: Epley directo sobre `weight_kg` (si `reps === 1`, `1RM = weight_kg`).
  - `bodyweight_reps`: Epley sobre `bodyweight_kg + added_weight_kg` cuando `bodyweight_kg` esté registrado; si no, omitir 1RM y mostrar tendencia de repeticiones máximas o lastre.
  - `assisted_bodyweight`: Epley sobre `bodyweight_kg - assistance_kg` únicamente si `bodyweight_kg` está registrado y `bodyweight_kg > assistance_kg`; de lo contrario omitir 1RM y mostrar tendencia de **menor asistencia**.
  - `duration`: no aplica 1RM; mostrar tendencia de **duración máxima (s)**.
- **Sugerencia orientativa de descarga (*Deload*):** Si el usuario registra `energy_level <= 2` en $\ge 3$ sesiones consecutivas o acumula estancamiento simultáneo en $\ge 2$ ejercicios principales, mostrar una sugerencia discreta no invasiva de considerar una semana de descarga (`-30%` a `-40%` en series o `-10%` en carga), alineada con el consenso internacional Delphi de **Bell et al. (2023)** (*Sports Med Open*, PMID `37730925`).

### Reglas kinesiológicas de Check-in diario (`src/domain/checkin.ts`)
- **Energía `1` (Muy baja):** `-40%` series por ejercicio (mínimo `1` serie efectiva), `+30 s` descanso ("Mantenimiento / descarga ligera").
- **Energía `2` (Baja):** `-20%` series por ejercicio (mínimo `2` series efectivas), `+15 s` descanso ("Priorizar técnica").
- **Energía `3` (Normal):** `0%` ajuste.
- **Energía `4–5` (Alta / Máxima):** `+1` serie en compuestos principales únicamente si encaja dentro de `available_minutes`.
- **Restricción por tiempo (`available_minutes`):** tiempo estimado por ejercicio `sets × (45 s + rest_seconds)`. Si la suma supera `available_minutes`, reducir primero descansos accesorios hasta un piso mínimo de `60 s` (nunca por debajo para no degradar la calidad de la serie); si aún excede, marcar los últimos ejercicios `isolation` como *"Omitibles hoy por tiempo"* preservando los compuestos principales.

### Reglas biomecánicas de Sustitución rápida (`src/domain/substitution.ts`)
- **Filtro obligatorio:** `is_archived = 0`, distinto al ejercicio actual, excluir ejercicios ya presentes en la sesión activa, compartir al menos `1` músculo con `role === 'primary'`, y respetar `available_equipment` cuando no esté vacío (incluyendo siempre `'body only'`).
- **Puntuación de similitud (orden descendente):** `+3` mismo músculo primario principal, `+2` mismo `movement_pattern`, `+2` mismo `mechanic`, `+1` mismo `force`, `+1` mismo `tracking_type`.

---

## 9. Estándar de redacción técnica propia (`instructions` y `common_mistakes`)

Todo texto se redacta **100% desde cero en español neutro** (sin traducir literalmente textos externos ni usar lenguaje médico):

- **`instructions` (3 a 5 pasos cortos):**
  1. **Ajuste y posición inicial:** altura de asiento/rack, ancho de agarre/pies, postura neutra de columna y escápulas.
  2. **Ejecución, tempo y ROM:** rango de recorrido **completo y cómodo** (sin compensar con la zona lumbar ni forzar dolor articular), con **descenso controlado (~2–3 s) y subida firme sin rebotes**.
  3. **Respiración y control del tronco:** inhalar y estabilizar el abdomen (*bracing*) antes de la fase exigente; exhalar al superar el punto de mayor esfuerzo o al completar la repetición (evitar instruir apneas prolongadas forzadas en principiantes).
  4. **Retorno:** volver de forma controlada a la posición inicial manteniendo la tensión.
- **`common_mistakes` (2 a 3 ítems concretos):**
  - Formato: *"Qué error ocurre → cómo corregirlo"*. Ejemplo: *"Arquear en exceso la zona lumbar al empujar → mantén el abdomen firme y los glúteos apoyados en el banco"*.
  - Sin lenguaje alarmista ni diagnóstico clínico.

### Variación planificada de ejercicios e hipertrofia regional
- **Kassiano et al. (2022)** (*J Strength Cond Res* 36(6):1753–1762, PMID `35438660`) demostraron en una revisión sistemática que variar ejercicios de forma **planificada y biomecánicamente complementaria** (por ejemplo, distintos ángulos de empuje o tracción entre Día A y Día B, o rotación controlada entre mesociclos de 6–12 semanas) favorece la **hipertrofia regional** y la **fuerza dinámica** en comparación con repetir siempre un único ejercicio.
- **Advertencia práctica:** cambiar ejercicios de manera aleatoria en cada sesión perjudica el aprendizaje motor y dificulta medir la sobrecarga progresiva. Por ello, Muvra fija variantes distintas entre días dentro de la misma semana (ej. *Full Body A / B / C* o *Torso A / B*) y conserva esas rutinas estables durante el mesociclo.

### Eficacia de bandas elásticas y kettlebells
- **Lopes et al. (2019)** (*SAGE Open Med*, PMID `30815258`, PMCID `PMC6383082`) concluyeron mediante revisión sistemática y metaanálisis que el entrenamiento con **bandas elásticas** produce ganancias de fuerza comparables al entrenamiento convencional (pesas/máquinas) cuando se equipara el nivel de esfuerzo (`1–3 RIR`).
- **Meigh et al. (2019)** (*BMC Sports Sci Med Rehabil*, PMID `31497302`) documentaron en su revisión de alcance la utilidad práctica de las **kettlebells** para fuerza, potencia de cadera y resistencia muscular.
- **Regla de registro en Muvra:** los ejercicios con `equipment: "bands"` usan `tracking_type: "bodyweight_reps"` con `default_weight_increment_kg: 0` y `load_input_mode: "total"` (o `per_side` en unilaterales) para evitar introducir pesos ficticios en kg; el usuario progresa aumentando repeticiones o pasando a una banda de mayor tensión. Los ejercicios con `kettlebells` usan `weight_reps` con su carga real en kg (`per_side` para trabajo a una mano o `total` para balanceos/sentadillas copa).

### Movilidad y estiramientos post-sesión (`category: 'stretching'`)
- **Afonso et al. (2021)** (*Healthcare*, PMID `33917036`, PMCID `PMC8067745`) demostraron que el entrenamiento de fuerza con rango completo mejora la amplitud de movimiento de forma comparable al estiramiento dedicado, mientras que **Behm et al. (2023)** (*Sports Med Open*, PMID `37962880`, PMCID `PMC10646039`) sintetizan que los estiramientos estáticos prolongados son más adecuados **al finalizar la sesión** (vuelta a la calma) para evitar pérdidas agudas de fuerza si preceden inmediatamente a levantamientos máximos.

---

## 10. Seguridad deportiva y cumplimiento de Google Play (*Health Apps Declaration*)

### Reglas de declaración en Play Console
1. **Categoría:** Declarar exclusivamente **Activity and Fitness** (registro local de rutinas, ejercicios y peso corporal opcional; sin integración con *Health Connect*, sin sensores médicos ni telemetría).
2. **Coherencia documental:** La *Health Apps Declaration*, la sección *Data Safety* (declarando almacenamiento 100% local sin recolección ni compartición con terceros) y la *Privacy Policy* (URL HTML pública, nunca PDF ni documento editable) deben coincidir exactamente.

### Vocabulario permitido vs. prohibido

| Usar (ámbito deportivo / informativo) | Evitar (ámbito clínico / médico) |
| :--- | :--- |
| Carga estimada / Recuperación orientativa | Fatiga fisiológica real / Estado muscular clínico |
| Molestia o incomodidad articular | Lesión, patología, inflamación, dolor clínico |
| Sustituir ejercicio por comodidad | Rehabilitar, tratar, curar, prevenir lesiones |
| Guía técnica orientativa | Prescripción, diagnóstico, evaluación médica |

### Borrador oficial del Aviso de uso deportivo (no médico)

- **Onboarding (aceptación breve):**
  > *"Esta aplicación es una herramienta de registro y guía deportiva orientativa. No sustituye el criterio de un médico, kinesiólogo ni entrenador calificado. Si sientes dolor agudo, mareos o molestia articular, detén el ejercicio y consulta a un profesional de la salud."*
- **Ajustes (texto completo):**
  > *"Aviso de uso deportivo: Muvra ofrece registros locales, estimaciones orientativas de carga muscular (basadas en heurísticas de volumen, RIR y tiempo transcurrido) e instrucciones técnicas generales para entrenamiento de fuerza. Sus cálculos no constituyen asesoramiento médico, diagnóstico ni rehabilitación. Antes de iniciar o modificar un programa de ejercicio físico intenso, considera consultar a un profesional de la salud. Todos tus datos se almacenan exclusivamente en tu dispositivo."*
- **Modal de sustitución por molestia (microcopy 1–2 líneas):**
  > *"Si cambias este ejercicio por molestia o incomodidad, evita entrenar sobre dolor agudo. Si la molestia persiste, consulta a un profesional."*

---

## 11. Referencias bibliográficas verificadas

1. **ACSM (2009).** American College of Sports Medicine position stand. *Progression models in resistance training for healthy adults*. Med Sci Sports Exerc. PMID: `19204579` | DOI: `10.1249/MSS.0b013e3181915670`.
2. **Grgic J, Lazinica B, Mikulic P, Krieger JW, Schoenfeld BJ (2017).** *The effects of short versus long inter-set rest intervals in resistance training on measures of muscle hypertrophy: A systematic review*. Eur J Sport Sci, 17(8):983–993. PMID: `28641044` | DOI: `10.1080/17461391.2017.1340524`.
3. **Grgic J, Schoenfeld BJ, Skrepnik M, Davies TB, Mikulic P (2018).** *Effects of Rest Interval Duration in Resistance Training on Measures of Muscular Strength: A Systematic Review*. Sports Med. PMID: `28933024` | DOI: `10.1007/s40279-017-0788-x`.
4. **Helms ER, Cross MR, Brown SR, Storey A, Cronin J, Zourdos MC (2018).** *Rating of Perceived Exertion as a Method of Volume Autoregulation Within a Periodized Program*. J Strength Cond Res. PMID: `29786623` | DOI: `10.1519/JSC.0000000000002032`.
5. **Helms ER, Kwan K, Sousa CA, Cronin JB, Storey AG, Zourdos MC (2020).** *Methods for Regulating and Monitoring Resistance Training*. J Hum Kinet, 74:23–42. PMID: `33312273` | PMCID: `PMC7706636` | DOI: `10.2478/hukin-2020-0011`.
6. **Korak JA, Green JM, O'Neal EK (2015).** *Resistance Training Recovery: Considerations for Single vs. Multi-joint Movements and Upper vs. Lower Body Muscles*. Int J Exerc Sci, 8(1):85–96.
7. **Maeo S, Huang M, Wu Y, Sakurai H, Kusagawa Y, Sugiyama T, Kanehisa H, Isaka T (2021).** *Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths*. Med Sci Sports Exerc. DOI: `10.1249/MSS.0000000000002523` | PMCID: `PMC7969179`.
8. **Morán-Navarro R, Pérez CE, Mora-Rodriguez R, de la Cruz-Sánchez E, González-Badillo JJ, Sánchez-Medina L, Pallarés JG (2017).** *Time course of recovery following resistance training leading or not to failure*. Eur J Appl Physiol. PMID: `28965198` | DOI: `10.1007/s00421-017-3725-7`.
9. **Schoenfeld BJ, Ogborn DI, Krieger JW (2015).** *Effect of Repetition Duration During Resistance Training on Muscle Hypertrophy: A Systematic Review and Meta-Analysis*. Sports Med. PMID: `25601394` | DOI: `10.1007/s40279-015-0304-0`.
10. **Schoenfeld BJ, Pope ZK, Benik FM, Hester GM, Sellers J, Nooner JL, et al. (2016).** *Longer Interset Rest Periods Enhance Muscle Strength and Hypertrophy in Resistance-Trained Men*. J Strength Cond Res. PMID: `26605807` | DOI: `10.1519/JSC.0000000000001272`.
11. **Schoenfeld BJ, Ogborn D, Krieger JW (2017).** *Dose-response relationship between weekly resistance training volume and increases in muscle mass: A systematic review and meta-analysis*. J Sports Sci, 35(11):1073–1082. PMID: `27433992` | DOI: `10.1080/02640414.2016.1210197`.
12. **Schoenfeld BJ, Grgic J, Krieger J (2019).** *How many times per week should a muscle be trained to maximize muscle hypertrophy? A systematic review and meta-analysis of studies examining the effects of resistance training frequency*. J Sports Sci. PMID: `30558493` | DOI: `10.1080/02640414.2018.1555906`.
13. **Soares S, Ferreira-Junior JB, Pereira MC, Cleto VA, Castanheira RP, Cadore EL, Brown LE, Gentil P, Bemben MG, Bottaro M (2015).** *Dissociated Time Course of Muscle Damage Recovery Between Single- and Multi-Joint Exercises in Highly Resistance-Trained Men*. J Strength Cond Res, 29(9):2594–2599. PMID: `26035955` | DOI: `10.1519/JSC.0000000000000899`.
14. **Wilk M, Zajac A, Tufano JJ (2021).** *The Influence of Movement Tempo During Resistance Training on Muscular Strength and Hypertrophy Responses: A Review*. Sports Med. PMID: `34043184` | DOI: `10.1007/s40279-021-01465-2`.
15. **Wolf M, Androulakis-Korakakis P, Fisher J, Schoenfeld BJ, Steele J (2023).** *Partial Vs Full Range of Motion Resistance Training: A Systematic Review and Meta-Analysis*. Int J Strength Cond, 3(1). DOI: `10.47206/ijsc.v3i1.182`.
16. **Zourdos MC, Klemp A, Dolan C, Quiles JM, Schau KA, Jo E, et al. (2016).** *Novel Resistance Training-Specific Rating of Perceived Exertion Scale Measuring Repetitions in Reserve*. J Strength Cond Res, 30(1):267–275. PMID: `26049792` | DOI: `10.1519/JSC.0000000000001049`.
17. **Zourdos MC, Goldsmith JA, Helms ER, et al. (2021).** *Proximity to failure and total repetitions performed in a set influences accuracy of intraset repetitions in reserve-based rating of perceived exertion*. J Strength Cond Res, 35(2S):S158–S165. PMID: `30747900` | DOI: `10.1519/JSC.0000000000002995`.
18. **Kassiano W, Nunes JP, Costa B, Ribeiro AS, Schoenfeld BJ, Cyrino ES (2022).** *Does Varying Resistance Exercises Promote Superior Muscle Hypertrophy and Strength Gains? A Systematic Review*. J Strength Cond Res, 36(6):1753–1762. PMID: `35438660` | DOI: `10.1519/JSC.0000000000004258`.
19. **Lopes JSS, Machado AF, Micheletti JK, de Almeida AC, Cavina AP, Pastre CM (2019).** *Effects of training with elastic resistance versus conventional resistance on muscular strength: A systematic review and meta-analysis*. SAGE Open Med, 7:2050312119831116. PMID: `30815258` | PMCID: `PMC6383082` | DOI: `10.1177/2050312119831116`.
20. **Plotkin D, Coleman M, Van Every D, Maldonado J, Oberlin D, Israetel M, et al. (2022).** *Progressive overload without progressing load? The effects of load or repetition progression on muscular adaptations*. PeerJ, 10:e14142. PMID: `36199287` | PMCID: `PMC9528903` | DOI: `10.7717/peerj.14142`.
21. **Reynolds JM, Gordon TJ, Robergs RA (2006).** *Prediction of one repetition maximum strength from multiple repetition maximum testing and anthropometry*. J Strength Cond Res, 20(3):584–592. PMID: `16937972` | DOI: `10.1519/R-15304.1`.
22. **Bell L, Strafford BW, Coleman M, Androulakis Korakakis P, Nolan D (2023).** *Integrating Deloading into Strength and Physique Sports Training Programmes: An International Delphi Consensus Approach*. Sports Med Open, 9:87. PMID: `37730925` | PMCID: `PMC10511399` | DOI: `10.1186/s40798-023-00633-0`.
23. **Meigh NJ, Keogh JWL, Schram B, Hing WA (2019).** *Kettlebell training in clinical practice: a scoping review*. BMC Sports Sci Med Rehabil. PMID: `31497302` | DOI: `10.1186/s13102-019-0130-z`.
24. **Afonso J, Ramirez-Campillo R, Moscão J, et al. (2021).** *Strength Training versus Stretching for Improving Range of Motion: A Systematic Review and Meta-Analysis*. Healthcare, 9(4):427. PMID: `33917036` | PMCID: `PMC8067745` | DOI: `10.3390/healthcare9040427`.
25. **Behm DG, Alizadeh S, Daneshjoo A, et al. (2023).** *Acute Effects of Various Stretching Techniques on Range of Motion: A Systematic Review with Meta-Analysis*. Sports Med Open. PMID: `37962880` | PMCID: `PMC10646039` | DOI: `10.1186/s40798-023-00652-x`.
