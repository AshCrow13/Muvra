import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeftRight, Check, Info, Plus, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RestTimerBanner } from '@/components/workout/RestTimerBanner';
import { listExercises } from '@/db/repositories/exerciseRepository';
import { evaluateExerciseProgression } from '@/domain/progression';
import { formatCountdown } from '@/domain/restTimer';
import { matchesExerciseQuery } from '@/domain/search';
import {
  parseNonNegativeFloatInput,
  parseNonNegativeIntInput,
} from '@/domain/setInput';
import {
  getDiscomfortSafetyNote,
  rankExerciseSubstitutes,
} from '@/domain/substitution';
import { assignSupersetLabels } from '@/domain/supersets';
import type { SetType } from '@/domain/types';
import {
  fromDisplayWeight,
  getLoadUnitLabel,
  toDisplayWeight,
} from '@/domain/units';
import { useTranslation } from '@/i18n/useTranslation';
import { useActiveWorkoutStore } from '@/store/activeWorkoutStore';
import { useSettingsStore } from '@/store/settingsStore';
import { confirmAction } from '@/utils/confirm';

const SET_TYPE_BADGE: Record<SetType, string> = {
  warmup: 'W',
  working: '',
  dropset: 'D',
  failure: 'F',
};

const NEXT_SET_TYPE: Record<SetType, SetType> = {
  working: 'warmup',
  warmup: 'dropset',
  dropset: 'failure',
  failure: 'working',
};

export default function ActiveWorkoutScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const router = useRouter();
  const settings = useSettingsStore((s) => s.settings);
  const { lang, t, exerciseName, equipmentLabel } = useTranslation();
  const isEn = lang === 'en';

  const session = useActiveWorkoutStore((s) => s.session);
  const previousByExerciseId = useActiveWorkoutStore(
    (s) => s.previousByExerciseId
  );
  const recentSessionsByExerciseId = useActiveWorkoutStore(
    (s) => s.recentSessionsByExerciseId
  );
  const loadSession = useActiveWorkoutStore((s) => s.loadSession);
  const addExercise = useActiveWorkoutStore((s) => s.addExercise);
  const removeExercise = useActiveWorkoutStore((s) => s.removeExercise);
  const substituteExercise = useActiveWorkoutStore((s) => s.substituteExercise);
  const toggleSupersetWithNext = useActiveWorkoutStore(
    (s) => s.toggleSupersetWithNext
  );
  const addSet = useActiveWorkoutStore((s) => s.addSet);
  const updateSetValues = useActiveWorkoutStore((s) => s.updateSetValues);
  const toggleSetCompleted = useActiveWorkoutStore((s) => s.toggleSetCompleted);
  const deleteSet = useActiveWorkoutStore((s) => s.deleteSet);
  const finishActiveSession = useActiveWorkoutStore(
    (s) => s.finishActiveSession
  );

  const [elapsedSec, setElapsedSec] = useState(0);
  const [notFound, setNotFound] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const catalog = useMemo(() => listExercises(), []);

  // Modal de Sustitución Rápida
  const [subTarget, setSubTarget] = useState<{
    workoutExerciseId: string;
    exerciseId: string;
    exerciseName: string;
  } | null>(null);
  const [subReason, setSubReason] = useState<'busy' | 'discomfort'>('busy');
  const [updateRoutineToo, setUpdateRoutineToo] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      if (!sessionId) {
        setNotFound(true);
        return;
      }
      const found = loadSession(sessionId);
      setNotFound(!found);
    });
    return () => {
      cancelled = true;
    };
  }, [sessionId, loadSession]);

  useEffect(() => {
    if (!session) return;
    const update = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - session.started_at) / 1000)));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [session]);

  const substituteCandidates = useMemo(() => {
    if (!subTarget || !session) return [];
    const currentEx = catalog.find((c) => c.id === subTarget.exerciseId);
    if (!currentEx) return [];
    return rankExerciseSubstitutes(currentEx, catalog, {
      activeExerciseIds: session.items.map((i) => i.exercise_id),
      availableEquipment: settings.available_equipment,
      limit: 12,
      lang,
    });
  }, [subTarget, session, catalog, settings.available_equipment, lang]);

  if (!session) {
    if (notFound) {
      return (
        <SafeAreaView className="flex-1 items-center justify-center bg-zinc-950 px-6">
          <Text className="text-center text-lg font-bold text-zinc-100">
            {isEn ? 'Session not found' : 'Sesión no encontrada'}
          </Text>
          <Text className="mt-2 text-center text-sm text-zinc-400">
            {isEn
              ? 'This workout session no longer exists or was discarded.'
              : 'Esta sesión de entrenamiento ya no existe o fue descartada.'}
          </Text>
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            accessibilityRole="button"
            accessibilityLabel={isEn ? 'Back to routines' : 'Volver a rutinas'}
            className="mt-6 rounded-xl bg-emerald-600 px-5 py-3"
          >
            <Text className="text-sm font-bold text-white">
              {isEn ? 'Back to routines' : 'Volver a rutinas'}
            </Text>
          </Pressable>
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-zinc-950">
        <Text className="text-zinc-300">
          {isEn ? 'Loading session...' : 'Cargando sesión...'}
        </Text>
      </SafeAreaView>
    );
  }

  const handleFinish = () => {
    const pending = session.items.reduce(
      (acc, it) => acc + it.sets.filter((s) => !s.is_completed).length,
      0
    );
    const msg =
      pending > 0
        ? isEn
          ? `${pending} set(s) are still unchecked. Finish anyway?`
          : `Quedan ${pending} series sin marcar como completadas. ¿Finalizar de todos modos?`
        : isEn
          ? 'Finish and save this workout?'
          : '¿Finalizar y guardar este entrenamiento?';

    confirmAction(
      t('workout.finishTitle'),
      msg,
      () => {
        finishActiveSession();
        router.replace('/(tabs)/progress');
      },
      t('workout.finishBtn')
    );
  };

  const filteredCatalog = catalog.filter((ex) => matchesExerciseQuery(ex, search));

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <View className="flex-row items-center justify-between border-b border-zinc-800 px-4 py-3">
        <View className="flex-1 pr-3">
          <Text className="text-lg font-bold text-zinc-50" numberOfLines={1}>
            {session.name}
          </Text>
          <Text className="text-xs font-semibold text-zinc-400">
            {formatCountdown(elapsedSec)}
            {session.energy_level
              ? isEn
                ? ` • Energy ${session.energy_level}/5`
                : ` • Energía ${session.energy_level}/5`
              : ''}
          </Text>
        </View>
        <Pressable
          onPress={handleFinish}
          className="rounded-xl bg-emerald-600 px-4 py-2 active:bg-emerald-700"
        >
          <Text className="font-bold text-white">{t('workout.finishBtn')}</Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1 px-3 pt-3"
        contentContainerStyle={{ gap: 14, paddingBottom: 32 }}
      >
        {session.items.length === 0 && (
          <View className="rounded-2xl border border-dashed border-zinc-700 p-6">
            <Text className="text-center text-sm text-zinc-400">
              {isEn
                ? 'Empty free session. Add your first exercise below.'
                : 'Sesión libre vacía. Añade tu primer ejercicio abajo.'}
            </Text>
          </View>
        )}

        {(() => {
          const supersetLabels = assignSupersetLabels(session.items);
          return session.items.map((item, idx) => {
          const ssLabel = supersetLabels[idx];
          const isLinkedWithNext =
            idx < session.items.length - 1 &&
            Boolean(item.superset_group) &&
            item.superset_group === session.items[idx + 1]?.superset_group;
          const prevSets = previousByExerciseId[item.exercise_id] ?? [];
          const prevSummary =
            prevSets.length > 0
              ? prevSets
                  .map((p) => {
                    if (item.tracking_type === 'duration') {
                      return `${p.duration_seconds ?? 0}s`;
                    }
                    const disp = toDisplayWeight(p.weight_kg, settings.weight_unit);
                    return `${disp ?? 0}×${p.reps ?? 0}`;
                  })
                  .join(', ')
              : null;

          const progression = evaluateExerciseProgression({
            trackingType: item.tracking_type,
            rule: item.progression_rule,
            targetRepsMin: item.target_reps_min,
            targetRepsMax: item.target_reps_max,
            weightIncrementKg: item.weight_increment_kg,
            weightUnit: settings.weight_unit,
            recentSessions: recentSessionsByExerciseId[item.exercise_id] ?? [],
            lang,
          });

          const unitLabel = getLoadUnitLabel(
            settings.weight_unit,
            item.load_input_mode,
            item.exercise_equipment,
            lang
          );
          const itemDisplayName = exerciseName({
            name: item.exercise_name,
            name_es: item.exercise_name_es,
          });

          const badgeClass =
            progression.status === 'increase' ||
            progression.status === 'migrate_unassisted'
              ? 'border-emerald-500/40 bg-emerald-500/15'
              : progression.status === 'deload'
                ? 'border-amber-500/40 bg-amber-500/15'
                : 'border-zinc-700 bg-zinc-800';
          const badgeTextClass =
            progression.status === 'increase' ||
            progression.status === 'migrate_unassisted'
              ? 'text-emerald-400'
              : progression.status === 'deload'
                ? 'text-amber-300'
                : 'text-zinc-300';

          return (
            <View
              key={item.id}
              className={`rounded-2xl border border-zinc-800 bg-zinc-900 p-3.5 ${
                ssLabel ? 'border-l-4 border-l-emerald-500' : ''
              }`}
            >
              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={() => router.push(`/exercise/${item.exercise_id}`)}
                  className="flex-1 flex-row items-center gap-2 pr-2"
                >
                  {ssLabel && (
                    <View className="rounded-md bg-emerald-500/20 px-2 py-0.5">
                      <Text className="text-xs font-extrabold text-emerald-400">
                        {ssLabel}
                      </Text>
                    </View>
                  )}
                  <Text className="flex-1 text-base font-bold text-zinc-100">
                    {itemDisplayName}
                  </Text>
                  <Info color="#A1A1AA" size={16} />
                </Pressable>
                <View className="flex-row items-center gap-1.5">
                  <Pressable
                    onPress={() => {
                      setSubReason('busy');
                      setUpdateRoutineToo(false);
                      setSubTarget({
                        workoutExerciseId: item.id,
                        exerciseId: item.exercise_id,
                        exerciseName: itemDisplayName,
                      });
                    }}
                    accessibilityLabel={t('workout.subTitle')}
                    className="flex-row items-center gap-1 rounded-lg bg-zinc-800 px-2 py-1.5"
                  >
                    <ArrowLeftRight color="#10B981" size={14} />
                    <Text className="text-[11px] font-bold text-emerald-400">
                      {t('workout.substituteBtn')}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => removeExercise(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isEn ? 'Remove exercise' : 'Quitar ejercicio'
                    }
                    className="rounded-lg bg-zinc-800 p-1.5"
                  >
                    <Trash2 color="#EF4444" size={16} />
                  </Pressable>
                </View>
              </View>

              <View className="mt-1 flex-row flex-wrap items-center gap-2">
                <Text className="text-xs font-medium text-emerald-400">
                  {isEn ? 'Unit' : 'Unidad'}: {unitLabel}
                  {item.load_input_mode === 'per_side'
                    ? isEn
                      ? ' • ✓ log both sides'
                      : ' • ✓ registra ambos lados'
                    : ''}
                </Text>
                {prevSummary && (
                  <Text className="text-xs text-zinc-400">
                    • {isEn ? 'Previous' : 'Anterior'}: {prevSummary}
                  </Text>
                )}
              </View>

              {progression.status !== 'no_data' && (
                <View
                  className={`mt-2 self-start rounded-lg border px-2.5 py-1 ${badgeClass}`}
                >
                  <Text className={`text-[11px] font-bold ${badgeTextClass}`}>
                    {progression.badgeText}
                  </Text>
                </View>
              )}

              <View className="mt-3 flex-row items-center border-b border-zinc-800 pb-1.5">
                <Text className="w-10 text-center text-[11px] font-bold text-zinc-400">
                  {isEn ? 'Set' : 'Serie'}
                </Text>
                {item.tracking_type === 'duration' ? (
                  <Text className="flex-1 text-center text-[11px] font-bold text-zinc-400">
                    {isEn ? 'Seconds' : 'Segundos'}
                  </Text>
                ) : (
                  <>
                    <Text className="flex-1 text-center text-[11px] font-bold text-zinc-400">
                      {item.tracking_type === 'assisted_bodyweight'
                        ? t('workout.colAssist', { unit: settings.weight_unit })
                        : item.tracking_type === 'bodyweight_reps'
                          ? item.exercise_equipment === 'bands'
                            ? `Extra (${settings.weight_unit})`
                            : isEn
                              ? `Added (${settings.weight_unit})`
                              : `Lastre (${settings.weight_unit})`
                          : settings.weight_unit}
                    </Text>
                    <Text className="flex-1 text-center text-[11px] font-bold text-zinc-400">
                      {t('workout.colReps')}
                    </Text>
                  </>
                )}
                <Text className="w-12 text-center text-[11px] font-bold text-zinc-400">
                  {t('workout.colRir')}
                </Text>
                <Text className="w-12 text-center text-[11px] font-bold text-zinc-400">
                  ✓
                </Text>
              </View>

              <View className="mt-1 gap-2">
                {item.sets.map((s) => {
                  const dispWeight = toDisplayWeight(
                    s.weight_kg,
                    settings.weight_unit
                  );
                  const badge =
                    s.set_type === 'working'
                      ? String(s.set_number)
                      : SET_TYPE_BADGE[s.set_type];

                  return (
                    <View
                      key={s.id}
                      className={`flex-row items-center gap-1.5 rounded-xl px-1 py-1.5 ${
                        s.is_completed ? 'bg-emerald-500/15' : 'bg-zinc-800/60'
                      }`}
                    >
                      <Pressable
                        onPress={() =>
                          updateSetValues(s.id, {
                            set_type: NEXT_SET_TYPE[s.set_type],
                          })
                        }
                        onLongPress={() => deleteSet(s.id)}
                        className="h-9 w-9 items-center justify-center rounded-lg bg-zinc-800"
                      >
                        <Text className="text-xs font-bold text-zinc-200">
                          {badge}
                        </Text>
                      </Pressable>

                      {item.tracking_type === 'duration' ? (
                        <TextInput
                          key={`${s.id}-${item.exercise_id}-dur`}
                          defaultValue={
                            s.duration_seconds !== null
                              ? String(s.duration_seconds)
                              : ''
                          }
                          keyboardType="number-pad"
                          placeholder="45"
                          placeholderTextColor="#71717A"
                          onChangeText={(text) => {
                            const parsed = parseNonNegativeIntInput(text);
                            if (parsed !== undefined) {
                              updateSetValues(s.id, { duration_seconds: parsed });
                            }
                          }}
                          className="h-9 flex-1 rounded-lg bg-zinc-800 text-center text-sm font-bold text-zinc-100"
                        />
                      ) : (
                        <>
                          <TextInput
                            key={`${s.id}-${item.exercise_id}-w-${settings.weight_unit}`}
                            defaultValue={
                              dispWeight !== null ? String(dispWeight) : ''
                            }
                            keyboardType="decimal-pad"
                            placeholder="0"
                            placeholderTextColor="#71717A"
                            onChangeText={(text) => {
                              const parsed = parseNonNegativeFloatInput(text);
                              if (parsed === null) {
                                updateSetValues(s.id, { weight_kg: null });
                              } else if (parsed !== undefined) {
                                updateSetValues(s.id, {
                                  weight_kg: fromDisplayWeight(
                                    parsed,
                                    settings.weight_unit
                                  ),
                                });
                              }
                            }}
                            className="h-9 flex-1 rounded-lg bg-zinc-800 text-center text-sm font-bold text-zinc-100"
                          />
                          <TextInput
                            key={`${s.id}-${item.exercise_id}-r`}
                            defaultValue={s.reps !== null ? String(s.reps) : ''}
                            keyboardType="number-pad"
                            placeholder="10"
                            placeholderTextColor="#71717A"
                            onChangeText={(text) => {
                              const parsed = parseNonNegativeIntInput(text);
                              if (parsed !== undefined) {
                                updateSetValues(s.id, { reps: parsed });
                              }
                            }}
                            className="h-9 flex-1 rounded-lg bg-zinc-800 text-center text-sm font-bold text-zinc-100"
                          />
                        </>
                      )}

                      <Pressable
                        onPress={() => {
                          if (s.set_type === 'warmup') return;
                          const currentRir = s.rir ?? 2;
                          const nextRir = currentRir >= 4 ? 0 : currentRir + 1;
                          updateSetValues(s.id, { rir: nextRir });
                        }}
                        className="h-9 w-11 items-center justify-center rounded-lg bg-zinc-800"
                      >
                        <Text
                          className={`text-xs font-bold ${
                            s.set_type === 'warmup'
                              ? 'text-zinc-500'
                              : 'text-emerald-400'
                          }`}
                        >
                          {s.set_type === 'warmup'
                            ? '—'
                            : s.rir === null
                              ? '—'
                              : s.rir >= 4
                                ? '4+'
                                : String(s.rir)}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() =>
                          toggleSetCompleted(
                            s.id,
                            item.default_rest_seconds,
                            itemDisplayName
                          )
                        }
                        accessibilityRole="button"
                        accessibilityLabel={
                          s.is_completed
                            ? isEn
                              ? 'Mark set incomplete'
                              : 'Desmarcar serie completada'
                            : isEn
                              ? 'Complete set'
                              : 'Completar serie'
                        }
                        className={`h-9 w-11 items-center justify-center rounded-lg ${
                          s.is_completed ? 'bg-emerald-600' : 'bg-zinc-700'
                        }`}
                      >
                        <Check color="#FFFFFF" size={18} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>

              <View className="mt-2.5 flex-row gap-2">
                <Pressable
                  onPress={() => addSet(item.id, item.exercise_id)}
                  className="flex-1 flex-row items-center justify-center gap-1 rounded-xl bg-zinc-800 py-2"
                >
                  <Plus color="#D4D4D8" size={14} />
                  <Text className="text-xs font-bold text-zinc-300">
                    {t('workout.addSetBtn')}
                  </Text>
                </Pressable>
                {idx < session.items.length - 1 && (
                  <Pressable
                    onPress={() => toggleSupersetWithNext(idx)}
                    className="rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2"
                  >
                    <Text className="text-xs font-bold text-emerald-400">
                      {isLinkedWithNext
                        ? `⛓ ${t('routine.supersetUnlink')}`
                        : `+ ${t('routine.supersetLink')}`}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        });
        })()}

        <Pressable
          onPress={() => setPickerOpen(true)}
          className="flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5"
        >
          <Plus color="#FFFFFF" size={18} />
          <Text className="font-bold text-white">{t('workout.addExerciseBtn')}</Text>
        </Pressable>
      </ScrollView>

      <RestTimerBanner />

      {/* Modal Añadir ejercicio */}
      <Modal visible={pickerOpen} animationType="slide">
        <SafeAreaView className="flex-1 bg-zinc-950">
          <View className="flex-row items-center justify-between px-4 py-3">
            <Text className="text-lg font-bold text-zinc-100">
              {t('routine.pickerTitle')}
            </Text>
            <Pressable
              onPress={() => setPickerOpen(false)}
              accessibilityRole="button"
              accessibilityLabel={isEn ? 'Close' : 'Cerrar'}
            >
              <X color="#A1A1AA" size={24} />
            </Pressable>
          </View>
          <View className="px-4">
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={t('routine.pickerSearch')}
              placeholderTextColor="#71717A"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-zinc-100"
            />
          </View>
          <FlatList
            data={filteredCatalog}
            keyExtractor={(ex) => ex.id}
            className="mt-3 flex-1 px-4"
            contentContainerStyle={{ gap: 8, paddingBottom: 32 }}
            initialNumToRender={15}
            maxToRenderPerBatch={15}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item: ex }) => (
              <Pressable
                onPress={() => {
                  addExercise(ex.id);
                  setPickerOpen(false);
                  setSearch('');
                }}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-3.5"
              >
                <Text className="text-base font-bold text-zinc-100">
                  {exerciseName(ex)}
                </Text>
                <Text className="text-xs text-zinc-400">
                  {equipmentLabel(ex.equipment)}
                </Text>
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* Modal Sustitución Rápida */}
      <Modal visible={subTarget !== null} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/75">
          <View className="max-h-[82%] rounded-t-3xl border-t border-zinc-800 bg-zinc-900 p-5">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {t('workout.subTitle')}
                </Text>
                <Text className="text-base font-bold text-zinc-100" numberOfLines={1}>
                  {t('common.replace')}: {subTarget?.exerciseName}
                </Text>
              </View>
              <Pressable
                onPress={() => setSubTarget(null)}
                accessibilityRole="button"
                accessibilityLabel={isEn ? 'Close' : 'Cerrar'}
              >
                <X color="#A1A1AA" size={22} />
              </Pressable>
            </View>

            <View className="mt-3 flex-row gap-2">
              <Pressable
                onPress={() => setSubReason('busy')}
                className={`flex-1 rounded-xl py-2 ${
                  subReason === 'busy' ? 'bg-emerald-600' : 'bg-zinc-800'
                }`}
              >
                <Text
                  className={`text-center text-xs font-bold ${
                    subReason === 'busy' ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {t('workout.subReasonBusy')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setSubReason('discomfort')}
                className={`flex-1 rounded-xl py-2 ${
                  subReason === 'discomfort' ? 'bg-amber-600' : 'bg-zinc-800'
                }`}
              >
                <Text
                  className={`text-center text-xs font-bold ${
                    subReason === 'discomfort' ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {t('workout.subReasonDiscomfort')}
                </Text>
              </Pressable>
            </View>

            {subReason === 'discomfort' && (
              <View className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
                <Text className="text-xs leading-4 text-amber-200">
                  {getDiscomfortSafetyNote(lang)}
                </Text>
              </View>
            )}

            {session.routine_id && (
              <View className="mt-3 flex-row items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2">
                <Text className="text-xs font-semibold text-zinc-300">
                  {t('workout.subUpdateTemplate')}
                </Text>
                <Switch
                  value={updateRoutineToo}
                  onValueChange={setUpdateRoutineToo}
                  trackColor={{ true: '#10B981', false: '#3F3F46' }}
                />
              </View>
            )}

            <ScrollView
              className="mt-3"
              contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
            >
              {substituteCandidates.length === 0 ? (
                <Text className="py-4 text-center text-xs text-zinc-400">
                  {t('workout.subEmpty')}
                </Text>
              ) : (
                substituteCandidates.map((cand) => (
                  <Pressable
                    key={cand.exercise.id}
                    onPress={() => {
                      if (!subTarget) return;
                      substituteExercise(
                        subTarget.workoutExerciseId,
                        cand.exercise.id,
                        updateRoutineToo
                      );
                      setSubTarget(null);
                    }}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 active:bg-zinc-800"
                  >
                    <Text className="text-sm font-bold text-zinc-100">
                      {exerciseName(cand.exercise)}
                    </Text>
                    <Text className="mt-0.5 text-xs text-zinc-400">
                      {equipmentLabel(cand.exercise.equipment)} •{' '}
                      <Text className="text-emerald-400">
                        {cand.reasons.join(' • ')}
                      </Text>
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
