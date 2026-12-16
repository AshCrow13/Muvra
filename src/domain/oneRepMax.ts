import type { TrackingType } from './types';

export interface OneRepMaxInput {
  trackingType: TrackingType;
  weightKg: number | null;
  reps: number | null;
  bodyweightKg?: number | null;
}

/**
 * Estima el 1RM en kg usando la fórmula de Epley dentro del rango válido (1 <= reps <= 12).
 * Devuelve null cuando el ejercicio o las repeticiones no permiten una estimación válida.
 */
export function estimateOneRepMax({
  trackingType,
  weightKg,
  reps,
  bodyweightKg,
}: OneRepMaxInput): number | null {
  if (trackingType === 'duration') return null;
  if (reps === null || !Number.isFinite(reps) || reps < 1 || reps > 12) return null;

  let effectiveLoadKg: number | null = null;

  if (trackingType === 'weight_reps') {
    if (weightKg === null || !Number.isFinite(weightKg) || weightKg <= 0) return null;
    effectiveLoadKg = weightKg;
  } else if (trackingType === 'bodyweight_reps') {
    if (bodyweightKg === null || bodyweightKg === undefined || bodyweightKg <= 0) return null;
    const added = weightKg !== null && Number.isFinite(weightKg) && weightKg > 0 ? weightKg : 0;
    effectiveLoadKg = bodyweightKg + added;
  } else if (trackingType === 'assisted_bodyweight') {
    if (bodyweightKg === null || bodyweightKg === undefined || bodyweightKg <= 0) return null;
    const assistance = weightKg !== null && Number.isFinite(weightKg) && weightKg >= 0 ? weightKg : 0;
    if (bodyweightKg <= assistance) return null;
    effectiveLoadKg = bodyweightKg - assistance;
  }

  if (effectiveLoadKg === null || effectiveLoadKg <= 0) return null;

  const raw = reps === 1 ? effectiveLoadKg : effectiveLoadKg * (1 + reps / 30);
  return Math.round(raw * 10) / 10;
}
