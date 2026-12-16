import exercisesSeed from '@/data/exercises.seed.json';
import musclesSeed from '@/data/muscles.seed.json';
import type {
  AppLanguage,
  BodyMapGender,
  ExerciseForce,
  ExerciseLevel,
  ExerciseMechanic,
  LoadInputMode,
  MovementPattern,
  MuscleRole,
  ProgressionRule,
  SetType,
  TrackingType,
  WeightUnit,
} from '@/domain/types';

export interface WebMuscleRow {
  id: string;
  name_es: string;
  svg_slug: string;
  base_recovery_hours: number;
}

export interface WebExerciseRow {
  id: string;
  name: string;
  name_es: string;
  force: ExerciseForce | null;
  level: ExerciseLevel;
  mechanic: ExerciseMechanic | null;
  equipment: string | null;
  category: string;
  tracking_type: TrackingType;
  movement_pattern: MovementPattern;
  load_input_mode: LoadInputMode;
  instructions: string[];
  common_mistakes: string[];
  images: string[];
  default_rest_seconds: number;
  default_weight_increment_kg: number;
  fatigue_multiplier: number;
  is_custom: boolean;
  is_archived: boolean;
  muscles: {
    muscle_id: string;
    role: MuscleRole;
    activation_factor: number;
  }[];
}

export interface WebRoutineRow {
  id: string;
  name: string;
  description: string | null;
  estimated_minutes: number;
  scheduled_days: number[];
  sort_order: number;
  created_at: number;
  updated_at: number;
  items: {
    id: string;
    exercise_id: string;
    sort_order: number;
    superset_group: string | null;
    target_sets: number;
    target_reps_min: number;
    target_reps_max: number;
    rest_seconds: number;
    progression_rule: ProgressionRule;
    weight_increment_kg: number;
    notes: string | null;
  }[];
}

export interface WebSetRow {
  id: string;
  workout_exercise_id: string;
  exercise_id: string;
  set_number: number;
  set_type: SetType;
  weight_kg: number | null;
  reps: number | null;
  rir: number | null;
  duration_seconds: number | null;
  is_completed: boolean;
  completed_at: number | null;
}

export interface WebWorkoutExerciseRow {
  id: string;
  session_id: string;
  exercise_id: string;
  substituted_from_id: string | null;
  sort_order: number;
  superset_group: string | null;
  notes: string | null;
  sets: WebSetRow[];
}

export interface WebSessionRow {
  id: string;
  routine_id: string | null;
  name: string;
  started_at: number;
  finished_at: number | null;
  energy_level?: number | null;
  available_minutes?: number | null;
  notes: string | null;
  items: WebWorkoutExerciseRow[];
}

export interface WebSettingsRow {
  id: number;
  weight_unit: WeightUnit;
  language: AppLanguage;
  default_rest_seconds: number;
  recovery_factor: number;
  current_bodyweight_kg: number | null;
  body_map_gender: BodyMapGender;
  available_equipment: string[];
  rest_sound_enabled: boolean;
  rest_vibration_enabled: boolean;
  catalog_seed_version: number;
}

interface WebPersistedState {
  settings: WebSettingsRow;
  customExercises: WebExerciseRow[];
  routines: WebRoutineRow[];
  sessions: WebSessionRow[];
}

const STORAGE_KEY = 'muvra_web_v1';
const LEGACY_STORAGE_KEY = 'proyecto7_web_preview_v1';

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getStorage(): StorageLike | null {
  const g = globalThis as unknown as { localStorage?: StorageLike };
  return g.localStorage ?? null;
}

let initialized = false;
let state: WebPersistedState = {
  settings: {
    id: 1,
    weight_unit: 'kg',
    language: 'es',
    default_rest_seconds: 90,
    recovery_factor: 1.0,
    current_bodyweight_kg: null,
    body_map_gender: 'male',
    available_equipment: [],
    rest_sound_enabled: true,
    rest_vibration_enabled: true,
    catalog_seed_version: 1,
  },
  customExercises: [],
  routines: [],
  sessions: [],
};

export function initWebStore(): void {
  if (initialized) return;
  initialized = true;
  const storage = getStorage();
  if (!storage) return;
  try {
    const raw = storage.getItem(STORAGE_KEY) ?? storage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WebPersistedState>;
      if (parsed.settings) {
        state.settings = { ...state.settings, ...parsed.settings };
        state.settings.language = state.settings.language === 'en' ? 'en' : 'es';
      }
      if (Array.isArray(parsed.customExercises)) state.customExercises = parsed.customExercises;
      if (Array.isArray(parsed.routines)) state.routines = parsed.routines;
      if (Array.isArray(parsed.sessions)) state.sessions = parsed.sessions;
    }
  } catch {
    // Usar estado inicial limpio si localStorage está corrupto.
  }
}

export function persistWebStore(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar errores de cuota en modo privado.
  }
}

export function getWebState(): WebPersistedState {
  initWebStore();
  return state;
}

export function getWebMuscles(): WebMuscleRow[] {
  return musclesSeed as WebMuscleRow[];
}

export function getWebSeedExercises(): WebExerciseRow[] {
  return (exercisesSeed as Omit<WebExerciseRow, 'is_custom' | 'is_archived'>[]).map(
    (e) => ({
      ...e,
      is_custom: false,
      is_archived: false,
    })
  );
}
