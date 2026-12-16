import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronRight, Plus, Search, X } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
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
import {
  createCustomExercise,
  listExercises,
  listMuscles,
  type ExerciseModel,
} from '@/db/repositories/exerciseRepository';
import { listRoutines, type RoutineSummary } from '@/db/repositories/routineRepository';
import { matchesExerciseQuery } from '@/domain/search';
import type { MovementPattern, TrackingType } from '@/domain/types';
import { useTranslation } from '@/i18n/useTranslation';

export default function LibraryScreen() {
  const router = useRouter();
  const { lang, t, exerciseName, muscleName, equipmentLabel, trackingTypeLabel } =
    useTranslation();
  const [tab, setTab] = useState<'routines' | 'exercises'>('exercises');
  const [routines, setRoutines] = useState<RoutineSummary[]>([]);
  const [exercises, setExercises] = useState<ExerciseModel[]>([]);
  const [muscles, setMuscles] = useState<{ id: string; name_es: string }[]>([]);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'strength' | 'cardio' | 'stretching'
  >('all');
  const [selectedMuscle, setSelectedMuscle] = useState<string>('all');
  const [selectedEquipment, setSelectedEquipment] = useState<string>('all');

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState('chest');
  const [customEquipment, setCustomEquipment] = useState('dumbbell');
  const [customTracking, setCustomTracking] = useState<TrackingType>('weight_reps');

  const refresh = useCallback(() => {
    setRoutines(listRoutines());
    setExercises(listExercises());
    setMuscles(listMuscles());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const equipmentList = useMemo(() => {
    const set = new Set<string>();
    exercises.forEach((e) => {
      if (e.equipment) set.add(e.equipment);
    });
    return Array.from(set).sort();
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    return exercises.filter((ex) => {
      if (!matchesExerciseQuery(ex, query)) return false;
      if (selectedCategory === 'cardio' && ex.category !== 'cardio') return false;
      if (selectedCategory === 'stretching' && ex.category !== 'stretching') return false;
      if (
        selectedCategory === 'strength' &&
        (ex.category === 'cardio' || ex.category === 'stretching')
      ) {
        return false;
      }
      if (
        selectedMuscle !== 'all' &&
        !ex.muscles.some((m) => m.muscle_id === selectedMuscle)
      ) {
        return false;
      }
      if (selectedEquipment !== 'all' && ex.equipment !== selectedEquipment) {
        return false;
      }
      return true;
    });
  }, [exercises, query, selectedCategory, selectedMuscle, selectedEquipment]);

  const handleCreateCustom = () => {
    if (!customName.trim()) return;
    const patternMap: Record<string, MovementPattern> = {
      chest: 'push_horizontal',
      shoulders: 'push_vertical',
      lats: 'pull_vertical',
      'middle back': 'pull_horizontal',
      quadriceps: 'squat',
      hamstrings: 'hinge',
      glutes: 'hinge',
      abdominals: 'core',
    };
    createCustomExercise({
      name_es: customName.trim(),
      primary_muscle_id: customMuscle,
      equipment: customEquipment,
      tracking_type: customTracking,
      load_input_mode: customEquipment === 'dumbbell' ? 'per_dumbbell' : 'total',
      movement_pattern: patternMap[customMuscle] ?? 'isolation_upper',
    });
    setCustomName('');
    setShowCustomModal(false);
    refresh();
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <View className="px-4 pt-4">
        <Text className="text-2xl font-bold text-zinc-50">{t('library.title')}</Text>

        <View className="mt-3 flex-row rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <Pressable
            onPress={() => setTab('routines')}
            className={`flex-1 rounded-lg py-2 ${
              tab === 'routines' ? 'bg-emerald-600' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                tab === 'routines' ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {t('home.myRoutines', { count: routines.length })}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('exercises')}
            className={`flex-1 rounded-lg py-2 ${
              tab === 'exercises' ? 'bg-emerald-600' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                tab === 'exercises' ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {lang === 'en' ? `Exercises (${exercises.length})` : `Ejercicios (${exercises.length})`}
            </Text>
          </Pressable>
        </View>
      </View>

      {tab === 'routines' ? (
        <ScrollView className="mt-4 flex-1 px-4" contentContainerStyle={{ paddingBottom: 32 }}>
          <View className="mb-4 flex-row gap-2">
            <Pressable
              onPress={() => router.push('/routine/new')}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 active:bg-emerald-700"
            >
              <Plus color="#FFFFFF" size={18} />
              <Text className="font-bold text-white">{t('routine.newTitle')}</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/plans')}
              className="flex-1 flex-row items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-800 py-3.5"
            >
              <Text className="font-bold text-emerald-400">{t('home.explorePlans')}</Text>
            </Pressable>
          </View>

          {routines.length === 0 ? (
            <Text className="mt-4 text-center text-sm text-zinc-400">
              {t('home.emptyRoutinesBody')}
            </Text>
          ) : (
            <View className="gap-3">
              {routines.map((r) => (
                <Pressable
                  key={r.id}
                  onPress={() => router.push(`/routine/${r.id}`)}
                  className="flex-row items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <View className="flex-1">
                    <Text className="text-base font-bold text-zinc-100">{r.name}</Text>
                    <Text className="mt-0.5 text-xs text-zinc-400">
                      {t('calendar.exercisesCount', { count: r.exercise_count })} • ~{r.estimated_minutes} {t('common.min')}
                    </Text>
                  </View>
                  <ChevronRight color="#71717A" size={20} />
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        <View className="mt-3 flex-1 px-4">
          <View className="flex-row items-center rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2">
            <Search color="#71717A" size={18} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('library.searchPlaceholder')}
              placeholderTextColor="#71717A"
              className="ml-2 flex-1 text-sm text-zinc-100"
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery('')}
                accessibilityRole="button"
                accessibilityLabel={lang === 'en' ? 'Clear search' : 'Limpiar búsqueda'}
              >
                <X color="#71717A" size={16} />
              </Pressable>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-2.5 max-h-10"
            contentContainerStyle={{ gap: 8, alignItems: 'center' }}
          >
            {(
              [
                ['all', t('library.filterAll')],
                ['strength', t('library.filterStrength')],
                ['cardio', t('library.filterCardio')],
                ['stretching', t('library.filterMobility')],
              ] as const
            ).map(([cat, label]) => (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 ${
                  selectedCategory === cat ? 'bg-emerald-600' : 'bg-zinc-800'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    selectedCategory === cat ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-2 max-h-10"
            contentContainerStyle={{ gap: 6, alignItems: 'center' }}
          >
            <Pressable
              onPress={() => setSelectedMuscle('all')}
              className={`rounded-full px-3 py-1.5 ${
                selectedMuscle === 'all' ? 'bg-emerald-600' : 'bg-zinc-800'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  selectedMuscle === 'all' ? 'text-white' : 'text-zinc-300'
                }`}
              >
                {t('library.filterAll')}
              </Text>
            </Pressable>
            {muscles.map((m) => (
              <Pressable
                key={m.id}
                onPress={() => setSelectedMuscle(m.id)}
                className={`rounded-full px-3 py-1.5 ${
                  selectedMuscle === m.id ? 'bg-emerald-600' : 'bg-zinc-800'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    selectedMuscle === m.id ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {muscleName(m.id, m.name_es.split('/')[0].trim())}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-2 max-h-10"
            contentContainerStyle={{ gap: 6, alignItems: 'center' }}
          >
            <Pressable
              onPress={() => setSelectedEquipment('all')}
              className={`rounded-full border px-3 py-1 ${
                selectedEquipment === 'all'
                  ? 'border-emerald-500 bg-emerald-600/20'
                  : 'border-zinc-800 bg-zinc-900'
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  selectedEquipment === 'all' ? 'text-emerald-400' : 'text-zinc-300'
                }`}
              >
                {lang === 'en' ? 'All equipment' : 'Todo equipo'}
              </Text>
            </Pressable>
            {equipmentList.map((eq) => (
              <Pressable
                key={eq}
                onPress={() => setSelectedEquipment(eq)}
                className={`rounded-full border px-3 py-1 ${
                  selectedEquipment === eq
                    ? 'border-emerald-500 bg-emerald-600/20'
                    : 'border-zinc-800 bg-zinc-900'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    selectedEquipment === eq ? 'text-emerald-400' : 'text-zinc-300'
                  }`}
                >
                  {equipmentLabel(eq)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <FlatList
            data={filteredExercises}
            keyExtractor={(ex) => ex.id}
            className="mt-3 flex-1"
            contentContainerStyle={{ gap: 10, paddingBottom: 112 }}
            initialNumToRender={15}
            maxToRenderPerBatch={15}
            windowSize={7}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item: ex }) => {
              const primaryNames = ex.muscles
                .filter((m) => m.role === 'primary')
                .map((m) => muscleName(m.muscle_id, m.muscle_name_es.split('/')[0].trim()))
                .join(', ');
              return (
                <Pressable
                  onPress={() => router.push(`/exercise/${ex.id}`)}
                  className="flex-row items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-3.5"
                >
                  <View className="flex-1 pr-2">
                    <View className="flex-row items-center gap-2">
                      <Text className="flex-1 text-base font-bold text-zinc-100">
                        {exerciseName(ex)}
                      </Text>
                      {ex.is_custom && (
                        <View className="rounded-md bg-emerald-500/20 px-2 py-0.5">
                          <Text className="text-[10px] font-bold text-emerald-400">
                            {t('library.customBadge')}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="mt-0.5 text-xs text-zinc-400">
                      {primaryNames} • {equipmentLabel(ex.equipment)}
                    </Text>
                  </View>
                  <ChevronRight color="#71717A" size={18} />
                </Pressable>
              );
            }}
          />

          <Pressable
            onPress={() => setShowCustomModal(true)}
            className="absolute bottom-4 right-4 flex-row items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-3 shadow-lg active:bg-emerald-700"
          >
            <Plus color="#FFFFFF" size={18} />
            <Text className="font-bold text-white">{t('library.createTitle')}</Text>
          </Pressable>
        </View>
      )}

      <Modal visible={showCustomModal} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/75">
          <View className="rounded-t-3xl border-t border-zinc-800 bg-zinc-900 p-5">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-zinc-100">
                {t('library.createTitle')}
              </Text>
              <Pressable
                onPress={() => setShowCustomModal(false)}
                accessibilityRole="button"
                accessibilityLabel={lang === 'en' ? 'Close' : 'Cerrar'}
              >
                <X color="#A1A1AA" size={22} />
              </Pressable>
            </View>

            <Text className="mt-4 text-xs font-semibold text-zinc-400">
              {t('library.createNameEs')}
            </Text>
            <TextInput
              value={customName}
              onChangeText={setCustomName}
              placeholder={lang === 'en' ? 'e.g. Single-arm machine row' : 'Ej. Remo en máquina unilateral'}
              placeholderTextColor="#71717A"
              className="mt-1 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-zinc-100"
            />

            <Text className="mt-3 text-xs font-semibold text-zinc-400">
              {t('library.createPrimaryMuscle')}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mt-1.5"
              contentContainerStyle={{ gap: 6 }}
            >
              {muscles.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => setCustomMuscle(m.id)}
                  className={`rounded-full px-3 py-1.5 ${
                    customMuscle === m.id ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      customMuscle === m.id ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {muscleName(m.id, m.name_es.split('/')[0].trim())}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text className="mt-3 text-xs font-semibold text-zinc-400">
              {t('library.createTracking')}
            </Text>
            <View className="mt-1.5 flex-row flex-wrap gap-2">
              {(['weight_reps', 'bodyweight_reps', 'assisted_bodyweight', 'duration'] as const).map(
                (val) => (
                  <Pressable
                    key={val}
                    onPress={() => setCustomTracking(val)}
                    className={`rounded-xl px-3 py-2 ${
                      customTracking === val ? 'bg-emerald-600' : 'bg-zinc-800'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        customTracking === val ? 'text-white' : 'text-zinc-300'
                      }`}
                    >
                      {trackingTypeLabel(val)}
                    </Text>
                  </Pressable>
                )
              )}
            </View>

            <Text className="mt-3 text-xs font-semibold text-zinc-400">
              {t('library.createEquipment')}
            </Text>
            <View className="mt-1.5 flex-row flex-wrap gap-2">
              {[
                'dumbbell',
                'barbell',
                'machine',
                'cable',
                'kettlebells',
                'bands',
                'body only',
              ].map((eq) => (
                <Pressable
                  key={eq}
                  onPress={() => setCustomEquipment(eq)}
                  className={`rounded-xl px-3 py-1.5 ${
                    customEquipment === eq ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      customEquipment === eq ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {equipmentLabel(eq)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={handleCreateCustom}
              className="mt-5 rounded-2xl bg-emerald-600 py-3.5 active:bg-emerald-700"
            >
              <Text className="text-center text-base font-bold text-white">
                {t('common.save')}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
