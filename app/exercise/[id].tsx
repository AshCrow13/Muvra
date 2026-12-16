import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SimpleLineChart, type LineChartDatum } from '@/components/charts/SimpleLineChart';
import { ExerciseVisualCard } from '@/components/workout/ExerciseVisualCard';
import { getExerciseById, type ExerciseModel } from '@/db/repositories/exerciseRepository';
import {
  getExerciseHistory,
  type ExerciseHistoryEntry,
} from '@/db/repositories/workoutRepository';
import { estimateOneRepMax } from '@/domain/oneRepMax';
import { formatWeight, getLoadUnitLabel, toDisplayWeight } from '@/domain/units';
import { useTranslation } from '@/i18n/useTranslation';
import { useSettingsStore } from '@/store/settingsStore';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const settings = useSettingsStore((s) => s.settings);
  const { lang, t, exerciseName, muscleName } = useTranslation();
  const [exercise, setExercise] = useState<ExerciseModel | null>(null);
  const [history, setHistory] = useState<ExerciseHistoryEntry[]>([]);
  const [tab, setTab] = useState<'technique' | 'history'>('technique');

  useEffect(() => {
    if (!id) return;
    setExercise(getExerciseById(id));
    setHistory(getExerciseHistory(id, 25));
  }, [id]);

  const chartData: LineChartDatum[] = useMemo(() => {
    if (!exercise || history.length === 0) return [];
    const bySession = new Map<string, { label: string; ts: number; val: number }>();
    for (const h of history) {
      const val =
        exercise.tracking_type === 'duration'
          ? h.duration_seconds ?? 0
          : (() => {
              const e = estimateOneRepMax({
                trackingType: exercise.tracking_type,
                weightKg: h.weight_kg,
                reps: h.reps,
                bodyweightKg: settings.current_bodyweight_kg,
              });
              return e !== null ? toDisplayWeight(e, settings.weight_unit) ?? e : 0;
            })();
      if (val <= 0) continue;
      const prev = bySession.get(h.session_id);
      if (!prev || val > prev.val) {
        bySession.set(h.session_id, {
          label: new Date(h.completed_at).toLocaleDateString(
            lang === 'en' ? 'en-US' : 'es-ES',
            {
              day: '2-digit',
              month: 'short',
            }
          ),
          ts: h.completed_at,
          val,
        });
      }
    }
    return Array.from(bySession.values())
      .sort((a, b) => a.ts - b.ts)
      .slice(-8)
      .map((p) => ({ label: p.label, value: p.val }));
  }, [exercise, history, settings.current_bodyweight_kg, settings.weight_unit]);

  if (!exercise) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-zinc-950">
        <Text className="text-zinc-400">{t('exercise.notFound')}</Text>
      </SafeAreaView>
    );
  }

  const primary = exercise.muscles
    .filter((m) => m.role === 'primary')
    .map((m) => muscleName(m.muscle_id, m.muscle_name_es.split('/')[0].trim()))
    .join(', ');
  const secondary = exercise.muscles
    .filter((m) => m.role === 'secondary')
    .map((m) => muscleName(m.muscle_id, m.muscle_name_es.split('/')[0].trim()))
    .join(', ');

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <View className="flex-row items-center gap-3 px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-2"
        >
          <ArrowLeft color="#A1A1AA" size={20} />
        </Pressable>
        <View className="flex-1">
          <Text className="text-lg font-bold text-zinc-50">{exerciseName(exercise)}</Text>
          <Text className="text-xs text-zinc-400">
            {primary} •{' '}
            {getLoadUnitLabel(
              settings.weight_unit,
              exercise.load_input_mode,
              exercise.equipment,
              lang
            )}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <ExerciseVisualCard
          exerciseId={exercise.id}
          movementPattern={exercise.movement_pattern}
        />

        <View className="mt-4 flex-row rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <Pressable
            onPress={() => setTab('technique')}
            className={`flex-1 rounded-lg py-2 ${
              tab === 'technique' ? 'bg-emerald-600' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                tab === 'technique' ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {lang === 'en' ? 'Technique' : 'Técnica'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('history')}
            className={`flex-1 rounded-lg py-2 ${
              tab === 'history' ? 'bg-emerald-600' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                tab === 'history' ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {lang === 'en' ? `History (${history.length})` : `Historial (${history.length})`}
            </Text>
          </Pressable>
        </View>

        {tab === 'technique' ? (
          <View className="mt-4 gap-4">
            <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
              <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                {lang === 'en' ? 'Muscles involved' : 'Músculos involucrados'}
              </Text>
              <Text className="mt-2 text-sm text-zinc-200">
                <Text className="font-bold text-zinc-100">{t('exercise.primaryMuscles')}: </Text>
                {primary}
              </Text>
              {secondary.length > 0 && (
                <Text className="mt-1 text-sm text-zinc-300">
                  <Text className="font-bold text-zinc-200">{t('exercise.secondaryMuscles')}: </Text>
                  {secondary}
                </Text>
              )}
            </View>

            <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
              <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                {t('exercise.instructions')}
              </Text>
              {lang === 'en' && exercise.instructions.length > 0 && (
                <Text className="mt-1.5 text-xs italic text-zinc-400">
                  {t('exercise.cuesEsNote')}
                </Text>
              )}
              <View className="mt-2 gap-2">
                {exercise.instructions.map((step, i) => (
                  <Text key={i} className="text-sm leading-5 text-zinc-200">
                    <Text className="font-bold text-emerald-400">{i + 1}. </Text>
                    {step}
                  </Text>
                ))}
              </View>
            </View>

            {exercise.common_mistakes.length > 0 && (
              <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
                <Text className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {t('exercise.mistakes')}
                </Text>
                <View className="mt-2 gap-2">
                  {exercise.common_mistakes.map((item, i) => (
                    <Text key={i} className="text-sm leading-5 text-zinc-200">
                      • {item}
                    </Text>
                  ))}
                </View>
              </View>
            )}
          </View>
        ) : (
          <View className="mt-4 gap-4">
            {chartData.length >= 2 && (
              <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
                <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  {exercise.tracking_type === 'duration'
                    ? lang === 'en'
                      ? 'Max duration trend (s)'
                      : 'Tendencia de duración máxima (s)'
                    : lang === 'en'
                      ? `Estimated 1RM trend (${settings.weight_unit})`
                      : `Tendencia de 1RM estimado (${settings.weight_unit})`}
                </Text>
                <View className="mt-2">
                  <SimpleLineChart
                    data={chartData}
                    unitLabel={
                      exercise.tracking_type === 'duration'
                        ? 's'
                        : settings.weight_unit
                    }
                  />
                </View>
              </View>
            )}

            <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
              {history.length === 0 ? (
              <Text className="text-sm text-zinc-400">
                {lang === 'en'
                  ? 'No logged sets for this exercise yet.'
                  : 'Aún no hay series registradas para este ejercicio.'}
              </Text>
            ) : (
              <View className="gap-2.5">
                {history.map((h, i) => {
                  const e1rm = estimateOneRepMax({
                    trackingType: exercise.tracking_type,
                    weightKg: h.weight_kg,
                    reps: h.reps,
                    bodyweightKg: settings.current_bodyweight_kg,
                  });
                  const date = new Date(h.completed_at).toLocaleDateString(
                    lang === 'en' ? 'en-US' : 'es-ES',
                    {
                      day: '2-digit',
                      month: 'short',
                    }
                  );
                  return (
                    <View
                      key={i}
                      className="flex-row items-center justify-between border-b border-zinc-800 pb-2"
                    >
                      <View>
                        <Text className="text-sm font-semibold text-zinc-100">
                          {exercise.tracking_type === 'duration'
                            ? `${h.duration_seconds ?? 0} s`
                            : `${formatWeight(h.weight_kg, settings.weight_unit)} × ${h.reps ?? 0}`}
                        </Text>
                        <Text className="text-xs text-zinc-400">
                          {date} • {h.session_name}
                        </Text>
                      </View>
                      {e1rm !== null && (
                        <Text className="text-xs font-bold text-emerald-400">
                          1RM ~{formatWeight(e1rm, settings.weight_unit)}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
