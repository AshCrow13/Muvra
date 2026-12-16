import type { AppLanguage, ExerciseMechanic, TrackingType } from './types';

export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export interface CheckinInput {
  energyLevel: EnergyLevel;
  availableMinutes: number;
  lang?: AppLanguage;
}

export interface CheckinRoutineItemInput {
  exercise_id: string;
  exercise_name?: string;
  exercise_name_es: string;
  target_sets: number;
  target_reps_min: number;
  rest_seconds: number;
  mechanic: ExerciseMechanic | null;
  tracking_type: TrackingType;
  category: string;
}

export interface AdaptedRoutineItem extends CheckinRoutineItemInput {
  original_sets: number;
  original_rest_seconds: number;
  omittedByTime: boolean;
}

export interface CheckinPlanResult {
  energyNote: string;
  estimatedMinutes: number;
  omittedCount: number;
  restTrimmed: boolean;
  items: AdaptedRoutineItem[];
}

function estimateItemSeconds(item: AdaptedRoutineItem): number {
  if (item.omittedByTime) return 0;
  if (item.tracking_type === 'duration') {
    const workSec = Math.max(30, item.target_reps_min || 60);
    return item.target_sets * (workSec + item.rest_seconds);
  }
  return item.target_sets * (45 + item.rest_seconds);
}

function computeTotalMinutes(items: AdaptedRoutineItem[]): number {
  const totalSec = items.reduce((acc, it) => acc + estimateItemSeconds(it), 0);
  return Math.max(1, Math.round(totalSec / 60));
}

function getEnergyNote(level: EnergyLevel, lang: AppLanguage = 'es'): string {
  if (lang === 'en') {
    switch (level) {
      case 1:
        return 'Light recovery / maintenance session (-40% sets, +30s rest)';
      case 2:
        return 'Reduced volume to prioritize form (-20% sets, +15s rest)';
      case 3:
        return 'Standard template volume';
      case 4:
        return 'Good day to push for progress';
      case 5:
        return 'Peak energy (+1 set on compounds if time allows)';
    }
  }
  switch (level) {
    case 1:
      return 'Sesión de mantenimiento / descarga ligera (-40% series, +30s descanso)';
    case 2:
      return 'Volumen reducido para priorizar técnica (-20% series, +15s descanso)';
    case 3:
      return 'Volumen estándar según plantilla';
    case 4:
      return 'Buen día para buscar progreso';
    case 5:
      return 'Energía al máximo (+1 serie en compuestos si hay tiempo)';
  }
}

/**
 * Adapta una rutina de forma no destructiva según el check-in diario (energía 1..5 y minutos disponibles).
 */
export function adaptRoutineForCheckin(
  items: CheckinRoutineItemInput[],
  input: CheckinInput
): CheckinPlanResult {
  const availableMinutes = Math.max(10, Math.round(input.availableMinutes));
  const energyNote = getEnergyNote(input.energyLevel, input.lang ?? 'es');

  let compoundBoostRemaining =
    input.energyLevel === 5 ? 99 : input.energyLevel === 4 ? 1 : 0;

  const adapted: AdaptedRoutineItem[] = items.map((it) => {
    let sets = it.target_sets;
    let rest = it.rest_seconds;
    const isDuration = it.tracking_type === 'duration' || it.category === 'cardio';

    if (!isDuration) {
      if (input.energyLevel === 1) {
        sets = Math.max(1, Math.round(it.target_sets * 0.6));
        rest = it.rest_seconds + 30;
      } else if (input.energyLevel === 2) {
        const minSets = it.target_sets <= 1 ? 1 : 2;
        sets = Math.max(minSets, Math.round(it.target_sets * 0.8));
        rest = it.rest_seconds + 15;
      } else if (
        (input.energyLevel === 4 || input.energyLevel === 5) &&
        it.mechanic === 'compound' &&
        compoundBoostRemaining > 0
      ) {
        sets = it.target_sets + 1;
        compoundBoostRemaining--;
      }
    }

    return {
      ...it,
      original_sets: it.target_sets,
      original_rest_seconds: it.rest_seconds,
      target_sets: sets,
      rest_seconds: rest,
      omittedByTime: false,
    };
  });

  // Si energía 4 o 5 añadió series pero se pasa del tiempo, revertir el boost primero
  if (
    (input.energyLevel === 4 || input.energyLevel === 5) &&
    computeTotalMinutes(adapted) > availableMinutes
  ) {
    for (let i = adapted.length - 1; i >= 0; i--) {
      if (adapted[i].target_sets > adapted[i].original_sets) {
        adapted[i].target_sets = adapted[i].original_sets;
        if (computeTotalMinutes(adapted) <= availableMinutes) break;
      }
    }
  }

  let restTrimmed = false;

  // 1. Reducir descansos de accesorios/aislamiento hasta mínimo 60s si excede tiempo
  if (computeTotalMinutes(adapted) > availableMinutes) {
    for (let i = adapted.length - 1; i >= 0; i--) {
      const it = adapted[i];
      if (it.mechanic !== 'compound' && it.rest_seconds > 60) {
        it.rest_seconds = 60;
        restTrimmed = true;
        if (computeTotalMinutes(adapted) <= availableMinutes) break;
      }
    }
  }

  // 2. Si aún excede, marcar últimos aislamientos como omitibles por tiempo
  if (computeTotalMinutes(adapted) > availableMinutes) {
    for (let i = adapted.length - 1; i >= 0; i--) {
      const activeCount = adapted.filter((x) => !x.omittedByTime).length;
      if (activeCount <= 1) break;
      const it = adapted[i];
      if (it.mechanic === 'isolation' || it.category === 'stretching') {
        it.omittedByTime = true;
        if (computeTotalMinutes(adapted) <= availableMinutes) break;
      }
    }
  }

  return {
    energyNote,
    estimatedMinutes: computeTotalMinutes(adapted),
    omittedCount: adapted.filter((x) => x.omittedByTime).length,
    restTrimmed,
    items: adapted,
  };
}
