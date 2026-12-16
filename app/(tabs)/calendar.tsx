import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { listRoutines, type RoutineSummary } from '@/db/repositories/routineRepository';
import {
  getActiveSession,
  listSessionsInRange,
  startSessionFromRoutine,
  type CalendarSessionItem,
} from '@/db/repositories/workoutRepository';
import {
  buildMonthGrid,
  getDayLetter,
  getIsoWeekday,
  getMonthLabel,
  getMonthRange,
  getWeekRange,
  toDateKey,
} from '@/domain/calendar';
import { useTranslation } from '@/i18n/useTranslation';
import { showAlert } from '@/utils/confirm';

export default function CalendarScreen() {
  const router = useRouter();
  const { lang, t } = useTranslation();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedKey, setSelectedKey] = useState(toDateKey(now));
  const [routines, setRoutines] = useState<RoutineSummary[]>([]);
  const [monthSessions, setMonthSessions] = useState<CalendarSessionItem[]>([]);
  const [weekSessions, setWeekSessions] = useState<CalendarSessionItem[]>([]);

  const refresh = useCallback(() => {
    const mr = getMonthRange(year, month);
    const wr = getWeekRange(new Date());
    setRoutines(listRoutines());
    setMonthSessions(listSessionsInRange(mr.startMs, mr.endMs));
    setWeekSessions(listSessionsInRange(wr.startMs, wr.endMs));
  }, [year, month]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const grid = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, CalendarSessionItem[]>();
    for (const s of monthSessions) {
      const k = toDateKey(new Date(s.finished_at));
      const arr = map.get(k) ?? [];
      arr.push(s);
      map.set(k, arr);
    }
    return map;
  }, [monthSessions]);

  const scheduledWeekdays = useMemo(
    () => new Set(routines.flatMap((r) => r.scheduled_days)),
    [routines]
  );

  const selectedCell = grid.find((c) => c.dateKey === selectedKey) ?? grid[0];
  const selectedDone = sessionsByDate.get(selectedKey) ?? [];
  const selectedPlanned = routines.filter((r) =>
    r.scheduled_days.includes(selectedCell.isoWeekday)
  );

  const strengthDaysThisWeek = new Set(
    weekSessions
      .filter((s) => s.has_strength)
      .map((s) => toDateKey(new Date(s.finished_at)))
  ).size;
  const cardioMinutesThisWeek = weekSessions.reduce(
    (acc, s) => acc + s.cardio_minutes,
    0
  );

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-2xl font-bold text-zinc-50">{t('calendar.title')}</Text>
        <Text className="text-xs text-zinc-400">
          {t('calendar.subtitle')}
        </Text>

        {/* Resumen semanal OMS */}
        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {lang === 'en' ? 'Weekly Summary (WHO Guide)' : 'Resumen semanal (Guía OMS)'}
          </Text>
          <View className="mt-3 flex-row gap-3">
            <View className="flex-1 rounded-xl border border-zinc-800 bg-zinc-800/70 p-3">
              <Text className="text-xs text-zinc-400">
                {lang === 'en' ? 'Strength days' : 'Días de fuerza'}
              </Text>
              <Text className="mt-1 text-lg font-bold text-emerald-400">
                {strengthDaysThisWeek} / 2+ {lang === 'en' ? 'days' : 'días'}
              </Text>
            </View>
            <View className="flex-1 rounded-xl border border-zinc-800 bg-zinc-800/70 p-3">
              <Text className="text-xs text-zinc-400">
                {lang === 'en' ? 'Moderate aerobic' : 'Aeróbico moderado'}
              </Text>
              <Text className="mt-1 text-lg font-bold text-emerald-400">
                {cardioMinutesThisWeek} / 150 {t('common.min')}
              </Text>
            </View>
          </View>
        </View>

        {/* Grilla mensual */}
        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <View className="mb-3 flex-row items-center justify-between">
            <Pressable
              onPress={() => shiftMonth(-1)}
              accessibilityRole="button"
              accessibilityLabel={lang === 'en' ? 'Previous month' : 'Mes anterior'}
              className="rounded-xl bg-zinc-800 p-2 active:bg-zinc-700"
            >
              <ChevronLeft color="#A1A1AA" size={18} />
            </Pressable>
            <Text className="text-base font-bold text-zinc-100">
              {getMonthLabel(year, month, lang)}
            </Text>
            <Pressable
              onPress={() => shiftMonth(1)}
              accessibilityRole="button"
              accessibilityLabel={lang === 'en' ? 'Next month' : 'Mes siguiente'}
              className="rounded-xl bg-zinc-800 p-2 active:bg-zinc-700"
            >
              <ChevronRight color="#A1A1AA" size={18} />
            </Pressable>
          </View>

          <View className="mb-2 flex-row">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <Text
                key={d}
                className="flex-1 text-center text-xs font-bold text-zinc-500"
              >
                {getDayLetter(d, lang)}
              </Text>
            ))}
          </View>

          <View className="flex-row flex-wrap">
            {grid.map((cell) => {
              const isSelected = cell.dateKey === selectedKey;
              const done = sessionsByDate.has(cell.dateKey);
              const planned =
                cell.inCurrentMonth && scheduledWeekdays.has(cell.isoWeekday);

              return (
                <Pressable
                  key={cell.dateKey}
                  onPress={() => setSelectedKey(cell.dateKey)}
                  className="items-center justify-center py-1"
                  style={{ width: '14.2857%' }}
                >
                  <View
                    className={`h-9 w-9 items-center justify-center rounded-full ${
                      done
                        ? 'bg-emerald-600'
                        : isSelected
                          ? 'border-2 border-emerald-500 bg-emerald-500/15'
                          : planned
                            ? 'border border-emerald-500/50'
                            : ''
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        done
                          ? 'text-white'
                          : !cell.inCurrentMonth
                            ? 'text-zinc-600'
                            : isSelected
                              ? 'text-emerald-400'
                              : 'text-zinc-200'
                      }`}
                    >
                      {cell.dayOfMonth}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View className="mt-3 flex-row items-center justify-center gap-4">
            <View className="flex-row items-center gap-1.5">
              <View className="h-3 w-3 rounded-full bg-emerald-600" />
              <Text className="text-[11px] text-zinc-400">{t('calendar.legendCompleted')}</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <View className="h-3 w-3 rounded-full border border-emerald-500" />
              <Text className="text-[11px] text-zinc-400">{t('calendar.legendScheduled')}</Text>
            </View>
          </View>
        </View>

        {/* Detalle del día seleccionado */}
        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {selectedKey}
          </Text>

          {selectedDone.length === 0 && selectedPlanned.length === 0 ? (
            <Text className="mt-2 text-sm text-zinc-400">
              {t('calendar.dayDetailEmpty')}
            </Text>
          ) : (
            <View className="mt-3 gap-2.5">
              {selectedDone.map((s) => (
                <View
                  key={s.id}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3"
                >
                  <Text className="text-sm font-bold text-emerald-300">
                    ✓ {s.name}
                  </Text>
                  <Text className="text-xs text-zinc-300">
                    {s.completed_sets} {t('common.sets')}
                    {s.cardio_minutes > 0 ? ` • ${s.cardio_minutes} ${t('common.min')} cardio` : ''}
                  </Text>
                </View>
              ))}

              {selectedPlanned.map((r) => (
                <View
                  key={r.id}
                  className="flex-row items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                >
                  <View className="flex-1 pr-2">
                    <Text className="text-sm font-bold text-zinc-100">
                      {r.name}
                    </Text>
                    <Text className="text-xs text-zinc-400">
                      {t('calendar.exercisesCount', { count: r.exercise_count })} • ~{r.estimated_minutes} {t('common.min')}
                    </Text>
                  </View>
                  {getIsoWeekday(new Date()) === selectedCell.isoWeekday && (
                    <Pressable
                      onPress={() => {
                        const active = getActiveSession();
                        if (active) {
                          showAlert(
                            t('home.activeSessionBadge'),
                            lang === 'en'
                              ? `You already have "${active.name}" in progress. Resume or discard it from Routines first.`
                              : `Ya tienes "${active.name}" sin finalizar. Reanúdala o descártala desde Rutinas antes de iniciar otra.`
                          );
                          return;
                        }
                        const sid = startSessionFromRoutine(r.id);
                        router.push(`/workout/${sid}`);
                      }}
                      className="flex-row items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 active:bg-emerald-700"
                    >
                      <Play color="#FFFFFF" size={14} />
                      <Text className="text-xs font-bold text-white">{t('common.start')}</Text>
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
