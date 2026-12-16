import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import {
  adjustRestEndsAt,
  computeRemainingSeconds,
  computeRestEndsAt,
} from '@/domain/restTimer';
import {
  cancelRestNotification,
  scheduleRestNotification,
} from '@/services/notifications';
import { useSettingsStore } from './settingsStore';

interface RestTimerState {
  restEndsAt: number | null;
  totalSeconds: number;
  remainingSeconds: number;
  notificationId: string | null;
  exerciseLabel: string | null;
  startRest: (seconds: number, exerciseLabel?: string | null) => Promise<void>;
  adjustRest: (deltaSeconds: number) => Promise<void>;
  skipRest: () => Promise<void>;
  syncNow: () => void;
}

export const useRestTimerStore = create<RestTimerState>((set, get) => ({
  restEndsAt: null,
  totalSeconds: 0,
  remainingSeconds: 0,
  notificationId: null,
  exerciseLabel: null,

  startRest: async (seconds, exerciseLabel = null) => {
    const prevId = get().notificationId;
    await cancelRestNotification(prevId);

    const safeSeconds = Math.max(5, Math.round(seconds));
    const endsAt = computeRestEndsAt(Date.now(), safeSeconds);
    const { settings } = useSettingsStore.getState();

    set({
      restEndsAt: endsAt,
      totalSeconds: safeSeconds,
      remainingSeconds: safeSeconds,
      notificationId: null,
      exerciseLabel,
    });

    const newId = await scheduleRestNotification(endsAt, {
      sound: settings.rest_sound_enabled,
      exerciseLabel,
      lang: settings.language,
    });

    if (get().restEndsAt === endsAt) {
      set({ notificationId: newId });
    } else if (newId) {
      await cancelRestNotification(newId);
    }
  },

  adjustRest: async (deltaSeconds) => {
    const { restEndsAt, notificationId, exerciseLabel, totalSeconds } = get();
    if (restEndsAt === null) return;

    await cancelRestNotification(notificationId);
    const now = Date.now();
    const nextEndsAt = adjustRestEndsAt(restEndsAt, deltaSeconds, now);

    if (nextEndsAt === null) {
      set({
        restEndsAt: null,
        totalSeconds: 0,
        remainingSeconds: 0,
        notificationId: null,
        exerciseLabel: null,
      });
      return;
    }

    const remaining = computeRemainingSeconds(nextEndsAt, now);
    const { settings } = useSettingsStore.getState();

    set({
      restEndsAt: nextEndsAt,
      totalSeconds: Math.max(totalSeconds, remaining),
      remainingSeconds: remaining,
      notificationId: null,
    });

    const newId = await scheduleRestNotification(nextEndsAt, {
      sound: settings.rest_sound_enabled,
      exerciseLabel,
      lang: settings.language,
    });

    if (get().restEndsAt === nextEndsAt) {
      set({ notificationId: newId });
    } else if (newId) {
      await cancelRestNotification(newId);
    }
  },

  skipRest: async () => {
    const { notificationId } = get();
    await cancelRestNotification(notificationId);
    set({
      restEndsAt: null,
      totalSeconds: 0,
      remainingSeconds: 0,
      notificationId: null,
      exerciseLabel: null,
    });
  },

  syncNow: () => {
    const { restEndsAt } = get();
    if (restEndsAt === null) return;

    const remaining = computeRemainingSeconds(restEndsAt, Date.now());
    if (remaining <= 0) {
      const { settings } = useSettingsStore.getState();
      if (settings.rest_vibration_enabled) {
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        ).catch(() => {});
      }
      set({
        restEndsAt: null,
        totalSeconds: 0,
        remainingSeconds: 0,
        notificationId: null,
        exerciseLabel: null,
      });
      return;
    }

    set({ remainingSeconds: remaining });
  },
}));
