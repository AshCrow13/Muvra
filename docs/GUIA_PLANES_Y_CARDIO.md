# Guía de Planes Predefinidos, Asistente por Objetivo y Entrenamiento Aeróbico — Muvra

> **Idioma / Language:** **Español** | [English](TRAINING_PLANS_AND_CARDIO_GUIDE.md)

> Directriz científica y operativa para el diseño de planes de entrenamiento predefinidos, el generador de recomendaciones según objetivo y la integración de ejercicio aeróbico (entrenamiento concurrente) en **Muvra**.

---

## 1. Propósito y alcance (uso deportivo, no médico)

Esta guía complementa `GUIA_KINESIOLOGIA_Y_CARGA.md` para ampliar la aplicación más allá del registro aislado de fuerza:
- Incorporar **recomendaciones aeróbicas** basadas en evidencia (salud cardiovascular, composición corporal y recuperación).
- Ofrecer **planes predefinidos** listos para adoptar en el calendario semanal.
- Parametrizar un **asistente de planes propios** que ajuste volumen, rango de repeticiones, descansos, selección de ejercicios y dosis aeróbica según el objetivo del usuario.

> **Límite de alcance:** Todas las recomendaciones aquí descritas son **guías deportivas orientativas**. No sustituyen valoración médica, cardiológica ni kinesiológica.

---

## 2. Base científica verificada

### A. Actividad aeróbica + fuerza (OMS / Bull et al., 2020)
- **Bull et al. (2020)** (*Br J Sports Med*, 54(24):1451–1462, PMID `33239350`, DOI `10.1136/bjsports-2020-102955`) establecen las guías globales para adultos (18–64 años):
  - **Aeróbico:** al menos **150–300 minutos/semana** de intensidad moderada, o **75–150 minutos/semana** de intensidad vigorosa (o combinación equivalente).
  - **Fortalecimiento muscular:** actividades de fuerza de intensidad moderada o mayor que involucren los principales grupos musculares **$\ge 2$ días/semana**.

### B. Compatibilidad del entrenamiento concurrente (Schumann et al., 2022)
- **Schumann et al. (2022)** (*Sports Med*, PMID `34757594`, DOI `10.1007/s40279-021-01587-7`) evaluaron en un metaanálisis actualizado el efecto de combinar aeróbico + fuerza:
  - **Hipertrofia muscular:** **sin interferencia significativa** (SMD `-0.01`).
  - **Fuerza máxima (1RM):** **sin interferencia significativa** en población general (SMD `-0.06`).
  - **Fuerza explosiva / potencia:** **interferencia significativa** cuando ambos estímulos se ejecutan en la misma sesión (SMD `-0.28`, $p = 0.007$).
  - **Estrategia de mitigación:** separar la sesión aeróbica y la de fuerza por **$\ge 3$ horas** o ubicarlas en **días alternos** neutraliza la interferencia. Asimismo, modalidades cíclicas de bajo impacto concéntrico (bicicleta estática, caminata inclinada, elíptica, remo) generan menor daño muscular local que la carrera intensa.

### C. Continuo de carga y repeticiones según objetivo (Schoenfeld et al., 2021)
- **Schoenfeld et al. (2021)** (*Sports*, 9(2):32, PMID `33671664`, DOI `10.3390/sports9020032`):
  - **Fuerza máxima:** cargas altas / rangos bajos (**3–6 reps** en compuestos principales) con descansos largos (**150–180 s**).
  - **Hipertrofia:** rango amplio efectivo (**6–12** en compuestos, **10–15** en aislamientos) cercano al fallo (`1–3 RIR`), descansos **90–150 s**.
  - **Resistencia muscular local / salud general:** **12–20 reps** o combinaciones moderadas (**8–15 reps**) sostenibles con descansos **60–90 s**.

---

## 3. Dosificación aeróbica sin sensores médicos (Escala *Talk Test* / RPE 1–10)

Dado que Muvra es *local-first* y no depende de bandas cardíacas ni permisos de sensores, la dosificación aeróbica se apoya en el **Talk Test** validado científicamente como marcador fiable de intensidad moderada a vigorosa (**Reed & Pipe, 2014**, PMID `25010379`; **Reed & Pipe, 2016**, PMID `26897182`):

| Nivel | Intensidad | *Talk Test* (prueba del habla) | Uso recomendado en Muvra |
| :--- | :---: | :--- | :--- |
| **Zona 2 (Moderada)** | RPE `4–6` | Puedes mantener una conversación en frases completas sin jadear | Base cardiovascular, pérdida de grasa, recuperación activa y salud general (`25–45 min`) |
| **Zona 3–4 (Vigorosa)** | RPE `7–8` | Solo puedes decir frases cortas | Mejora de capacidad aeróbica en menos tiempo (`20–30 min`) |
| **Intervalos moderados (HIIT)** | RPE `8–9` (picos) | Palabras sueltas en el esfuerzo, recuperación cómoda entre picos | 1–2 sesiones/semana (`15–20 min`) en días separados de pierna pesada |

**Regla de orden concurrente:** Si fuerza y cardio coinciden el mismo día, realizar **fuerza primero y aeróbico después** (o separarlos $\ge 3$ h).

---

## 4. Matriz de programación por objetivo (`src/domain/planBuilder.ts`)

| Objetivo (`goal`) | Rango reps (Compuestos / Aislamiento) | Series/ej. | Descanso | Meta aeróbica semanal sugerida (si activa) |
| :--- | :---: | :---: | :---: | :--- |
| **`hypertrophy`** (Hipertrofia) | `6–10` / `10–15` | `3–4` | `120 s` / `90 s` | `60–90 min/sem` Zona 2 (bajo impacto, días sin pierna pesada) |
| **`strength`** (Fuerza) | `4–6` / `8–12` | `3–4` | `150–180 s` / `90 s` | `60 min/sem` Zona 2 (bicicleta/caminata para salud sin interferencia) |
| **`fat_loss`** (Pérdida de grasa / Recomposición) | `6–10` / `10–12` | `3` | `90–120 s` / `60 s` | `150–180 min/sem` Zona 2 (preservar músculo con fuerza + gasto aeróbico) |
| **`general_health`** (Salud y resistencia) | `8–12` / `12–15` | `2–3` | `90 s` / `60 s` | `150 min/sem` moderado (guía OMS completa) |

### Selección automática de *split* por días disponibles (`daysPerWeek`)
- **2–3 días:** *Full Body* (A / B / C) — cubre los 6 patrones principales en cada sesión.
- **4 días:** *Torso / Pierna* (Torso A, Pierna A, Torso B, Pierna B).
- **5 días (sin cardio o con cardio):** *Torso / Pierna + Cardio/Core* o *Full Body 3 días + 2 días Aeróbico dedicado*.

### Regla de no-repetición y rotación biomecánica (`planBuilder.ts`)
- Para maximizar la variedad y la hipertrofia regional sin perder estructura (**Kassiano et al., 2022**), el asistente registra los ejercicios ya asignados (`usedIds`) a lo largo de las sesiones del plan y selecciona **variantes biomecánicamente distintas dentro de cada patrón** entre Día A, Día B y Día C (por ejemplo: *Sentadilla trasera* en Día A vs *Prensa* o *Sentadilla frontal* en Día B; *Press plano* en Torso A vs *Press inclinado con mancuernas* en Torso B).
- **Fallback seguro:** si el equipamiento filtrado tiene pocos ejercicios disponibles (p. ej. `bodyweight`), permite reutilizar un ejercicio base entre días sin duplicarlo nunca dentro de la misma sesión.
- **Presets de equipamiento soportados (4):** `full_gym` (gimnasio completo), `dumbbells_home` (mancuernas y peso corporal), `bands_kettlebells` (bandas elásticas, kettlebells y peso corporal) y `bodyweight` (solo peso corporal).
- **Movilidad y vuelta a la calma (`category: 'stretching'`):** los estiramientos estáticos/movilidad se registran por tiempo (`tracking_type: 'duration'`, `default_weight_increment_kg: 0`) como complemento opcional al final de la sesión (**Afonso et al., 2021**; **Behm et al., 2023**) sin sumar series efectivas de hipertrofia ni penalizar la recuperación muscular.

---

## 5. Catálogo de 6 Planes Predefinidos (`src/domain/predefinedPlans.ts`)

1. **Full Body 3 días — Base Fuerza y Salud** (`Lun, Mié, Vie`): ideal para principiantes/intermedios; cubre todos los patrones en 3 sesiones de ~50–60 min + caminata inclinada opcional al final.
2. **Torso / Pierna 4 días — Hipertrofia Equilibrada** (`Lun, Mar, Jue, Vie`): volumen óptimo de hipertrofia dividido en 2 días de torso y 2 de pierna.
3. **Empuje / Tirón / Pierna 3 días (PPL)** (`Lun, Mié, Vie`): división clásica de foco por patrón de movimiento.
4. **Híbrido Fuerza + Aeróbico 5 días (Concurrente)** (`Lun, Mar, Mié, Jue, Sáb`): 3 días de *Full Body* (`Lun, Mié, Sáb`) alternados con 2 días dedicados de cardio (`Mar` bicicleta Zona 2, `Jue` remo/caminata inclinada + core) para cumplir las guías OMS minimizando interferencia.
5. **Casa — Mancuernas y Peso Corporal 3 días** (`Lun, Mié, Vie`): diseñado para entrenar en casa con un par de mancuernas y peso corporal.
6. **Casa — Bandas y Kettlebells 3 días** (`Lun, Mié, Vie`): diseñado para entrenar en casa o exteriores con bandas elásticas, kettlebell(s) y peso corporal (**Lopes et al., 2019**; **Kassiano et al., 2022**), combinando variantes distintas cada día más caminata rápida / comba.

---

## 6. Referencias bibliográficas verificadas

1. **Bull FC, Al-Ansari SS, Biddle S, Borodulin K, Buman MP, Cardon G, et al. (2020).** *World Health Organization 2020 guidelines on physical activity and sedentary behaviour*. Br J Sports Med, 54(24):1451–1462. PMID: `33239350` | DOI: `10.1136/bjsports-2020-102955`.
2. **Kassiano W, Nunes JP, Costa B, Ribeiro AS, Schoenfeld BJ, Cyrino ES (2022).** *Does Varying Resistance Exercises Promote Superior Muscle Hypertrophy and Strength Gains? A Systematic Review*. J Strength Cond Res, 36(6):1753–1762. PMID: `35438660` | DOI: `10.1519/JSC.0000000000004258`.
3. **Lopes JSS, Machado AF, Micheletti JK, de Almeida AC, Cavina AP, Pastre CM (2019).** *Effects of training with elastic resistance versus conventional resistance on muscular strength: A systematic review and meta-analysis*. SAGE Open Med, 7:2050312119831116. PMID: `30815258` | PMCID: `PMC6383082` | DOI: `10.1177/2050312119831116`.
4. **Reed JL, Pipe AL (2014).** *The talk test: a useful tool for prescribing and monitoring exercise intensity*. Curr Opin Cardiol. PMID: `25010379` | DOI: `10.1097/HCO.0000000000000097`.
5. **Reed JL, Pipe AL (2016).** *Practical Approaches to Prescribing Physical Activity and Monitoring Exercise Intensity*. Can J Cardiol. PMID: `26897182` | DOI: `10.1016/j.cjca.2015.12.024`.
6. **Schoenfeld BJ, Grgic J, Van Every DW, Plotkin DL (2021).** *Loading Recommendations for Muscle Strength, Hypertrophy, and Local Endurance: A Re-Examination of the Repetition Continuum*. Sports, 9(2):32. PMID: `33671664` | PMCID: `PMC7927075` | DOI: `10.3390/sports9020032`.
7. **Schumann M, Feuerbacher JF, Sünkeler M, Freitag N, Rønnestad BR, Doma K, Lundberg TR (2022).** *Compatibility of Concurrent Aerobic and Strength Training for Skeletal Muscle Size and Function: An Updated Systematic Review and Meta-Analysis*. Sports Med. PMID: `34757594` | DOI: `10.1007/s40279-021-01587-7`.
