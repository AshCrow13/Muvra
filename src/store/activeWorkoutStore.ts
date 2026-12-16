import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import {
  addExerciseToSession,
  addSet as repoAddSet,
  deleteSet as repoDeleteSet,
  discardSession as repoDiscardSession,
  finishSession as repoFinishSession,
  getLastCompletedSetsByExercise,
  getRecentWorkingSessionsByExercise,
  getSessionDetail,
  removeExerciseFromSession,
  substituteExerciseInSession,
  updateSet as repoUpdateSet,
  updateWorkoutExerciseSupersetGroups,
  type WorkoutSessionDetail,
  type WorkoutSetModel,
} from '@/db/repositories/workoutRepository';
import { toggleSupersetWithNext as computeToggledSuperset } from '@/domain/supersets';
import type { SetType } from '@/domain/types';
import { useRestTimerStore } from './restTimerStore';
import { useSettingsStore } from './settingsStore';

interface ActiveWorkoutState {
  session: WorkoutSessionDetail | null;
  previousByExerciseId: Record<string, WorkoutSetModel[]>;
  recentSessionsByExerciseId: Record<string, WorkoutSetModel[][]>;
  loadSession: (sessionId: string) => boolean;
  addExercise: (exerciseId: string) => void;
  removeExercise: (workoutExerciseId: string) => void;
  substituteExercise: (
    workoutExerciseId: string,
    newExerciseId: string,
    updateRoutineToo: boolean
  ) => void;
  toggleSupersetWithNext: (index: number) => void;
  addSet: (workoutExerciseId: string, exerciseId: string) => void;
  updateSetValues: (
    setId: string,
    patch: Partial<{
      set_type: SetType;
      weight_kg: number | null;
      reps: number | null;
      rir: number | null;
      duration_seconds: number | null;
    }>
  ) => void;
  toggleSetCompleted: (
    setId: string,
    restSeconds: number,
    exerciseLabel: string
  ) => void;
  deleteSet: (setId: string) => void;
  finishActiveSession: (notes?: string) => void;
  discardActiveSession: () => void;
}

export const useActiveWorkoutStore = create<ActiveWorkoutState>((set, get) => ({
  session: null,
  previousByExerciseId: {},
  recentSessionsByExerciseId: {},

  loadSession: (sessionId) => {
    const detail = getSessionDetail(sessionId);
    if (!detail) {
      set({
        session: null,
        previousByExerciseId: {},
        recentSessionsByExerciseId: {},
      });
      return false;
    }

    const prevMap: Record<string, WorkoutSetModel[]> = {};
    const recentMap: Record<string, WorkoutSetModel[][]> = {};
    for (const item of detail.items) {
      if (!prevMap[item.exercise_id]) {
        prevMap[item.exercise_id] = getLastCompletedSetsByExercise(
          item.exercise_id,
          detail.id
        );
      }
      if (!recentMap[item.exercise_id]) {
        recentMap[item.exercise_id] = getRecentWorkingSessionsByExercise(
          item.exercise_id,
          2,
          detail.id
        );
      }
    }

    set({
      session: detail,
      previousByExerciseId: prevMap,
      recentSessionsByExerciseId: recentMap,
    });
    return true;
  },

  addExercise: (exerciseId) => {
    const current = get().session;
    if (!current) return;
    addExerciseToSession(current.id, exerciseId);
    get().loadSession(current.id);
  },

  removeExercise: (workoutExerciseId) => {
    const current = get().session;
    if (!current) return;
    removeExerciseFromSession(workoutExerciseId);
    get().loadSession(current.id);
  },

  substituteExercise: (workoutExerciseId, newExerciseId, updateRoutineToo) => {
    const current = get().session;
    if (!current) return;
    substituteExerciseInSession(workoutExerciseId, newExerciseId, updateRoutineToo);
    get().loadSession(current.id);
  },

  toggleSupersetWithNext: (index) => {
    const current = get().session;
    if (!current) return;
    const nextItems = computeToggledSuperset(current.items, index);
    updateWorkoutExerciseSupersetGroups(
      nextItems.map((it) => ({ id: it.id, superset_group: it.superset_group }))
    );
    set({
      session: {
        ...current,
        items: nextItems,
      },
    });
  },

  addSet: (workoutExerciseId, exerciseId) => {
    const current = get().session;
    if (!current) return;
    repoAddSet(workoutExerciseId, exerciseId);
    get().loadSession(current.id);
  },

  updateSetValues: (setId, patch) => {
    const current = get().session;
    if (!current) return;
    repoUpdateSet(setId, patch);
    set({
      session: {
        ...current,
        items: current.items.map((item) => ({
          ...item,
          sets: item.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
        })),
      },
    });
  },

  toggleSetCompleted: (setId, restSeconds, exerciseLabel) => {
    const current = get().session;
    if (!current) return;

    let nextCompleted = false;
    let setType: SetType = 'working';

    for (const item of current.items) {
      const found = item.sets.find((s) => s.id === setId);
      if (found) {
        nextCompleted = !found.is_completed;
        setType = found.set_type;
        break;
      }
    }

    const completedAt = nextCompleted ? Date.now() : null;
    repoUpdateSet(setId, {
      is_completed: nextCompleted,
      completed_at: completedAt,
    });

    set({
      session: {
        ...current,
        items: current.items.map((item) => ({
          ...item,
          sets: item.sets.map((s) =>
            s.id === setId
              ? { ...s, is_completed: nextCompleted, completed_at: completedAt }
              : s
          ),
        })),
      },
    });

    if (nextCompleted) {
      const { settings } = useSettingsStore.getState();
      if (settings.rest_vibration_enabled) {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
          () => {}
        );
      }
      if (setType !== 'warmup') {
        const rest = restSeconds > 0 ? restSeconds : settings.default_rest_seconds;
        void useRestTimerStore.getState().startRest(rest, exerciseLabel);
      }
    }
  },

  deleteSet: (setId) => {
    const current = get().session;
    if (!current) return;
    repoDeleteSet(setId);
    get().loadSession(current.id);
  },

  finishActiveSession: (notes) => {
    const current = get().session;
    if (!current) return;
    repoFinishSession(current.id, notes);
    void useRestTimerStore.getState().skipRest();
    set({
      session: null,
      previousByExerciseId: {},
      recentSessionsByExerciseId: {},
    });
  },

  discardActiveSession: () => {
    const current = get().session;
    if (!current) return;
    repoDiscardSession(current.id);
    void useRestTimerStore.getState().skipRest();
    set({
      session: null,
      previousByExerciseId: {},
      recentSessionsByExerciseId: {},
    });
  },
}));
