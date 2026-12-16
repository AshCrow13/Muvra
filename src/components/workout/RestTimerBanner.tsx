import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatCountdown } from '@/domain/restTimer';
import { useTranslation } from '@/i18n/useTranslation';
import { useRestTimerStore } from '@/store/restTimerStore';

export function RestTimerBanner() {
  const { t } = useTranslation();
  const restEndsAt = useRestTimerStore((s) => s.restEndsAt);
  const remainingSeconds = useRestTimerStore((s) => s.remainingSeconds);
  const exerciseLabel = useRestTimerStore((s) => s.exerciseLabel);
  const adjustRest = useRestTimerStore((s) => s.adjustRest);
  const skipRest = useRestTimerStore((s) => s.skipRest);
  const syncNow = useRestTimerStore((s) => s.syncNow);

  useEffect(() => {
    if (restEndsAt === null) return;
    syncNow();
    const id = setInterval(() => {
      syncNow();
    }, 300);
    return () => clearInterval(id);
  }, [restEndsAt, syncNow]);

  if (restEndsAt === null) return null;

  return (
    <View className="border-t border-emerald-500/40 bg-zinc-900 px-4 py-3">
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {t('workout.timerResting')}{exerciseLabel ? ` • ${exerciseLabel}` : ''}
          </Text>
          <Text className="text-2xl font-bold text-zinc-50">
            {formatCountdown(remainingSeconds)}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={() => void adjustRest(-15)}
            className="rounded-xl bg-zinc-800 px-3 py-2.5 active:bg-zinc-700"
          >
            <Text className="text-sm font-semibold text-zinc-200">-15s</Text>
          </Pressable>
          <Pressable
            onPress={() => void adjustRest(15)}
            className="rounded-xl bg-zinc-800 px-3 py-2.5 active:bg-zinc-700"
          >
            <Text className="text-sm font-semibold text-zinc-200">+15s</Text>
          </Pressable>
          <Pressable
            onPress={() => void skipRest()}
            className="rounded-xl bg-emerald-600 px-3.5 py-2.5 active:bg-emerald-700"
          >
            <Text className="text-sm font-semibold text-white">{t('workout.timerSkip')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
