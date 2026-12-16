import type { MuscleRole, SetType, TrackingType } from './types';

export const BASE_SET_FATIGUE = 18;
export const FATIGUE_WINDOW_HOURS = 96;
export const WEEKLY_VOLUME_DAYS = 7;

export interface FatigueMuscleMeta {
  id: string;
  name_es: string;
  svg_slug: string;
  base_recovery_hours: number;
}

export interface AnalyticsSetRecord {
  completed_at: number;
  set_type: SetType;
  rir: number | null;
  exercise_id: string;
  exercise_name_es: string;
  category: string;
  tracking_type: TrackingType;
  fatigue_multiplier: number;
  muscles: {
    muscle_id: string;
    role: MuscleRole;
    activation_factor: number;
  }[];
}

export interface MuscleFatigueResult {
  muscle_id: string;
  name_es: string;
  svg_slug: string;
  fatiguePercent: number;
  estimatedHoursRemaining: number;
  recentExercises: string[];
}

export type VolumeBand = 'none' | 'low' | 'base' | 'optimal' | 'high';

export interface MuscleVolumeResult {
  muscle_id: string;
  name_es: string;
  svg_slug: string;
  effectiveSets: number;
  band: VolumeBand;
}

export interface BodyMapSlugSummary {
  slug: string;
  intensity: 1 | 2 | 3 | 4;
  value: number;
  muscles: string[];
}

/**
 * Factor de intensidad por RIR y tipo de serie (GUIA_KINESIOLOGIA_Y_CARGA.md).
 */
export function getRirFactor(rir: number | null, setType: SetType): number {
  if (setType === 'warmup') return 0;
  if (setType === 'failure' || setType === 'dropset') return 1.0;
  if (rir === null) return 0.7;
  if (rir <= 0) return 1.0;
  if (rir === 1) return 0.85;
  if (rir === 2) return 0.7;
  if (rir === 3) return 0.55;
  return 0.4;
}

/**
 * Calcula la carga estimada / recuperación orientativa por músculo en ventana de 96h.
 */
export function calculateMuscleFatigue(
  sets: AnalyticsSetRecord[],
  muscles: FatigueMuscleMeta[],
  options?: { nowMs?: number; recoveryFactor?: number }
): MuscleFatigueResult[] {
  const nowMs = options?.nowMs ?? Date.now();
  const recoveryFactor = Math.max(0.5, options?.recoveryFactor ?? 1.0);
  const windowStartMs = nowMs - FATIGUE_WINDOW_HOURS * 3_600_000;

  const metaMap = new Map<string, FatigueMuscleMeta>();
  const loadSum = new Map<string, number>();
  const maxRemHours = new Map<string, number>();
  const exerciseNames = new Map<string, Set<string>>();

  for (const m of muscles) {
    metaMap.set(m.id, m);
    loadSum.set(m.id, 0);
    maxRemHours.set(m.id, 0);
    exerciseNames.set(m.id, new Set<string>());
  }

  for (const s of sets) {
    if (s.completed_at < windowStartMs || s.completed_at > nowMs) continue;
    if (s.set_type === 'warmup') continue;
    if (s.category === 'cardio' || s.category === 'stretching') continue;

    const rirFactor = getRirFactor(s.rir, s.set_type);
    if (rirFactor <= 0) continue;

    const hoursElapsed = Math.max(0, (nowMs - s.completed_at) / 3_600_000);

    for (const em of s.muscles) {
      const meta = metaMap.get(em.muscle_id);
      if (!meta) continue;

      const recoveryHours = Math.max(1, meta.base_recovery_hours * recoveryFactor);
      const decay = Math.max(0, 1 - hoursElapsed / recoveryHours);
      if (decay <= 0) continue;

      const setLoad =
        BASE_SET_FATIGUE *
        s.fatigue_multiplier *
        em.activation_factor *
        rirFactor *
        decay;

      if (setLoad <= 0) continue;

      loadSum.set(em.muscle_id, (loadSum.get(em.muscle_id) ?? 0) + setLoad);
      const rem = Math.max(0, recoveryHours - hoursElapsed);
      if (rem > (maxRemHours.get(em.muscle_id) ?? 0)) {
        maxRemHours.set(em.muscle_id, rem);
      }
      exerciseNames.get(em.muscle_id)?.add(s.exercise_name_es);
    }
  }

  return muscles.map((m) => {
    const rawLoad = loadSum.get(m.id) ?? 0;
    const fatiguePercent = Math.min(100, Math.round(rawLoad));
    const rem = maxRemHours.get(m.id) ?? 0;
    const recent = Array.from(exerciseNames.get(m.id) ?? []).slice(0, 4);
    return {
      muscle_id: m.id,
      name_es: m.name_es,
      svg_slug: m.svg_slug,
      fatiguePercent,
      estimatedHoursRemaining: fatiguePercent > 0 ? Math.ceil(rem) : 0,
      recentExercises: recent,
    };
  });
}

function getVolumeBand(effectiveSets: number): VolumeBand {
  if (effectiveSets <= 0) return 'none';
  if (effectiveSets < 6) return 'low';
  if (effectiveSets < 10) return 'base';
  if (effectiveSets <= 20) return 'optimal';
  return 'high';
}

/**
 * Calcula las series efectivas semanales (7 días) usando conteo fraccional (1.0 primario, 0.5 secundario >=0.5).
 */
export function calculateWeeklyFractionalVolume(
  sets: AnalyticsSetRecord[],
  muscles: FatigueMuscleMeta[],
  nowMs = Date.now()
): MuscleVolumeResult[] {
  const windowStartMs = nowMs - WEEKLY_VOLUME_DAYS * 24 * 3_600_000;
  const volSum = new Map<string, number>();
  for (const m of muscles) {
    volSum.set(m.id, 0);
  }

  for (const s of sets) {
    if (s.completed_at < windowStartMs || s.completed_at > nowMs) continue;
    if (s.set_type === 'warmup') continue;
    if (s.category === 'cardio' || s.category === 'stretching') continue;

    for (const em of s.muscles) {
      if (!volSum.has(em.muscle_id)) continue;
      let contribution = 0;
      if (em.role === 'primary') {
        contribution = 1.0;
      } else if (em.role === 'secondary' && em.activation_factor >= 0.5) {
        contribution = 0.5;
      }
      if (contribution > 0) {
        volSum.set(em.muscle_id, (volSum.get(em.muscle_id) ?? 0) + contribution);
      }
    }
  }

  return muscles.map((m) => {
    const effectiveSets = Math.round((volSum.get(m.id) ?? 0) * 10) / 10;
    return {
      muscle_id: m.id,
      name_es: m.name_es,
      svg_slug: m.svg_slug,
      effectiveSets,
      band: getVolumeBand(effectiveSets),
    };
  });
}

/**
 * Agrega fatiga N:1 hacia svg_slug usando MAX(fatiguePercent).
 */
export function aggregateFatigueBySlug(
  results: MuscleFatigueResult[]
): BodyMapSlugSummary[] {
  const bySlug = new Map<string, { maxVal: number; muscles: string[] }>();
  for (const r of results) {
    if (r.fatiguePercent <= 0) continue;
    const prev = bySlug.get(r.svg_slug);
    if (!prev) {
      bySlug.set(r.svg_slug, { maxVal: r.fatiguePercent, muscles: [r.name_es] });
    } else {
      prev.maxVal = Math.max(prev.maxVal, r.fatiguePercent);
      prev.muscles.push(r.name_es);
    }
  }

  const out: BodyMapSlugSummary[] = [];
  for (const [slug, info] of bySlug.entries()) {
    const intensity: 1 | 2 | 3 | 4 =
      info.maxVal <= 25 ? 1 : info.maxVal <= 50 ? 2 : info.maxVal <= 75 ? 3 : 4;
    out.push({ slug, intensity, value: info.maxVal, muscles: info.muscles });
  }
  return out;
}

/**
 * Agrega volumen semanal N:1 hacia svg_slug usando MAX(effectiveSets).
 */
export function aggregateVolumeBySlug(
  results: MuscleVolumeResult[]
): BodyMapSlugSummary[] {
  const bySlug = new Map<string, { maxVal: number; muscles: string[] }>();
  for (const r of results) {
    if (r.effectiveSets <= 0) continue;
    const prev = bySlug.get(r.svg_slug);
    if (!prev) {
      bySlug.set(r.svg_slug, { maxVal: r.effectiveSets, muscles: [r.name_es] });
    } else {
      prev.maxVal = Math.max(prev.maxVal, r.effectiveSets);
      prev.muscles.push(r.name_es);
    }
  }

  const out: BodyMapSlugSummary[] = [];
  for (const [slug, info] of bySlug.entries()) {
    const intensity: 1 | 2 | 3 | 4 =
      info.maxVal < 6 ? 1 : info.maxVal < 10 ? 2 : info.maxVal <= 20 ? 3 : 4;
    out.push({ slug, intensity, value: info.maxVal, muscles: info.muscles });
  }
  return out;
}
