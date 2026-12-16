import type { AppLanguage, ProgressionRule, SetType, TrackingType, WeightUnit } from './types';
import { formatWeight, getDisplayIncrement, toDisplayWeight } from './units';

export interface ProgressionSetSample {
  set_type: SetType;
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
  is_completed: boolean;
}

export type ProgressionStatus =
  | 'increase'
  | 'reps'
  | 'deload'
  | 'migrate_unassisted'
  | 'maintain'
  | 'no_data';

export interface ProgressionRecommendation {
  status: ProgressionStatus;
  badgeText: string;
  detailText: string;
  suggestedWeightKg: number | null;
  suggestedReps: number | null;
}

export interface EvaluateProgressionParams {
  trackingType: TrackingType;
  rule: ProgressionRule;
  targetRepsMin: number;
  targetRepsMax: number;
  weightIncrementKg: number;
  weightUnit: WeightUnit;
  /** Sesiones pasadas ordenadas de la más reciente [0] a la más antigua [1] */
  recentSessions: ProgressionSetSample[][];
  lang?: AppLanguage;
}

function formatIncrementLabel(incKg: number, unit: WeightUnit): string {
  const incDisp = getDisplayIncrement(incKg, unit);
  const clean = Number.isInteger(incDisp) ? String(incDisp) : String(Number(incDisp.toFixed(2)));
  return `${clean} ${unit}`;
}

/**
 * Evalúa la recomendación de sobrecarga progresiva a partir de las últimas sesiones completadas.
 */
export function evaluateExerciseProgression(
  params: EvaluateProgressionParams
): ProgressionRecommendation {
  const {
    trackingType,
    rule,
    targetRepsMin,
    targetRepsMax,
    weightIncrementKg,
    weightUnit,
    recentSessions,
    lang = 'es',
  } = params;

  const isEn = lang === 'en';

  const validSessions = recentSessions
    .map((sets) => sets.filter((s) => s.is_completed && s.set_type === 'working'))
    .filter((sets) => sets.length > 0);

  if (validSessions.length === 0) {
    return {
      status: 'no_data',
      badgeText: isEn ? 'First baseline' : 'Primera referencia',
      detailText: isEn
        ? 'Log this session to unlock progression suggestions.'
        : 'Registra esta sesión para activar sugerencias de progresión.',
      suggestedWeightKg: null,
      suggestedReps: null,
    };
  }

  const latest = validSessions[0];

  if (trackingType === 'duration') {
    const maxDur = Math.max(...latest.map((s) => s.duration_seconds ?? 0));
    if (rule === 'none') {
      return {
        status: 'maintain',
        badgeText: isEn ? `Last: ${maxDur}s` : `Última: ${maxDur}s`,
        detailText: isEn
          ? 'Maintain steady pace and controlled form.'
          : 'Mantén ritmo y técnica controlada.',
        suggestedWeightKg: null,
        suggestedReps: maxDur,
      };
    }
    const nextDur = maxDur + 5;
    return {
      status: 'reps',
      badgeText: isEn ? `Goal: ${nextDur}s (+5s)` : `Meta: ${nextDur}s (+5s)`,
      detailText: isEn
        ? `Last mark: ${maxDur}s. Aim to hold ${nextDur}s.`
        : `Última marca: ${maxDur}s. Intenta sostener ${nextDur}s.`,
      suggestedWeightKg: null,
      suggestedReps: nextDur,
    };
  }

  const weights = latest.map((s) => s.weight_kg ?? 0);
  const repsList = latest.map((s) => s.reps ?? 0);
  const baseWeightKg = Math.max(...weights);
  const minRepsDone = Math.min(...repsList);
  const maxRepsDone = Math.max(...repsList);

  if (rule === 'none') {
    return {
      status: 'maintain',
      badgeText: isEn
        ? `Last: ${formatWeight(baseWeightKg, weightUnit)} × ${maxRepsDone}`
        : `Última: ${formatWeight(baseWeightKg, weightUnit)} × ${maxRepsDone}`,
      detailText: isEn
        ? 'Fixed rule with no automatic increment.'
        : 'Regla fija sin incremento automático.',
      suggestedWeightKg: baseWeightKg,
      suggestedReps: maxRepsDone,
    };
  }

  // Progresión invertida para ejercicios asistidos (reducir contrapeso)
  if (trackingType === 'assisted_bodyweight') {
    const metTarget =
      rule === 'double'
        ? repsList.every((r) => r >= targetRepsMax)
        : repsList.every((r) => r >= targetRepsMin);

    if (metTarget && weightIncrementKg > 0) {
      const nextAssistKg = Math.max(0, Math.round((baseWeightKg - weightIncrementKg) * 100) / 100);
      if (nextAssistKg === 0 && baseWeightKg > 0) {
        return {
          status: 'migrate_unassisted',
          badgeText: isEn ? '0 Assist — Try unassisted' : 'Asistencia 0 — Pasa a libre',
          detailText: isEn
            ? 'You hit the target range; try the unassisted variation.'
            : 'Alcanzaste el rango objetivo; prueba la variante sin asistencia.',
          suggestedWeightKg: 0,
          suggestedReps: targetRepsMin,
        };
      }
      return {
        status: 'increase',
        badgeText: isEn
          ? `Drop assist to ${formatWeight(nextAssistKg, weightUnit)}`
          : `Bajar asist. a ${formatWeight(nextAssistKg, weightUnit)}`,
        detailText: isEn
          ? `Target met (${minRepsDone}+ reps). Reduce assistance by ${formatIncrementLabel(weightIncrementKg, weightUnit)}.`
          : `Objetivo cumplido (${minRepsDone}+ reps). Reduce ${formatIncrementLabel(weightIncrementKg, weightUnit)} de asistencia.`,
        suggestedWeightKg: nextAssistKg,
        suggestedReps: targetRepsMin,
      };
    }

    return {
      status: 'reps',
      badgeText: isEn
        ? `Keep ${formatWeight(baseWeightKg, weightUnit)} (+1 rep)`
        : `Mantener ${formatWeight(baseWeightKg, weightUnit)} (+1 rep)`,
      detailText: isEn
        ? `Aim to complete all sets at ${rule === 'double' ? targetRepsMax : targetRepsMin} reps.`
        : `Busca completar todas las series en ${rule === 'double' ? targetRepsMax : targetRepsMin} reps.`,
      suggestedWeightKg: baseWeightKg,
      suggestedReps: Math.min(targetRepsMax, maxRepsDone + 1),
    };
  }

  // Doble progresión
  if (rule === 'double') {
    const allHitMax =
      repsList.every((r) => r >= targetRepsMax) &&
      weights.every((w) => w >= baseWeightKg);

    if (allHitMax && weightIncrementKg > 0) {
      const nextWeightKg = Math.round((baseWeightKg + weightIncrementKg) * 100) / 100;
      const incLabel = formatIncrementLabel(weightIncrementKg, weightUnit);
      return {
        status: 'increase',
        badgeText: isEn
          ? `Add +${incLabel} → ${formatWeight(nextWeightKg, weightUnit)}`
          : `Subir +${incLabel} → ${formatWeight(nextWeightKg, weightUnit)}`,
        detailText: isEn
          ? `Completed ${targetRepsMax} reps across all sets. Reset to ${targetRepsMin} reps.`
          : `Completaste ${targetRepsMax} reps en todas las series. Reinicia en ${targetRepsMin} reps.`,
        suggestedWeightKg: nextWeightKg,
        suggestedReps: targetRepsMin,
      };
    }

    return {
      status: 'reps',
      badgeText:
        baseWeightKg > 0
          ? isEn
            ? `Keep ${formatWeight(baseWeightKg, weightUnit)} (+1 rep)`
            : `Mantener ${formatWeight(baseWeightKg, weightUnit)} (+1 rep)`
          : isEn
            ? `Aim +1 rep (goal ${targetRepsMax})`
            : `Buscar +1 rep (meta ${targetRepsMax})`,
      detailText: isEn
        ? `Progress toward ${targetRepsMax} reps per set before adding load.`
        : `Progresa hacia ${targetRepsMax} reps por serie antes de subir carga.`,
      suggestedWeightKg: baseWeightKg,
      suggestedReps: Math.min(targetRepsMax, maxRepsDone + 1),
    };
  }

  // Progresión lineal
  const allHitMin = repsList.every((r) => r >= targetRepsMin);
  if (allHitMin && weightIncrementKg > 0) {
    const nextWeightKg = Math.round((baseWeightKg + weightIncrementKg) * 100) / 100;
    const incLabel = formatIncrementLabel(weightIncrementKg, weightUnit);
    return {
      status: 'increase',
      badgeText: isEn
        ? `Add +${incLabel} → ${formatWeight(nextWeightKg, weightUnit)}`
        : `Subir +${incLabel} → ${formatWeight(nextWeightKg, weightUnit)}`,
      detailText: isEn
        ? `Reached ${targetRepsMin}+ reps on all sets.`
        : `Alcanzaste ${targetRepsMin}+ reps en todas las series.`,
      suggestedWeightKg: nextWeightKg,
      suggestedReps: targetRepsMin,
    };
  }

  // Detección de estancamiento (2 sesiones consecutivas bajo targetRepsMin)
  if (validSessions.length >= 2) {
    const prev = validSessions[1];
    const prevMissed = prev.some((s) => (s.reps ?? 0) < targetRepsMin);
    const currMissed = latest.some((s) => (s.reps ?? 0) < targetRepsMin);
    if (prevMissed && currMissed && baseWeightKg > 0) {
      const deloadKg = Math.round(baseWeightKg * 0.9 * 2) / 2;
      const dispDeload = toDisplayWeight(deloadKg, weightUnit);
      return {
        status: 'deload',
        badgeText: isEn
          ? `Suggested deload (-10% → ${dispDeload ?? deloadKg} ${weightUnit})`
          : `Descarga sugerida (-10% → ${dispDeload ?? deloadKg} ${weightUnit})`,
        detailText: isEn
          ? '2 consecutive sessions below minimum reps; consider a 10% deload to rebuild momentum.'
          : '2 sesiones consecutivas por debajo del mínimo; considera bajar 10% para retomar progreso.',
        suggestedWeightKg: deloadKg,
        suggestedReps: targetRepsMin,
      };
    }
  }

  return {
    status: 'reps',
    badgeText: isEn
      ? `Keep ${formatWeight(baseWeightKg, weightUnit)}`
      : `Mantener ${formatWeight(baseWeightKg, weightUnit)}`,
    detailText: isEn
      ? `Aim for ${targetRepsMin} reps across all sets.`
      : `Intenta alcanzar ${targetRepsMin} reps en todas las series.`,
    suggestedWeightKg: baseWeightKg,
    suggestedReps: targetRepsMin,
  };
}

/**
 * Sugerencia orientativa de descarga (Deload) ante energía baja sostenida o estancamiento múltiple.
 */
export function checkDeloadAdvisory(
  recentEnergyLevels: (number | null)[],
  stagnatedExerciseCount: number,
  lang: AppLanguage = 'es'
): string | null {
  const validEnergies = recentEnergyLevels.filter(
    (e): e is number => e !== null && Number.isFinite(e)
  );
  const lowEnergyStreak =
    validEnergies.length >= 3 && validEnergies.slice(0, 3).every((e) => e <= 2);

  if (lowEnergyStreak || stagnatedExerciseCount >= 2) {
    return lang === 'en'
      ? 'Your recent sessions show accumulated fatigue or plateaus. Consider a light deload week (-30% to -40% sets or -10% load).'
      : 'Tus últimas sesiones reflejan fatiga acumulada o estancamiento. Considera una semana de descarga ligera (-30% a -40% en series o -10% en carga).';
  }
  return null;
}
