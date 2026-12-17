import { useFocusEffect, useRouter } from 'expo-router';
import {
  AlertTriangle,
  Calendar,
  Check,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { importDatabaseBackup } from '@/db/repositories/backupRepository';
import { listExercises } from '@/db/repositories/exerciseRepository';
import {
  getRoutineWithExercises,
  listRoutines,
  type RoutineSummary,
} from '@/db/repositories/routineRepository';
import {
  countStagnatedLinearExercises,
  discardSession,
  getActiveSession,
  listRecentSessionEnergyLevels,
  listSessionsInRange,
  startFreeSession,
  startSessionFromRoutine,
  type ActiveSessionSummary,
  type CalendarSessionItem,
} from '@/db/repositories/workoutRepository';
import {
  formatDayNames,
  getDayLetter,
  getIsoWeekday,
  getWeekRange,
  toDateKey,
} from '@/domain/calendar';
import {
  adaptRoutineForCheckin,
  type EnergyLevel,
} from '@/domain/checkin';
import { checkDeloadAdvisory } from '@/domain/progression';
import { buildDemoBackupPayload } from '@/domain/demoData';
import { useTranslation } from '@/i18n/useTranslation';
import { useSettingsStore } from '@/store/settingsStore';
import { confirmAction, showAlert } from '@/utils/confirm';

type RoutineDetail = NonNullable<ReturnType<typeof getRoutineWithExercises>>;

export default function RoutinesHomeScreen() {
  const router = useRouter();
  const { lang, t, exerciseName } = useTranslation();
  const settings = useSettingsStore((s) => s.settings);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const [activeSession, setActiveSession] = useState<ActiveSessionSummary | null>(null);
  const [routines, setRoutines] = useState<RoutineSummary[]>([]);
  const [weekSessions, setWeekSessions] = useState<CalendarSessionItem[]>([]);
  const [deloadNote, setDeloadNote] = useState<string | null>(null);

  // Modal de Check-in diario
  const [checkinRoutine, setCheckinRoutine] = useState<RoutineDetail | null>(null);
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>(3);
  const [availableMinutes, setAvailableMinutes] = useState<number>(60);

  const today = useMemo(() => new Date(), []);
  const todayIso = getIsoWeekday(today);
  const { startMs, endMs } = useMemo(() => getWeekRange(today), [today]);

  const refresh = useCallback(() => {
    setActiveSession(getActiveSession());
    setRoutines(listRoutines());
    setWeekSessions(listSessionsInRange(startMs, endMs));
    setDeloadNote(
      checkDeloadAdvisory(
        listRecentSessionEnergyLevels(5),
        countStagnatedLinearExercises(),
        lang
      )
    );
  }, [startMs, endMs, lang]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const exerciseMetaMap = useMemo(() => {
    const map = new Map<string, { mechanic: 'compound' | 'isolation' | null; tracking_type: 'weight_reps' | 'bodyweight_reps' | 'assisted_bodyweight' | 'duration'; category: string }>();
    for (const ex of listExercises(true)) {
      map.set(ex.id, {
        mechanic: ex.mechanic,
        tracking_type: ex.tracking_type,
        category: ex.category,
      });
    }
    return map;
  }, []);

  const checkinPreview = useMemo(() => {
    if (!checkinRoutine) return null;
    const inputs = checkinRoutine.items.map((it) => {
      const meta = exerciseMetaMap.get(it.exercise_id);
      return {
        exercise_id: it.exercise_id,
        exercise_name: it.exercise_name,
        exercise_name_es: it.exercise_name_es,
        target_sets: it.target_sets,
        target_reps_min: it.target_reps_min,
        rest_seconds: it.rest_seconds,
        mechanic: meta?.mechanic ?? null,
        tracking_type: meta?.tracking_type ?? 'weight_reps',
        category: meta?.category ?? 'strength',
      };
    });
    return adaptRoutineForCheckin(inputs, { energyLevel, availableMinutes, lang });
  }, [checkinRoutine, energyLevel, availableMinutes, exerciseMetaMap, lang]);

  const handleStartRoutine = (routineId: string) => {
    if (activeSession) {
      showAlert(
        t('home.activeSessionBadge'),
        lang === 'en'
          ? `You already have "${activeSession.name}" in progress. Resume or discard it before starting another.`
          : `Ya tienes "${activeSession.name}" sin finalizar. Reanúdala o descártala antes de iniciar otra.`
      );
      return;
    }
    const detail = getRoutineWithExercises(routineId);
    if (!detail) {
      const sessionId = startSessionFromRoutine(routineId);
      router.push(`/workout/${sessionId}`);
      return;
    }
    setEnergyLevel(3);
    setAvailableMinutes(detail.estimated_minutes || 60);
    setCheckinRoutine(detail);
  };

  const handleConfirmCheckin = (applyAdaptation: boolean) => {
    if (!checkinRoutine) return;
    const rId = checkinRoutine.id;
    const adaptedItems =
      applyAdaptation && checkinPreview
        ? checkinPreview.items.map((it) => ({
            exercise_id: it.exercise_id,
            target_sets: it.target_sets,
            rest_seconds: it.rest_seconds,
            omittedByTime: it.omittedByTime,
          }))
        : undefined;

    const sessionId = startSessionFromRoutine(rId, {
      energyLevel: applyAdaptation ? energyLevel : null,
      availableMinutes: applyAdaptation ? availableMinutes : null,
      adaptedItems,
    });
    setCheckinRoutine(null);
    router.push(`/workout/${sessionId}`);
  };

  const handleStartFree = () => {
    if (activeSession) {
      router.push(`/workout/${activeSession.id}`);
      return;
    }
    const sessionId = startFreeSession(t('home.freeWorkout'));
    router.push(`/workout/${sessionId}`);
  };

  const handleDiscardActive = () => {
    if (!activeSession) return;
    confirmAction(
      t('workout.discardTitle'),
      lang === 'en'
        ? `Are you sure you want to discard "${activeSession.name}"?`
        : `¿Seguro que quieres descartar "${activeSession.name}"?`,
      () => {
        discardSession(activeSession.id);
        refresh();
      },
      t('workout.discardConfirm')
    );
  };

  const handleLoadDemoData = () => {
    const payload = buildDemoBackupPayload({
      language: lang,
      currentSettings: {
        weight_unit: settings.weight_unit,
        language: settings.language,
        default_rest_seconds: settings.default_rest_seconds,
        recovery_factor: settings.recovery_factor,
        current_bodyweight_kg: settings.current_bodyweight_kg,
        body_map_gender: settings.body_map_gender,
        available_equipment: JSON.stringify(settings.available_equipment),
        rest_sound_enabled: settings.rest_sound_enabled ? 1 : 0,
        rest_vibration_enabled: settings.rest_vibration_enabled ? 1 : 0,
      },
    });
    try {
      importDatabaseBackup(payload);
      loadSettings();
      refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showAlert(lang === 'en' ? 'Demo load failed' : 'Error al cargar demo', msg);
    }
  };

  const completedWeekdays = new Set(
    weekSessions.map((s) => getIsoWeekday(new Date(s.finished_at)))
  );
  const scheduledWeekdays = new Set(routines.flatMap((r) => r.scheduled_days));
  const todayRoutines = routines.filter((r) => r.scheduled_days.includes(todayIso));

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="mb-4 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-zinc-50">{t('tabs.routines')}</Text>
            <Text className="text-xs text-zinc-400">
              {t('home.subtitle')}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/calendar')}
            className="flex-row items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2"
          >
            <Calendar color="#10B981" size={16} />
            <Text className="text-xs font-bold text-zinc-200">{t('tabs.calendar')}</Text>
          </Pressable>
        </View>

        {/* Tira semanal L M X J V S D */}
        <Pressable
          onPress={() => router.push('/(tabs)/calendar')}
          className="mb-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-3.5"
        >
          <View className="flex-row items-center justify-between">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              const isToday = d === todayIso;
              const isDone = completedWeekdays.has(d);
              const isPlanned = scheduledWeekdays.has(d);
              return (
                <View key={d} className="items-center gap-1.5">
                  <Text
                    className={`text-[11px] font-bold ${
                      isToday ? 'text-emerald-400' : 'text-zinc-400'
                    }`}
                  >
                    {getDayLetter(d, lang)}
                  </Text>
                  <View
                    className={`h-8 w-8 items-center justify-center rounded-full ${
                      isDone
                        ? 'bg-emerald-600'
                        : isToday
                          ? 'border-2 border-emerald-500 bg-emerald-500/15'
                          : isPlanned
                            ? 'border border-emerald-500/50 bg-zinc-800'
                            : 'bg-zinc-800'
                    }`}
                  >
                    {isDone ? (
                      <Check color="#FFFFFF" size={15} />
                    ) : (
                      <View
                        className={`h-2 w-2 rounded-full ${
                          isPlanned ? 'bg-emerald-500' : 'bg-transparent'
                        }`}
                      />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </Pressable>

        {deloadNote && (
          <View className="mb-4 flex-row items-start gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5">
            <AlertTriangle color="#FBBF24" size={18} />
            <Text className="flex-1 text-xs leading-4 text-amber-200">
              {deloadNote}
            </Text>
          </View>
        )}

        {activeSession && (
          <View className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
            <Text className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {t('home.activeSessionBadge')}
            </Text>
            <Text className="mt-1 text-lg font-bold text-zinc-100">
              {activeSession.name}
            </Text>
            <View className="mt-3 flex-row gap-2">
              <Pressable
                onPress={() => router.push(`/workout/${activeSession.id}`)}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 active:bg-emerald-700"
              >
                <RotateCcw color="#FFFFFF" size={18} />
                <Text className="font-bold text-white">{t('home.resume')}</Text>
              </Pressable>
              <Pressable
                onPress={handleDiscardActive}
                accessibilityRole="button"
                accessibilityLabel={
                  lang === 'en'
                    ? 'Discard active session'
                    : 'Descartar sesión activa'
                }
                className="flex-row items-center justify-center rounded-xl bg-zinc-800 px-4 py-3"
              >
                <Trash2 color="#EF4444" size={18} />
              </Pressable>
            </View>
          </View>
        )}

        {/* Rutina programada para hoy */}
        {todayRoutines.length > 0 && (
          <View className="mb-4 rounded-2xl border border-emerald-500/30 bg-zinc-900 p-4">
            <Text className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {t('home.todayPlan')} ({toDateKey(today)})
            </Text>
            {todayRoutines.map((tr) => (
              <View key={tr.id} className="mt-2 flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-lg font-bold text-zinc-100">{tr.name}</Text>
                  <Text className="text-xs text-zinc-400">
                    {t('calendar.exercisesCount', { count: tr.exercise_count })} • ~{tr.estimated_minutes} {t('common.min')}
                  </Text>
                </View>
                <Pressable
                  onPress={() => handleStartRoutine(tr.id)}
                  className="flex-row items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-3 active:bg-emerald-700"
                >
                  <Play color="#FFFFFF" size={16} />
                  <Text className="font-bold text-white">{t('common.start')}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {/* Acceso a Planes Predefinidos y Asistente por Objetivo */}
        <Pressable
          onPress={() => router.push('/plans')}
          className="mb-4 flex-row items-center justify-between rounded-2xl border border-emerald-500/30 bg-zinc-900 p-4"
        >
          <View className="flex-1 pr-3">
            <View className="flex-row items-center gap-1.5">
              <Sparkles color="#10B981" size={16} />
              <Text className="text-sm font-bold text-emerald-400">
                {t('home.plansBtn')}
              </Text>
            </View>
            <Text className="mt-1 text-xs text-zinc-300">
              {lang === 'en'
                ? 'Choose a predefined plan or build a custom one (strength + aerobic).'
                : 'Elige un plan predefinido o crea uno a medida (fuerza + aeróbico).'}
            </Text>
          </View>
          <View className="rounded-xl bg-emerald-600 px-3 py-2">
            <Text className="text-xs font-bold text-white">{t('home.explorePlans')}</Text>
          </View>
        </Pressable>

        {/* Lista de rutinas propias */}
        <View className="mb-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              {t('home.myRoutines', { count: routines.length })}
            </Text>
            <Pressable
              onPress={() => router.push('/routine/new')}
              className="flex-row items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 active:bg-emerald-700"
            >
              <Plus color="#FFFFFF" size={14} />
              <Text className="text-xs font-bold text-white">{t('home.newRoutineBtn')}</Text>
            </Pressable>
          </View>

          {routines.length === 0 ? (
            <View className="mt-3">
              <Text className="text-sm text-zinc-300">
                {t('home.emptyRoutinesBody')}
              </Text>
              {weekSessions.length === 0 && (
                <View className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                  <Text className="text-xs font-bold text-emerald-400">
                    {t('home.demoBannerTitle')}
                  </Text>
                  <Text className="mt-1 text-xs text-zinc-400">
                    {t('home.demoBannerDesc')}
                  </Text>
                  <Pressable
                    onPress={handleLoadDemoData}
                    className="mt-2.5 flex-row items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-600/20 py-2 active:bg-emerald-600/30"
                  >
                    <Sparkles color="#10B981" size={14} />
                    <Text className="text-xs font-bold text-emerald-300">
                      {t('home.demoBannerBtn')}
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          ) : (
            <View className="mt-3 gap-2.5">
              {routines.map((r) => (
                <View
                  key={r.id}
                  className="flex-row items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                >
                  <Pressable
                    onPress={() => router.push(`/routine/${r.id}`)}
                    className="flex-1 pr-3"
                  >
                    <Text className="text-base font-bold text-zinc-100">{r.name}</Text>
                    <Text className="mt-0.5 text-xs text-zinc-400">
                      {t('calendar.exercisesCount', { count: r.exercise_count })} • ~{r.estimated_minutes} {t('common.min')} •{' '}
                      <Text className="text-emerald-400">
                        {formatDayNames(r.scheduled_days, lang)}
                      </Text>
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleStartRoutine(r.id)}
                    className="flex-row items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 active:bg-emerald-700"
                  >
                    <Play color="#FFFFFF" size={15} />
                    <Text className="text-xs font-bold text-white">{t('common.start')}</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        <Pressable
          onPress={handleStartFree}
          className="mb-4 flex-row items-center justify-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-800 py-3.5 active:bg-zinc-700"
        >
          <Plus color="#10B981" size={18} />
          <Text className="text-sm font-bold text-zinc-100">
            {t('home.freeWorkout')}
          </Text>
        </Pressable>

        <View className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3.5">
          <Text className="text-xs leading-5 text-zinc-400">
            {lang === 'en'
              ? 'Informational sports guide (strength & aerobic). Does not replace medical or physiotherapy advice.'
              : 'Guía deportiva orientativa (fuerza y aeróbico). No sustituye valoración médica ni kinesiológica.'}
          </Text>
        </View>
      </ScrollView>

      {/* Modal de Check-in Diario */}
      <Modal visible={checkinRoutine !== null} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/75">
          <View className="rounded-t-3xl border-t border-zinc-800 bg-zinc-900 p-5">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {t('home.checkinTitle')}
                </Text>
                <Text className="text-lg font-bold text-zinc-100" numberOfLines={1}>
                  {checkinRoutine?.name}
                </Text>
              </View>
              <Pressable
                onPress={() => setCheckinRoutine(null)}
                accessibilityRole="button"
                accessibilityLabel={lang === 'en' ? 'Close' : 'Cerrar'}
              >
                <X color="#A1A1AA" size={22} />
              </Pressable>
            </View>

            <Text className="mt-4 text-xs font-bold uppercase tracking-wider text-zinc-400">
              {t('home.checkinEnergy')}
            </Text>
            <View className="mt-2 flex-row gap-2">
              {(
                [
                  [1, lang === 'en' ? '1 Very low' : '1 Muy baja'],
                  [2, lang === 'en' ? '2 Low' : '2 Baja'],
                  [3, lang === 'en' ? '3 Normal' : '3 Normal'],
                  [4, lang === 'en' ? '4 High' : '4 Alta'],
                  [5, lang === 'en' ? '5 Peak' : '5 Tope'],
                ] as const
              ).map(([lvl, lbl]) => (
                <Pressable
                  key={lvl}
                  onPress={() => setEnergyLevel(lvl)}
                  className={`flex-1 rounded-xl py-2 ${
                    energyLevel === lvl ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-center text-[11px] font-bold ${
                      energyLevel === lvl ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {lbl}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mt-4 text-xs font-bold uppercase tracking-wider text-zinc-400">
              {t('home.checkinMinutes')}
            </Text>
            <View className="mt-2 flex-row gap-2">
              {[25, 40, 60, 75, 90].map((mins) => (
                <Pressable
                  key={mins}
                  onPress={() => setAvailableMinutes(mins)}
                  className={`flex-1 rounded-xl py-2 ${
                    availableMinutes === mins ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-center text-xs font-bold ${
                      availableMinutes === mins ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {mins}m
                  </Text>
                </Pressable>
              ))}
            </View>

            {checkinPreview && (
              <View className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                <Text className="text-xs font-bold text-emerald-400">
                  {checkinPreview.energyNote}
                </Text>
                <Text className="mt-1 text-xs text-zinc-400">
                  {lang === 'en' ? 'Est. duration' : 'Duración estimada'}: ~{checkinPreview.estimatedMinutes} {t('common.min')}
                  {checkinPreview.restTrimmed ? ` • ${t('home.checkinRestTrimmed')}` : ''}
                  {checkinPreview.omittedCount > 0
                    ? ` • ${t('home.checkinOmitted', { count: checkinPreview.omittedCount })}`
                    : ''}
                </Text>
                <View className="mt-2 gap-1">
                  {checkinPreview.items.map((it) => (
                    <Text
                      key={it.exercise_id}
                      className={`text-xs ${
                        it.omittedByTime
                          ? 'text-zinc-500 line-through'
                          : 'text-zinc-300'
                      }`}
                    >
                      • {exerciseName({ name: it.exercise_name, name_es: it.exercise_name_es })}: {it.target_sets} {t('common.sets')}
                      {it.omittedByTime ? (lang === 'en' ? ' (skipped today)' : ' (omitido hoy)') : ''}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            <View className="mt-4 gap-2">
              <Pressable
                onPress={() => handleConfirmCheckin(true)}
                className="rounded-2xl bg-emerald-600 py-3.5 active:bg-emerald-700"
              >
                <Text className="text-center text-base font-bold text-white">
                  {t('home.checkinStartAdapted')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => handleConfirmCheckin(false)}
                className="rounded-2xl border border-zinc-700 bg-zinc-800 py-3"
              >
                <Text className="text-center text-sm font-semibold text-zinc-300">
                  {t('home.checkinStartOriginal')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
