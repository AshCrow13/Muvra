import type {
  AppLanguage,
  ExerciseForce,
  ExerciseMechanic,
  MovementPattern,
  MuscleRole,
  TrackingType,
} from './types';

export const DISCOMFORT_SAFETY_NOTE =
  'Si cambias este ejercicio por molestia o incomodidad, evita entrenar sobre dolor agudo. Si la molestia persiste, consulta a un profesional.';

export function getDiscomfortSafetyNote(lang: AppLanguage = 'es'): string {
  return lang === 'en'
    ? 'If you swap this exercise due to discomfort, avoid training through sharp pain. If discomfort persists, consult a qualified professional.'
    : DISCOMFORT_SAFETY_NOTE;
}

export interface SubstitutableExercise {
  id: string;
  name?: string;
  name_es: string;
  equipment: string | null;
  force: ExerciseForce | null;
  mechanic: ExerciseMechanic | null;
  tracking_type: TrackingType;
  movement_pattern: MovementPattern;
  is_archived?: boolean;
  muscles: {
    muscle_id: string;
    role: MuscleRole;
  }[];
}

export interface SubstituteCandidate<T extends SubstitutableExercise = SubstitutableExercise> {
  exercise: T;
  score: number;
  matchesEquipment: boolean;
  reasons: string[];
}

/**
 * Filtra y ordena ejercicios sustitutos compatibles biomecánicamente (GUIA_KINESIOLOGIA_Y_CARGA.md).
 */
export function rankExerciseSubstitutes<T extends SubstitutableExercise>(
  current: T,
  catalog: T[],
  options?: {
    activeExerciseIds?: string[];
    availableEquipment?: string[];
    limit?: number;
    lang?: AppLanguage;
  }
): SubstituteCandidate<T>[] {
  const lang = options?.lang ?? 'es';
  const isEn = lang === 'en';
  const activeSet = new Set(options?.activeExerciseIds ?? []);
  const equipSet = new Set(options?.availableEquipment ?? []);
  const filterByEquip = equipSet.size > 0;
  const limit = options?.limit ?? 12;

  const currentPrimaries = current.muscles
    .filter((m) => m.role === 'primary')
    .map((m) => m.muscle_id);
  const primarySet = new Set(currentPrimaries);
  const mainPrimary = currentPrimaries[0] ?? null;

  const eligible = catalog.filter((ex) => {
    if (ex.is_archived) return false;
    if (ex.id === current.id) return false;
    if (activeSet.has(ex.id)) return false;
    return ex.muscles.some(
      (m) => m.role === 'primary' && primarySet.has(m.muscle_id)
    );
  });

  const equipFiltered = filterByEquip
    ? eligible.filter(
        (ex) => ex.equipment === 'body only' || (ex.equipment !== null && equipSet.has(ex.equipment))
      )
    : eligible;

  const pool = equipFiltered.length > 0 ? equipFiltered : eligible;
  const usingEquipFallback = filterByEquip && equipFiltered.length === 0;

  const scored: SubstituteCandidate<T>[] = pool.map((ex) => {
    let score = 0;
    const reasons: string[] = [];

    const exMainPrimary = ex.muscles.find((m) => m.role === 'primary')?.muscle_id ?? null;
    if (mainPrimary && exMainPrimary === mainPrimary) {
      score += 3;
      reasons.push(isEn ? 'Same primary muscle' : 'Mismo músculo principal');
    } else {
      reasons.push(isEn ? 'Compatible primary muscle' : 'Músculo primario compatible');
    }

    if (ex.movement_pattern === current.movement_pattern) {
      score += 2;
      reasons.push(isEn ? 'Same pattern' : 'Mismo patrón');
    }
    if (ex.mechanic && current.mechanic && ex.mechanic === current.mechanic) {
      score += 2;
    }
    if (ex.force && current.force && ex.force === current.force) {
      score += 1;
    }
    if (ex.tracking_type === current.tracking_type) {
      score += 1;
    }

    return {
      exercise: ex,
      score,
      matchesEquipment: !usingEquipFallback,
      reasons,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const nameA = isEn ? (a.exercise.name ?? a.exercise.name_es) : a.exercise.name_es;
    const nameB = isEn ? (b.exercise.name ?? b.exercise.name_es) : b.exercise.name_es;
    return nameA.localeCompare(nameB, lang);
  });

  return scored.slice(0, limit);
}
