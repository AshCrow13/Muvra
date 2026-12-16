import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowDown, ArrowLeft, ArrowUp, Play, Plus, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { listExercises, type ExerciseModel } from '@/db/repositories/exerciseRepository';
import {
  deleteRoutine,
  getRoutineWithExercises,
  saveRoutine,
} from '@/db/repositories/routineRepository';
import {
  getActiveSession,
  startSessionFromRoutine,
} from '@/db/repositories/workoutRepository';
import { getDayLetter } from '@/domain/calendar';
import { matchesExerciseQuery } from '@/domain/search';
import {
  assignSupersetLabels,
  normalizeSupersetGroups,
  toggleSupersetWithNext,
} from '@/domain/supersets';
import type { ProgressionRule, TrackingType } from '@/domain/types';
import { useTranslation } from '@/i18n/useTranslation';
import { confirmAction, showAlert } from '@/utils/confirm';

interface DraftRoutineItem {
  exercise_id: string;
  exercise_name?: string;
  exercise_name_es: string;
  superset_group: string | null;
  tracking_type: TrackingType;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number;
  rest_seconds: number;
  progression_rule: ProgressionRule;
  weight_increment_kg: number;
}

export default function RoutineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const isNew = !id || id === 'new';
  const { lang, t, exerciseName, equipmentLabel } = useTranslation();
  const isEn = lang === 'en';

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('60');
  const [scheduledDays, setScheduledDays] = useState<number[]>([]);
  const [items, setItems] = useState<DraftRoutineItem[]>([]);
  const [catalog, setCatalog] = useState<ExerciseModel[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadedCatalog = listExercises();
    setCatalog(loadedCatalog);
    if (!isNew && id) {
      const existing = getRoutineWithExercises(id);
      if (existing) {
        const trackingByExId = new Map(
          loadedCatalog.map((c) => [c.id, c.tracking_type])
        );
        setName(existing.name);
        setDescription(existing.description ?? '');
        setEstimatedMinutes(String(existing.estimated_minutes));
        setScheduledDays(existing.scheduled_days ?? []);
        setItems(
          existing.items.map((it) => ({
            exercise_id: it.exercise_id,
            exercise_name: it.exercise_name,
            exercise_name_es: it.exercise_name_es,
            superset_group: it.superset_group ?? null,
            tracking_type: trackingByExId.get(it.exercise_id) ?? 'weight_reps',
            target_sets: it.target_sets,
            target_reps_min: it.target_reps_min,
            target_reps_max: it.target_reps_max,
            rest_seconds: it.rest_seconds,
            progression_rule: it.progression_rule,
            weight_increment_kg: it.weight_increment_kg,
          }))
        );
      }
    }
  }, [id, isNew]);

  const handleAddExercise = (ex: ExerciseModel) => {
    const isDuration = ex.tracking_type === 'duration';
    const isCardio = ex.category === 'cardio';
    setItems((prev) => [
      ...prev,
      {
        exercise_id: ex.id,
        exercise_name: ex.name,
        exercise_name_es: ex.name_es,
        superset_group: null,
        tracking_type: ex.tracking_type,
        target_sets: isDuration ? (isCardio ? 1 : 2) : 3,
        target_reps_min: isDuration ? (isCardio ? 1200 : 45) : 8,
        target_reps_max: isDuration ? (isCardio ? 1200 : 60) : 12,
        rest_seconds: ex.default_rest_seconds,
        progression_rule: isDuration ? 'none' : 'double',
        weight_increment_kg: ex.default_weight_increment_kg,
      },
    ]);
    setPickerOpen(false);
    setSearch('');
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setItems(copy);
  };

  const handleSave = (): string | null => {
    if (!name.trim()) {
      showAlert(t('common.error'), t('routine.nameRequired'));
      return null;
    }
    const mins = Math.max(10, Number.parseInt(estimatedMinutes, 10) || 60);
    const savedId = saveRoutine({
      id: isNew ? undefined : id,
      name: name.trim(),
      description: description.trim() || null,
      estimated_minutes: mins,
      scheduled_days: scheduledDays,
      items,
    });
    return savedId;
  };

  const handleSaveAndBack = () => {
    const savedId = handleSave();
    if (savedId) router.back();
  };

  const handleStartNow = () => {
    const savedId = handleSave();
    if (!savedId) return;
    const active = getActiveSession();
    if (active) {
      showAlert(
        t('home.activeSessionBadge'),
        isEn
          ? `Routine saved. You already have "${active.name}" in progress; resume or discard it before starting another.`
          : `Rutina guardada. Ya tienes "${active.name}" sin finalizar; reanúdala o descártala antes de iniciar otra.`
      );
      return;
    }
    const sessionId = startSessionFromRoutine(savedId);
    router.replace(`/workout/${sessionId}`);
  };

  const handleDelete = () => {
    if (isNew || !id) return;
    confirmAction(
      t('home.deleteRoutineTitle'),
      isEn ? `Delete "${name}"?` : `¿Eliminar "${name}"?`,
      () => {
        deleteRoutine(id);
        router.back();
      },
      t('common.delete')
    );
  };

  const filteredCatalog = catalog.filter((ex) => matchesExerciseQuery(ex, search));

  const toggleDay = (d: number) => {
    setScheduledDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => a - b)
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <View className="flex-row items-center justify-between px-4 py-3">
        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={lang === 'en' ? 'Go back' : 'Volver'}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-2"
          >
            <ArrowLeft color="#A1A1AA" size={20} />
          </Pressable>
          <Text className="text-xl font-bold text-zinc-50">
            {isNew ? t('routine.newTitle') : t('routine.editTitle')}
          </Text>
        </View>
        {!isNew && (
          <Pressable
            onPress={handleDelete}
            accessibilityRole="button"
            accessibilityLabel={lang === 'en' ? 'Delete routine' : 'Eliminar rutina'}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-2"
          >
            <Trash2 color="#EF4444" size={20} />
          </Pressable>
        )}
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-semibold text-zinc-400">{t('routine.nameLabel')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('routine.namePlaceholder')}
            placeholderTextColor="#71717A"
            className="mt-1 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-base font-semibold text-zinc-100"
          />

          <View className="mt-3 flex-row gap-3">
            <View className="flex-1">
              <Text className="text-xs font-semibold text-zinc-400">
                {t('routine.minutesLabel')}
              </Text>
              <TextInput
                value={estimatedMinutes}
                onChangeText={setEstimatedMinutes}
                keyboardType="number-pad"
                className="mt-1 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100"
              />
            </View>
          </View>

          <Text className="mt-3 text-xs font-semibold text-zinc-400">
            {t('routine.daysLabel')}
          </Text>
          <View className="mt-2 flex-row justify-between gap-1">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              const active = scheduledDays.includes(d);
              return (
                <Pressable
                  key={d}
                  onPress={() => toggleDay(d)}
                  className={`h-9 flex-1 items-center justify-center rounded-xl ${
                    active ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {getDayLetter(d, lang)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="mt-4 flex-row items-center justify-between">
          <Text className="text-sm font-bold uppercase tracking-wider text-zinc-400">
            {t('routine.exercisesTitle', { count: items.length })}
          </Text>
          <Pressable
            onPress={() => setPickerOpen(true)}
            className="flex-row items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 active:bg-emerald-700"
          >
            <Plus color="#FFFFFF" size={16} />
            <Text className="text-xs font-bold text-white">{t('common.add')}</Text>
          </Pressable>
        </View>

        <View className="mt-3 gap-3">
          {(() => {
            const supersetLabels = assignSupersetLabels(items);
            return items.map((item, idx) => {
              const ssLabel = supersetLabels[idx];
              const isLinkedWithNext =
                idx < items.length - 1 &&
                Boolean(item.superset_group) &&
                item.superset_group === items[idx + 1]?.superset_group;
              return (
                <View
                  key={`${item.exercise_id}-${idx}`}
                  className={`rounded-2xl border border-zinc-800 bg-zinc-900 p-4 ${
                    ssLabel ? 'border-l-4 border-l-emerald-500' : ''
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 flex-row items-center gap-2 pr-2">
                      {ssLabel && (
                        <View className="rounded-md bg-emerald-500/20 px-2 py-0.5">
                          <Text className="text-xs font-extrabold text-emerald-400">
                            {ssLabel}
                          </Text>
                        </View>
                      )}
                      <Text className="flex-1 text-base font-bold text-zinc-100">
                        {idx + 1}. {exerciseName({ name: item.exercise_name, name_es: item.exercise_name_es })}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-1">
                      <Pressable
                        onPress={() => moveItem(idx, -1)}
                        accessibilityRole="button"
                        accessibilityLabel={
                          lang === 'en' ? 'Move exercise up' : 'Subir ejercicio'
                        }
                        className="rounded-lg bg-zinc-800 p-1.5"
                      >
                        <ArrowUp color="#A1A1AA" size={16} />
                      </Pressable>
                      <Pressable
                        onPress={() => moveItem(idx, 1)}
                        accessibilityRole="button"
                        accessibilityLabel={
                          lang === 'en' ? 'Move exercise down' : 'Bajar ejercicio'
                        }
                        className="rounded-lg bg-zinc-800 p-1.5"
                      >
                        <ArrowDown color="#A1A1AA" size={16} />
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setItems((prev) =>
                            normalizeSupersetGroups(prev.filter((_, i) => i !== idx))
                          )
                        }
                        accessibilityRole="button"
                        accessibilityLabel={
                          lang === 'en' ? 'Remove exercise' : 'Quitar ejercicio'
                        }
                        className="rounded-lg bg-zinc-800 p-1.5"
                      >
                        <Trash2 color="#EF4444" size={16} />
                      </Pressable>
                    </View>
                  </View>

              <View className="mt-3 flex-row gap-2">
                <View className="flex-1">
                  <Text className="text-[11px] text-zinc-400">{t('routine.setsLabel')}</Text>
                  <TextInput
                    value={String(item.target_sets)}
                    keyboardType="number-pad"
                    onChangeText={(v) => {
                      const n = Math.max(1, Number.parseInt(v, 10) || 1);
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, target_sets: n } : x))
                      );
                    }}
                    className="mt-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-center text-zinc-100"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[11px] text-zinc-400">
                    {item.tracking_type === 'duration' ? t('routine.durMinLabel') : t('routine.repsMinLabel')}
                  </Text>
                  <TextInput
                    value={String(item.target_reps_min)}
                    keyboardType="number-pad"
                    onChangeText={(v) => {
                      const n = Math.max(1, Number.parseInt(v, 10) || 1);
                      setItems((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, target_reps_min: n } : x
                        )
                      );
                    }}
                    className="mt-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-center text-zinc-100"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[11px] text-zinc-400">
                    {item.tracking_type === 'duration' ? t('routine.durMaxLabel') : t('routine.repsMaxLabel')}
                  </Text>
                  <TextInput
                    value={String(item.target_reps_max)}
                    keyboardType="number-pad"
                    onChangeText={(v) => {
                      const n = Math.max(1, Number.parseInt(v, 10) || 1);
                      setItems((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, target_reps_max: n } : x
                        )
                      );
                    }}
                    className="mt-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-center text-zinc-100"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[11px] text-zinc-400">{t('routine.restLabel')}</Text>
                  <TextInput
                    value={String(item.rest_seconds)}
                    keyboardType="number-pad"
                    onChangeText={(v) => {
                      const n = Math.max(15, Number.parseInt(v, 10) || 60);
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, rest_seconds: n } : x))
                      );
                    }}
                    className="mt-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-center text-zinc-100"
                  />
                </View>
              </View>
              {idx < items.length - 1 && (
                <Pressable
                  onPress={() => setItems((prev) => toggleSupersetWithNext(prev, idx))}
                  className="mt-2.5 self-start rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1"
                >
                  <Text className="text-[11px] font-semibold text-emerald-400">
                    {isLinkedWithNext
                      ? `⛓ ${t('routine.supersetUnlink')}`
                      : `+ ${t('routine.supersetLink')}`}
                  </Text>
                </Pressable>
              )}
            </View>
          );
          });
          })()}
        </View>

        <View className="mt-6 gap-3">
          <Pressable
            onPress={handleSaveAndBack}
            className="rounded-2xl border border-zinc-700 bg-zinc-800 py-4 active:bg-zinc-700"
          >
            <Text className="text-center text-base font-bold text-zinc-100">
              {t('routine.saveBtn')}
            </Text>
          </Pressable>
          <Pressable
            onPress={handleStartNow}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 active:bg-emerald-700"
          >
            <Play color="#FFFFFF" size={18} />
            <Text className="text-base font-bold text-white">
              {isEn ? 'Save & start workout' : 'Guardar e iniciar entrenamiento'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal visible={pickerOpen} animationType="slide">
        <SafeAreaView className="flex-1 bg-zinc-950">
          <View className="flex-row items-center justify-between px-4 py-3">
            <Text className="text-lg font-bold text-zinc-100">
              {t('routine.pickerTitle')}
            </Text>
            <Pressable onPress={() => setPickerOpen(false)}>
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
                onPress={() => handleAddExercise(ex)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-3.5"
              >
                <Text className="text-base font-bold text-zinc-100">
                  {exerciseName(ex)}
                </Text>
                <Text className="text-xs text-zinc-400">
                  {equipmentLabel(ex.equipment)} • {ex.default_rest_seconds}s {t('common.rest')}
                </Text>
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
