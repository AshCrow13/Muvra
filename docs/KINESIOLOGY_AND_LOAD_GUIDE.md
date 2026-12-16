# Kinesiology, Biomechanics & Load Guide — Muvra

> **Idioma / Language:** [Español](GUIA_KINESIOLOGIA_Y_CARGA.md) | **English**

> Evidence-based technical guideline for parameterizing the exercise catalog, fatigue/volume/progression/rest algorithms, logging conventions, and technical writing in **Muvra**.

---

## 1. Purpose and Scope

This guide translates current exercise science and resistance/hypertrophy training literature into **operational numerical rules** for `src/data/exercises.seed.json`, `src/data/muscles.seed.json`, `src/domain/`, and the user interface.

> **Scope Limit (Sports Use, Non-Medical):** The fatigue, recovery, 1RM, and progression models defined here are **informational sports heuristics**. They do not constitute a clinical physiological model, medical diagnosis, or rehabilitation prescription.

---

## 2. Synthesis of Scientific Evidence

### A. Neuromuscular Recovery (24–72 h), Proximity to Failure & Eccentric Damage
- **Baseline recovery window (24–72 h):** After moderate-to-high intensity resistance sessions, restoration of neuromuscular performance (maximal voluntary contraction, peak torque, neural activation) and indirect muscle damage markers (DOMS, creatine kinase) typically requires **24 to 72 hours**. At 48 h, a residual deficit often persists after high volume or eccentric emphasis, approaching baseline recovery around 72 h for large muscle groups.
- **Effect of training to failure:** **Morán-Navarro et al. (2017)** (*Eur J Appl Physiol*, PMID `28965198`) demonstrated in bench press and squat that taking sets to muscular failure ($3 \times 10$) vs. stopping short of failure with equated volume ($6 \times 5$) causes a greater acute drop and prolongs mechanical and biochemical recovery by **24 to 48 additional hours**.
- **Multi-joint vs. single-joint (localized damage vs. performance):**
  - **Soares et al. (2015)** (*J Strength Cond Res*, PMID `26035955`) compared a single-joint exercise (biceps curl) against a multi-joint exercise (seated row) at high volume ($8 \times 10\text{RM}$) and observed a dissociated time course: the **single-joint** movement produced a larger acute drop in isometric torque and greater localized DOMS by concentrating mechanical tension on fewer fibers.
  - **Korak et al. (2015)** (*Int J Exerc Sci*, 8(1):85–96) evaluated functional performance (repetitions completed) after fatigue and found a significantly greater drop at 24 h in **multi-joint (`-1.7` reps)** vs. **single-joint (`-0.5` reps)** lifts, with deficits persisting at 48 h in heavy barbell compounds (bench press, deadlift), recommending up to **72 h** for those lifts.
- **Hypertrophy and stress at long muscle lengths:** **Maeo et al. (2021)** (*Med Sci Sports Exerc*, DOI `10.1249/MSS.0000000000002523`, PMCID `PMC7969179`) showed that training hamstrings at longer muscle lengths (seated vs. lying leg curl) yields greater hypertrophy, while exercise-induced damage literature confirms that intense eccentric actions at long lengths cause greater temporary neuromuscular inhibition; this justifies incorporating that factor into `fatigue_multiplier`.

### B. Autoregulation via RIR / RPE
- **RIR-based RPE scale:** **Zourdos et al. (2016)** (*J Strength Cond Res*, PMID `26049792`) validated the resistance-training-specific perceived exertion scale (1–10), where `10 RPE = 0 RIR` (failure), `9 RPE = 1 RIR`, and `8 RPE = 2 RIR`, linking subjective effort to actual proximity to failure.
- **Volume autoregulation:** **Helms et al. (2018)** (*J Strength Cond Res*, PMID `29786623`) and **Helms et al. (2020)** (*J Hum Kinet*, PMID `33312273`, PMCID `PMC7706636`) showed how RIR/RPE autoregulation adjusts load and volume in response to daily fluctuations in sleep, stress, and fatigue.
- **Accuracy by proximity to failure:** **Zourdos, Goldsmith, Helms et al. (2021)** (*J Strength Cond Res*) showed that RIR estimation accuracy is high when sets approach failure ($\le 3$ RIR) and drops markedly when stopping far from failure ($\ge 4$ RIR) or during very high-rep sets.

### C. Weekly Volume, Frequency & Double Progression
- **Volume dose-response:** The meta-analysis by **Schoenfeld et al. (2017)** (*J Sports Sci*, PMID `27433992`) established a graded dose-response relationship between weekly volume (hard sets per muscle group/week) and hypertrophy, with best results in the **10–20+ weekly sets** range depending on training status. A wide load spectrum (~5 to 30 reps) produces comparable hypertrophy when sets are taken close to failure.
- **Weekly frequency:** **Schoenfeld et al. (2019)** (*J Sports Sci*, PMID `30558493`) concluded that when weekly volume is equated, frequency alone does not alter hypertrophy; however, splitting volume across **2–3 weekly sessions per muscle** helps accumulate high-quality sets with lower acute per-session fatigue.
- **Double progression:** Aligns directly with these findings and with **Plotkin et al. (2022)** (*PeerJ*, PMID `36199287`, PMCID `PMC9528903`), which demonstrated comparable adaptations when progressing repetitions within a target range before increasing external load.

### D. Inter-Set Rest Intervals
- **Grgic, Schoenfeld et al. (2018)** (*Sports Med*, PMID `28933024`) and **Grgic et al. (2017)** (*Eur J Sport Sci*), alongside **Schoenfeld et al. (2016)** (*J Strength Cond Res*), conclude that longer rest intervals (**2 to 3+ minutes**) optimize both maximal strength and hypertrophy gains in trained individuals compared to short rests ($\le 60$ s), by allowing better phosphocreatine (PCr) resynthesis and sustaining higher volume and intensity in subsequent sets. For isolation movements or time-constrained sessions, **60–90 s** is a valid practical compromise.

### E. Safe Progressive Overload
- **ACSM Position Stand (2009)** (*Med Sci Sports Exerc*, PMID `19204579`): recommends load increases of **2% to 10%** once the lifter can exceed the prescribed rep target by 1–2 reps across all sets (lower end **2–5%** for upper body and small muscles; **5–10%** for lower body and major compounds).
- **NSCA ("2-for-2 Rule"):** complementary conservative criterion suggesting a load increase when exceeding the target by $\ge 2$ reps on the final set for **2 consecutive sessions**.

### F. 1RM Estimation (Epley vs. Brzycki)
- **Epley** and **Brzycki** equations show high relative accuracy in low rep ranges ($\le 10$ reps; ideal **3–10 reps**), as confirmed by **Reynolds, Gordon & Robergs (2006)** (*J Strength Cond Res*, PMID `16937972`). Above 10–12 reps, prediction error grows markedly as local muscular endurance intervenes.
- Predictive accuracy is systematically higher for upper-body exercises (e.g., bench press) than for heavy lower-body compounds (squat, deadlift), where technical and systemic fatigue distort the load-rep relationship.

### G. Execution Tempo (Eccentric vs. Concentric)
- **Schoenfeld et al. (2015)** (*Sports Med*, PMID `25601394`, DOI `10.1007/s40279-015-0304-0`): found comparable hypertrophic outcomes across a wide repetition duration window (**~0.5 to 8 seconds**), provided sets are performed with equivalent effort; excessively slow tempos (`> 10 s/rep`) limit external load and may be inferior.
- **Wilk et al. (2021)** (*Sports Med*, PMID `34043184`, DOI `10.1007/s40279-021-01465-2`): highlight that the optimal practical combination for strength and hypertrophy is maintaining a **controlled eccentric phase (~2–3 s)** paired with an **intentionally vigorous/fast concentric phase** under joint control.

### H. Range of Motion (Full ROM vs. Stretch)
- **Wolf, Schoenfeld et al. (2023)** (*Int J Strength Cond*, DOI `10.47206/ijsc.v3i1.182`): Bayesian meta-analysis showing a slight overall advantage for full range of motion (ROM) and highlighting the high effectiveness of training at **long muscle lengths**. Operational rule: always prescribe a **full, comfortable ROM without compensations or joint pain**.

### I. Warmup Sets (`set_type === 'warmup'`)
- Evidence on specific warmups shows that progressive ramping sets with increasing loads before the first heavy compound activate the neuromuscular system (post-activation potentiation), reduce joint stiffness, and improve working-set performance without inducing premature fatigue when volume is kept low.

---

## 3. Operational Recovery Rubric, `fatigue_multiplier` & Edge Cases

Per-set load in `src/domain/fatigue.ts` follows:

$$\text{setLoad} = \text{BASE\_SET\_FATIGUE} \times \text{exercise.fatigue\_multiplier} \times \text{activation\_factor} \times \text{rirFactor} \times \text{decay}$$

- `BASE_SET_FATIGUE = 18` (suggested baseline).
- `muscles.base_recovery_hours`: `36` h (small/high-tolerance groups: `abdominals`, `calves`, `forearms`, `neck`), `48` h (medium groups: `chest`, `lats`, `middle back`, `shoulders`, `biceps`, `triceps`, `traps`, `adductors`, `abductors`), `72` h (large/axial groups: `quadriceps`, `hamstrings`, `glutes`, `lower back`).
- `user_settings.recovery_factor` (`0.7` to `1.4`, default `1.0`) personalizes the individual recovery window without mutating the database.

### `fatigue_multiplier` Table (5 Calibrated Tiers)

| Tier | `fatigue_multiplier` | Biomechanical Profile & Demand | Typical Examples |
| :---: | :---: | :--- | :--- |
| **1** | `0.80` | Stable machine/cable isolation, no axial load, low stretch stress | Cable triceps pushdown, hip adduction machine, cable curl |
| **2** | `0.90` | Free-weight/cable isolation with moderate ROM or guided light compound | Lateral raises, face pull, machine chest press |
| **3** | `1.00` | **Standard reference:** upper-body compounds or isolation with strong stretch | Bench press, dumbbell row, lat pulldown, incline curl |
| **4** | `1.15` | Heavy guided lower-body compounds or demanding/unstable upper-body lifts | Leg press, weighted pull-ups, parallel bar dips, barbell row |
| **5** | `1.25`–`1.30` | Heavy axial compounds or exercises with very high long-length eccentric damage | Barbell back squat (`1.25`), conventional deadlift (`1.30`), RDL (`1.25`), Bulgarian split squat (`1.25`) |

### Reference Mathematical Check (`activation_factor = 1.0`, `recovery_factor = 1.0`)

| Profile (`fatigue_multiplier`) | Load/set (`RIR 0`) | Load/set (`RIR 2`) | Sets to ~100% (`RIR 0` / `RIR 2`) | Remaining 1 set at 24 h (48 h / 72 h, `RIR 2`) | Remaining 1 set at 48 h (48 h / 72 h, `RIR 2`) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `0.80` (Stable isolation) | `14.4` | `10.1` | ~7 / ~10 | `5.0` / `6.7` | `0.0` / `3.4` |
| `1.00` (Standard) | `18.0` | `12.6` | ~6 / ~8 | `6.3` / `8.4` | `0.0` / `4.2` |
| `1.30` (Heavy axial compound) | `23.4` | `16.4` | ~4–5 / ~6 | `8.2` / `10.9` | `0.0` / `5.5` |

### Edge-Case Rules in `src/domain/fatigue.ts`
- `set_type === 'warmup'`: excluded from calculation (`0`).
- `set_type === 'failure'`: force `rirFactor = 1.00` (equivalent to `rir = 0`) even if `rir === null`.
- `set_type === 'dropset'`: apply `rirFactor = 1.00` per completed row (each drop is logged as its own row in `workout_sets`).
- `tracking_type === 'duration'`: if `category === 'stretching'` or `'cardio'`, exclude from strength fatigue (`0`); if `category === 'strength'` (isometrics like planks), apply `rirFactor` (default `0.70` when `rir === null`).

### Operational Warmup Protocol (`warmup`)
For the **first heavy compound exercise** of a muscle group in a session (marked `W` and excluded from fatigue & volume):
1. **Brief general warmup:** 5 min of dynamic mobility or light aerobic work.
2. **Ramping set 1:** `~40–50%` of working weight × `8–10` reps (smooth, groove path).
3. **Ramping set 2:** `~60–70%` of working weight × `3–5` reps.
4. **Ramping set 3 (heavy loads only):** `~80–85%` of working weight × `1–2` reps (neural potentiation without fatigue).
- For subsequent exercises of the same muscle group or light isolations: `0–1` brief feeler set.

---

## 4. Weekly Volume Counting in `progress.tsx` (Effective Sets)

For the **Weekly Volume** mode of the body map (rolling 7-day window, excluding `set_type === 'warmup'` and `stretching`/`cardio` categories):

- **Fractional counting rule:**
  - `role === 'primary'` (`activation_factor === 1.0`): **`+1.0` effective set**.
  - `role === 'secondary'` with `activation_factor >= 0.5`: **`+0.5` effective set**.
  - Minor stabilizers (`activation_factor < 0.5`, e.g., `0.25`): **`0` sets** (prevents artificially inflating weekly volume for forearms, core, or traps).
- **UI Reference Bands** (based on Schoenfeld et al., 2017):
  - `< 6` sets/week: low / maintenance volume.
  - `6–9` sets/week: base / starter volume.
  - `10–20` sets/week: general optimal hypertrophy range.
  - `> 20` sets/week: high / advanced volume (monitor recovery).

---

## 5. Logging Convention for Dumbbells & Unilateral Exercises

To keep entered weights, estimated 1RM, weekly volume, and `default_weight_increment_kg` consistent, each exercise declares a `load_input_mode`:

| `load_input_mode` | Applies To | What the User Logs in UI | UI Label |
| :--- | :--- | :--- | :--- |
| `total` | Barbell, bilateral machine, bilateral cable, bodyweight | Total weight moved (or total added weight) | `kg` / `lb` |
| `per_dumbbell` | Bilateral exercises with 2 dumbbells (incline DB press, lateral raises, hammer curl) | Weight of **each dumbbell**; `inc_kg` is the jump per dumbbell | `kg / DB` |
| `per_side` | Unilateral exercises (1-arm row, Bulgarian split squat, lunges, cable lateral raise, Pallof, side plank) | Weight and reps/time **per side**; 1 checked row (`✓`) = both sides completed (`1` bilateral effective set) | `per side` |

> 1RM and progression charts compare each exercise strictly against itself under its own `load_input_mode`.
>
> **Unilateral with two dumbbells** (`equipment === 'dumbbell'` and `load_input_mode === 'per_side'`, e.g., `bulgarian_split_squat`, `walking_lunges`): log **each dumbbell's weight** and **reps per leg**, showing `"kg / DB • per side"`.
>
> **Single dumbbell held with both hands** (`equipment === 'dumbbell'` and `load_input_mode === 'total'`, e.g., `goblet_squat`, `overhead_dumbbell_triceps_extension`): log the total weight of that single dumbbell.

---

## 6. Muscle Assignment Rubric (`activation_factor`) & Typical Corrections

### Criteria for `exercise_muscles.activation_factor`
- **`1.0` (`primary`):** Main agonist muscle(s) generating the dominant joint torque.
- **`0.5` (`secondary`):** Relevant synergist with clear mechanical contribution across most of the ROM.
- **`0.25` (`secondary`):** Minor synergist or significant stabilizer (e.g., forearms in heavy pulls or hamstrings in deep squats).
- **Omit (`0`):** Purely postural or trivial contribution that clutters the body map (e.g., `calves` in barbell squats).

### Typical Biomechanical Corrections vs. Public Datasets (e.g., `free-exercise-db`)

| Exercise | Common Issue in Public Data | Curated Assignment in Muvra |
| :--- | :--- | :--- |
| `barbell_deadlift` | Marks only `lower back` as primary and gives equal secondary weight to `glutes` and `calves` | **Primary (`1.0`):** `glutes`, `hamstrings`. **Secondary:** `quadriceps` (`0.5`), `lower back` (`0.5`), `traps` (`0.25`), `forearms` (`0.25`), `lats` (`0.25`). |
| `barbell_back_squat` | Gives `calves` the same secondary weight as `glutes` | **Primary (`1.0`):** `quadriceps`, `glutes`. **Secondary:** `adductors` (`0.5`), `lower back` (`0.5`), `hamstrings` (`0.25`). Omit `calves`. |
| `barbell_bench_press` | Generally accurate, varies with grip/incline | **Primary (`1.0`):** `chest`. **Secondary:** `triceps` (`0.5`), `shoulders` (`0.5`). |
| `pull_up` | Sometimes omits `middle back` or forearms | **Primary (`1.0`):** `lats`. **Secondary:** `middle back` (`0.5`), `biceps` (`0.5`), `forearms` (`0.25`). |
| `barbell_hip_thrust` | Missing or miscategorized in older datasets | **Primary (`1.0`):** `glutes`. **Secondary:** `hamstrings` (`0.5`), `quadriceps` (`0.25`). |

### N:1 Visual Mapping on the Body Map
- `shoulders` groups all three deltoid heads (anterior, lateral, posterior); bench press loads the anterior head, not the posterior head.
- `upper-back` groups `lats` and `middle back` via `MAX(fatigue)`.
- `gluteal` groups `glutes` and `abductors` via `MAX(fatigue)`.
- The UI displays a brief note explaining these groupings to avoid misinterpretation.

---

## 7. `default_weight_increment_kg` and `default_rest_seconds` Rubric

### Default Load Increments (`default_weight_increment_kg`, always in `kg`)
Aligned with **ACSM (2–10%)** guidelines to prevent oversized jumps on isolation exercises:

| Exercise / Equipment Profile | `default_weight_increment_kg` | Practical Rationale |
| :--- | :---: | :--- |
| Small dumbbell isolations / shoulders / forearms | `1.0` kg | A `2.5` kg jump on `6` kg lateral raises exceeds +40% load |
| EZ-bar / cable isolations with micro-loading | `1.25` kg | Gradual progression on curls and extensions |
| Medium dumbbell compounds/isolations (`per_dumbbell` / `per_side`) | `2.0` kg | Standard commercial dumbbell pair step |
| Upper-body compounds / standard machines | `2.5` kg | Standard safe jump (2–5%) on bench, OHP, rows, pulldowns |
| Heavy lower-body compounds | `2.5`–`5.0` kg | Conservative `2.5` kg default on squat/RDL; `5.0` kg on leg press/deadlift/hip thrust |
| Weighted/assisted bodyweight (`bodyweight_reps`, `assisted_bodyweight`) | `1.25`–`2.5` kg (or `0`) | `0` for bodyweight exercises progressing only via reps/leverage (`dead_bug`, `ab_wheel_rollout`) |
| Duration exercises (`duration`) | `0` kg | Progress via seconds or `none` rule |

### Practical Pound Equivalents (`user_settings.weight_unit === 'lb'`)
To avoid awkward UI suggestions (like `+5.5 lb`), `src/domain/units.ts` and `progression.ts` map default increments to standard gym jumps in `lb` (while always storing exact `kg` in SQLite):

| `default_weight_increment_kg` | Suggested UI Increment (`lb`) |
| :---: | :---: |
| `1.0` kg or `1.25` kg | `2.5` lb |
| `2.0` kg or `2.5` kg | `5` lb |
| `5.0` kg | `10` lb |

### Default Rest Intervals (`default_rest_seconds`)
Aligned with **Grgic & Schoenfeld (2017, 2018)**:

| Exercise Profile | `default_rest_seconds` | Notes |
| :--- | :---: | :--- |
| Axial compounds / high neural demand | `150`–`180` s | Squat, deadlift, bench press, overhead press, pull-ups |
| Moderate compounds / multi-joint machines | `120` s | Leg press, rows, pulldowns, dips, hip thrust, lunges |
| Isolations / core / duration | `60`–`90` s | `90` s on heavy isolations (barbell curl, skull crusher); `60` s on calves, forearms, and core |

---

## 8. RIR, Progression, 1RM & Deload Rubric

- **Quick RIR selector:** Quick buttons `0`, `1`, `2`, `3`, `4+` (default `2` when unlogged, inside the high-accuracy $\le 3$ RIR zone described by Zourdos et al., 2021).
- **Progression by `tracking_type`:**
  - `weight_reps` & `bodyweight_reps` (weighted): `double` by default (increase load when all working sets hit `target_reps_max`); optional `linear` with discrete deload advisory (`-10%`) after 2 consecutive sessions below `target_reps_min`.
  - `assisted_bodyweight` (`assisted_pull_up`): **inverted progression** — progressing means **reducing** assistance (`Math.max(0, weight_kg - weight_increment_kg)`), never increasing it. Upon reaching `0 kg`, suggest migrating to the unassisted variation (`pull_up`).
  - `duration` (`front_plank`, `side_plank`, `isometric_neck_flexion_extension`): never suggests weight increases (`inc_kg === 0`); progresses via target seconds (`+5` to `+10 s`) or `none`.
- **Estimated 1RM (Epley `1 <= reps <= 12`, highest accuracy `1–10` reps) by `tracking_type` (`src/domain/oneRepMax.ts`):**
  - `weight_reps`: direct Epley on `weight_kg` (if `reps === 1`, `1RM = weight_kg`).
  - `bodyweight_reps`: Epley on `bodyweight_kg + added_weight_kg` when `bodyweight_kg` is logged; otherwise omit 1RM and plot max reps or added weight.
  - `assisted_bodyweight`: Epley on `bodyweight_kg - assistance_kg` only if `bodyweight_kg` is logged and `bodyweight_kg > assistance_kg`; otherwise omit 1RM and track **reduced assistance**.
  - `duration`: 1RM does not apply; plot **max duration (s)** trend.
- **Deload advisory:** If the user logs `energy_level <= 2` across $\ge 3$ consecutive sessions or stalls simultaneously on $\ge 2$ main lifts, display a non-intrusive notice suggesting a light deload week (`-30%` to `-40%` sets or `-10%` load), aligned with the international Delphi consensus by **Bell et al. (2023)** (*Sports Med Open*, PMID `37730925`).

### Daily Check-in Rules (`src/domain/checkin.ts`)
- **Energy `1` (Very low):** `-40%` sets per exercise (min `1` working set), `+30 s` rest ("Light recovery / maintenance").
- **Energy `2` (Low):** `-20%` sets per exercise (min `2` working sets), `+15 s` rest ("Prioritize form").
- **Energy `3` (Normal):** `0%` adjustment.
- **Energy `4–5` (High / Peak):** `+1` set on main compounds only if it fits within `available_minutes`.
- **Time constraint (`available_minutes`):** estimated per-exercise time `sets × (45 s + rest_seconds)`. If total exceeds `available_minutes`, first trim accessory rest intervals down to a `60 s` floor; if still over, mark trailing `isolation` exercises as skippable for time while preserving primary compounds.

### Quick Substitution Biomechanical Rules (`src/domain/substitution.ts`)
- **Mandatory filter:** `is_archived = 0`, different from current exercise, exclude exercises already in the active session, share at least `1` muscle with `role === 'primary'`, and respect `available_equipment` when non-empty (always allowing `'body only'`).
- **Similarity scoring (descending):** `+3` same primary main muscle, `+2` same `movement_pattern`, `+2` same `mechanic`, `+1` same `force`, `+1` same `tracking_type`.

---

## 9. Original Technical Writing Standard, Planned Variation & Equipment Rules

- **Planned exercise variation & regional hypertrophy:** **Kassiano et al. (2022)** (*J Strength Cond Res* 36(6):1753–1762, PMID `35438660`) showed in a systematic review that varying exercises in a **planned, biomechanically complementary** way across days (e.g., different push/pull angles on Day A vs. Day B) enhances **regional hypertrophy** and **dynamic strength** compared to repeating a single exercise. Randomly changing exercises every session hurts motor learning and progressive overload tracking.
- **Resistance bands & kettlebells:** **Lopes et al. (2019)** (*SAGE Open Med*, PMID `30815258`) found elastic resistance yields strength gains comparable to conventional weights when effort is matched (`1–3 RIR`), and **Meigh et al. (2019)** (*BMC Sports Sci Med Rehabil*, PMID `31497302`) documented kettlebell utility for strength and hip power. In Muvra, `bands` use `bodyweight_reps` (`default_weight_increment_kg: 0`) so users progress reps/band tension without inventing fake kg values, while `kettlebells` use `weight_reps` with actual kg loads.
- **Post-session mobility & stretching (`category: 'stretching'`):** **Afonso et al. (2021)** (*Healthcare*, PMID `33917036`) and **Behm et al. (2023)** (*Sports Med Open*, PMID `37962880`) show full-ROM strength training improves flexibility comparably to stretching, and prolonged static stretching fits best **after** strength work (cooldown) to avoid acute force decrements before heavy lifts.

---

## 10. Sports Safety & Google Play Compliance (*Health Apps Declaration*)

1. **Category:** Declare strictly **Activity and Fitness** (local log of routines, exercises, and optional bodyweight; zero Health Connect, medical sensors, or telemetry).
2. **Vocabulary Policy:** Always use informational sports terms (*estimated load*, *recovery guide*, *discomfort*) and avoid clinical/medical claims (*injury*, *rehabilitation*, *diagnosis*, *treatment*, *cure*).

---

## 11. Verified References

1. **ACSM (2009).** *Progression models in resistance training for healthy adults*. Med Sci Sports Exerc. PMID: `19204579` | DOI: `10.1249/MSS.0b013e3181915670`.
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
