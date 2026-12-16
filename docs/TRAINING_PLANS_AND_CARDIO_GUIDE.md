# Predefined Plans, Goal Builder & Aerobic Training Guide — Muvra

> **Idioma / Language:** [Español](GUIA_PLANES_Y_CARDIO.md) | **English**

> Scientific and operational guideline for designing predefined training plans, the goal-based recommendation builder, and concurrent aerobic exercise integration in **Muvra**.

---

## 1. Purpose and Scope (Sports Use, Non-Medical)

This guide complements `KINESIOLOGY_AND_LOAD_GUIDE.md` to expand **Muvra** beyond isolated strength logging:
- Incorporate **evidence-based aerobic recommendations** (cardiovascular health, body composition, and active recovery).
- Provide **predefined plans** ready to import into the weekly calendar.
- Parameterize a **guided plan builder** that adapts volume, rep ranges, rest intervals, exercise selection, and aerobic dosing to the user's goal.

> **Scope Limit:** All recommendations described here are **informational sports guidelines**. They do not replace medical, cardiological, or physiotherapy evaluation.

---

## 2. Verified Scientific Foundation

### A. Aerobic + Muscle-Strengthening Activity (WHO / Bull et al., 2020)
- **Bull et al. (2020)** (*Br J Sports Med*, 54(24):1451–1462, PMID `33239350`, DOI `10.1136/bjsports-2020-102955`) establish global adult guidelines (18–64 years):
  - **Aerobic:** at least **150–300 minutes/week** of moderate-intensity activity, or **75–150 minutes/week** of vigorous-intensity activity (or an equivalent combination).
  - **Muscle strengthening:** moderate-or-greater intensity activities involving all major muscle groups **$\ge 2$ days/week**.

### B. Concurrent Training Compatibility (Schumann et al., 2022)
- **Schumann et al. (2022)** (*Sports Med*, PMID `34757594`, DOI `10.1007/s40279-021-01587-7`) evaluated combining aerobic + strength training in an updated meta-analysis:
  - **Muscle hypertrophy:** **no significant interference** (SMD `-0.01`).
  - **Maximal strength (1RM):** **no significant interference** in general populations (SMD `-0.06`).
  - **Explosive strength / power:** **significant interference** when both stimuli are performed in the same session (SMD `-0.28`, $p = 0.007$).
  - **Mitigation strategy:** separating aerobic and strength sessions by **$\ge 3$ hours** or scheduling them on **alternating days** neutralizes interference. Low-impact concentric-dominant modalities (stationary bike, incline walk, elliptical, rowing) also produce less local muscle damage than high-impact running.

### C. Loading & Repetition Continuum by Goal (Schoenfeld et al., 2021)
- **Schoenfeld et al. (2021)** (*Sports*, 9(2):32, PMID `33671664`, DOI `10.3390/sports9020032`):
  - **Maximal strength:** heavy loads / low rep ranges (**3–6 reps** on main compounds) with long rest (**150–180 s**).
  - **Hypertrophy:** broad effective range (**6–12** on compounds, **10–15** on isolations) close to failure (`1–3 RIR`), **90–150 s** rest.
  - **Local muscular endurance / general health:** **12–20 reps** or sustainable moderate combinations (**8–15 reps**) with **60–90 s** rest.

---

## 3. Aerobic Dosing Without Medical Sensors (*Talk Test* / RPE 1–10)

Because Muvra is *local-first* and does not rely on heart-rate straps or sensor permissions, aerobic dosing uses the scientifically validated **Talk Test** as a reliable marker of moderate-to-vigorous intensity (**Reed & Pipe, 2014**, PMID `25010379`; **Reed & Pipe, 2016**, PMID `26897182`):

| Level | Intensity | *Talk Test* | Recommended Use in Muvra |
| :--- | :---: | :--- | :--- |
| **Zone 2 (Moderate)** | RPE `4–6` | Can hold a full-sentence conversation without gasping | Cardiovascular base, fat loss, active recovery & general health (`25–45 min`) |
| **Zone 3–4 (Vigorous)** | RPE `7–8` | Can only speak in short phrases | Time-efficient aerobic capacity improvement (`20–30 min`) |
| **Moderate Intervals (HIIT)** | RPE `8–9` (peaks) | Single words during effort, comfortable recovery between bouts | 1–2 sessions/week (`15–20 min`) on days separated from heavy legs |

**Concurrent ordering rule:** If strength and cardio fall on the same day, perform **strength first and aerobic work afterward** (or separate them by $\ge 3$ hours).

---

## 4. Goal Programming Matrix (`src/domain/planBuilder.ts`)

| Goal (`goal`) | Rep Range (Compounds / Isolation) | Sets/ex. | Rest | Suggested Weekly Aerobic Target (if enabled) |
| :--- | :---: | :---: | :---: | :--- |
| **`hypertrophy`** (Hypertrophy) | `6–10` / `10–15` | `3–4` | `120 s` / `90 s` | `60–90 min/wk` Zone 2 (low-impact, off heavy leg days) |
| **`strength`** (Strength) | `4–6` / `8–12` | `3–4` | `150–180 s` / `90 s` | `60 min/wk` Zone 2 (cycling/walking for health without interference) |
| **`fat_loss`** (Recomp / Fat Loss) | `6–10` / `10–12` | `3` | `90–120 s` / `60 s` | `150–180 min/wk` Zone 2 (preserve lean mass via strength + aerobic expenditure) |
| **`general_health`** (General Health) | `8–12` / `12–15` | `2–3` | `90 s` / `60 s` | `150 min/wk` moderate (full WHO guideline) |

### Automatic Split Selection by Days per Week (`daysPerWeek`)
- **2–3 days:** *Full Body* (A / B / C) — covers all 6 primary movement patterns each session.
- **4 days:** *Upper / Lower* (Upper A, Lower A, Upper B, Lower B).
- **5 days (strength-only or hybrid):** *Upper / Lower + Full Body Complement* or *3x Full Body + 2x Dedicated Aerobic*.

### Non-Repetition & Biomechanical Rotation Rule (`planBuilder.ts`)
- To maximize variety and regional hypertrophy without losing structure (**Kassiano et al., 2022**), the builder tracks already-assigned exercises (`usedIds`) across plan days and selects **biomechanically distinct variations within each pattern** across Day A, Day B, and Day C (e.g., *Barbell Back Squat* on Day A vs. *Leg Press* or *Front Squat* on Day B).
- **Safe fallback:** When filtered equipment has a small pool (e.g., `bodyweight`), base exercises may be reused across days without ever duplicating within the same session.
- **4 supported equipment presets:** `full_gym`, `dumbbells_home`, `bands_kettlebells`, and `bodyweight`.
- **Mobility & cooldown (`category: 'stretching'`):** logged by duration (`tracking_type: 'duration'`, `default_weight_increment_kg: 0`) as an optional end-of-session addition (**Afonso et al., 2021**; **Behm et al., 2023**) without inflating hypertrophy set counts or muscle fatigue.

---

## 5. Catalog of 6 Predefined Plans (`src/domain/predefinedPlans.ts`)

1. **Full Body 3 Days — Strength & Health Foundation** (`Mon, Wed, Fri`): ideal for beginners/intermediates; covers all movement patterns in ~50–60 min + optional incline walk at the end.
2. **Upper / Lower 4 Days — Balanced Hypertrophy** (`Mon, Tue, Thu, Fri`): optimal hypertrophy volume split into 2 upper and 2 lower sessions.
3. **Push / Pull / Legs 3 Days (PPL)** (`Mon, Wed, Fri`): classic movement-pattern split.
4. **Hybrid Strength + Cardio 5 Days (Concurrent)** (`Mon, Tue, Wed, Thu, Sat`): 3 *Full Body* days (`Mon, Wed, Sat`) alternating with 2 dedicated cardio days (`Tue` Zone 2 bike, `Thu` rowing/incline walk + core) to meet WHO guidelines while minimizing interference.
5. **Home — Dumbbells & Bodyweight 3 Days** (`Mon, Wed, Fri`): designed for home training with dumbbells and bodyweight.
6. **Home — Resistance Bands & Kettlebells 3 Days** (`Mon, Wed, Fri`): designed for home or outdoor training with bands, kettlebells, and bodyweight (**Lopes et al., 2019**; **Kassiano et al., 2022**).

---

## 6. Verified References

1. **Bull FC, Al-Ansari SS, Biddle S, Borodulin K, Buman MP, Cardon G, et al. (2020).** *World Health Organization 2020 guidelines on physical activity and sedentary behaviour*. Br J Sports Med, 54(24):1451–1462. PMID: `33239350` | DOI: `10.1136/bjsports-2020-102955`.
2. **Kassiano W, Nunes JP, Costa B, Ribeiro AS, Schoenfeld BJ, Cyrino ES (2022).** *Does Varying Resistance Exercises Promote Superior Muscle Hypertrophy and Strength Gains? A Systematic Review*. J Strength Cond Res, 36(6):1753–1762. PMID: `35438660` | DOI: `10.1519/JSC.0000000000004258`.
3. **Lopes JSS, Machado AF, Micheletti JK, de Almeida AC, Cavina AP, Pastre CM (2019).** *Effects of training with elastic resistance versus conventional resistance on muscular strength: A systematic review and meta-analysis*. SAGE Open Med, 7:2050312119831116. PMID: `30815258` | PMCID: `PMC6383082` | DOI: `10.1177/2050312119831116`.
4. **Reed JL, Pipe AL (2014).** *The talk test: a useful tool for prescribing and monitoring exercise intensity*. Curr Opin Cardiol. PMID: `25010379` | DOI: `10.1097/HCO.0000000000000097`.
5. **Reed JL, Pipe AL (2016).** *Practical Approaches to Prescribing Physical Activity and Monitoring Exercise Intensity*. Can J Cardiol. PMID: `26897182` | DOI: `10.1016/j.cjca.2015.12.024`.
6. **Schoenfeld BJ, Grgic J, Van Every DW, Plotkin DL (2021).** *Loading Recommendations for Muscle Strength, Hypertrophy, and Local Endurance: A Re-Examination of the Repetition Continuum*. Sports, 9(2):32. PMID: `33671664` | PMCID: `PMC7927075` | DOI: `10.3390/sports9020032`.
7. **Schumann M, Feuerbacher JF, Sünkeler M, Freitag N, Rønnestad BR, Doma K, Lundberg TR (2022).** *Compatibility of Concurrent Aerobic and Strength Training for Skeletal Muscle Size and Function: An Updated Systematic Review and Meta-Analysis*. Sports Med. PMID: `34757594` | DOI: `10.1007/s40279-021-01587-7`.
