import { useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { ExtendedBodyPart, Slug } from 'react-native-body-highlighter';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BodyMap } from '@/components/body-map/BodyMap';
import { SimpleBarChart, type BarChartDatum } from '@/components/charts/SimpleBarChart';
import { SimpleLineChart, type LineChartDatum } from '@/components/charts/SimpleLineChart';
import { listExercises, listMuscles } from '@/db/repositories/exerciseRepository';
import {
  getExerciseHistory,
  listCompletedSessions,
  listCompletedSetsForAnalytics,
  type CompletedSessionSummary,
} from '@/db/repositories/workoutRepository';
import {
  aggregateFatigueBySlug,
  aggregateVolumeBySlug,
  calculateMuscleFatigue,
  calculateWeeklyFractionalVolume,
  type AnalyticsSetRecord,
  type FatigueMuscleMeta,
  type VolumeBand,
} from '@/domain/fatigue';
import { estimateOneRepMax } from '@/domain/oneRepMax';
import { toDisplayWeight } from '@/domain/units';
import { useTranslation } from '@/i18n/useTranslation';
import { useSettingsStore } from '@/store/settingsStore';

const EXTRA_SLUG_ES: Record<string, string> = {
  deltoids: 'Hombros / Deltoides',
  abs: 'Abdomen / Core',
  obliques: 'Oblicuos',
  'upper-back': 'Espalda Alta (Dorsales + Media)',
  'lower-back': 'Espalda Baja / Lumbares',
  trapezius: 'Trapecio',
  gluteal: 'Glúteos / Abductores',
};

const EXTRA_SLUG_EN: Record<string, string> = {
  deltoids: 'Shoulders / Deltoids',
  abs: 'Abs / Core',
  obliques: 'Obliques',
  'upper-back': 'Upper Back (Lats + Mid Back)',
  'lower-back': 'Lower Back',
  trapezius: 'Traps',
  gluteal: 'Glutes / Abductors',
};

export default function ProgressScreen() {
  const settings = useSettingsStore((s) => s.settings);
  const { lang, t, exerciseName, muscleName } = useTranslation();
  const isEn = lang === 'en';
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [mapMode, setMapMode] = useState<'fatigue' | 'volume'>('fatigue');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);

  const volumeBandLabel: Record<VolumeBand, string> = {
    none: isEn ? 'No sets this week' : 'Sin series esta semana',
    low: isEn ? 'Low / Maintenance (<6)' : 'Bajo / Mantenimiento (<6)',
    base: isEn ? 'Base / Starter (6–9)' : 'Base / Iniciación (6–9)',
    optimal: isEn ? 'Optimal hypertrophy (10–20)' : 'Óptimo hipertrofia (10–20)',
    high: isEn ? 'High (>20)' : 'Alto (>20)',
  };

  const [muscles, setMuscles] = useState<FatigueMuscleMeta[]>([]);
  const [analyticsSets, setAnalyticsSets] = useState<AnalyticsSetRecord[]>([]);
  const [sessions, setSessions] = useState<CompletedSessionSummary[]>([]);

  useFocusEffect(
    useCallback(() => {
      const now = Date.now();
      setMuscles(listMuscles());
      setAnalyticsSets(listCompletedSetsForAnalytics(now - 28 * 24 * 3_600_000));
      setSessions(listCompletedSessions(20));
    }, [])
  );

  const fatigueResults = useMemo(
    () =>
      calculateMuscleFatigue(analyticsSets, muscles, {
        recoveryFactor: settings.recovery_factor,
      }),
    [analyticsSets, muscles, settings.recovery_factor]
  );

  const volumeResults = useMemo(
    () => calculateWeeklyFractionalVolume(analyticsSets, muscles),
    [analyticsSets, muscles]
  );

  const bodyMapData: ExtendedBodyPart[] = useMemo(() => {
    const summaries =
      mapMode === 'fatigue'
        ? aggregateFatigueBySlug(fatigueResults)
        : aggregateVolumeBySlug(volumeResults);
    return summaries.map((s) => ({
      slug: s.slug as Slug,
      intensity: s.intensity,
    }));
  }, [mapMode, fatigueResults, volumeResults]);

  const bodyMapColors =
    mapMode === 'fatigue'
      ? ['#10B981', '#EAB308', '#F97316', '#EF4444']
      : ['#52525B', '#059669', '#10B981', '#F59E0B'];

  const selectedMuscleDetails = useMemo(() => {
    if (!selectedSlug) return null;
    const fatMatches = fatigueResults.filter((m) => m.svg_slug === selectedSlug);
    const volMatches = volumeResults.filter((m) => m.svg_slug === selectedSlug);
    const defaultTitle = fatMatches[0]
      ? muscleName(fatMatches[0].muscle_id, fatMatches[0].name_es)
      : selectedSlug;
    return {
      title: (isEn ? EXTRA_SLUG_EN[selectedSlug] : EXTRA_SLUG_ES[selectedSlug]) ?? defaultTitle,
      fatMatches,
      volMatches,
    };
  }, [selectedSlug, fatigueResults, volumeResults, isEn, muscleName]);

  const [nowMs] = useState(() => Date.now());

  // Gráfico 1: Volumen total de series por semana (últimas 4 semanas)
  const weeklyBars: BarChartDatum[] = useMemo(() => {
    const weekMs = 7 * 24 * 3_600_000;
    const labels = isEn
      ? ['Wk -3', 'Wk -2', 'Wk -1', 'Current']
      : ['Sem -3', 'Sem -2', 'Sem -1', 'Actual'];
    return labels.map((label, idx) => {
      const offsetFromEnd = 3 - idx;
      const start = nowMs - (offsetFromEnd + 1) * weekMs;
      const end = nowMs - offsetFromEnd * weekMs;
      const count = analyticsSets.filter(
        (s) =>
          s.completed_at >= start &&
          s.completed_at < end &&
          s.set_type !== 'warmup' &&
          s.category !== 'cardio' &&
          s.category !== 'stretching'
      ).length;
      return { label, value: count };
    });
  }, [analyticsSets, isEn, nowMs]);

  // Ejercicios con historial para gráfico de 1RM
  const trackedExercises = useMemo(() => {
    const catalogMap = new Map(listExercises(true).map((e) => [e.id, e]));
    const map = new Map<string, string>();
    for (const s of analyticsSets) {
      if (s.tracking_type !== 'duration' && s.category !== 'cardio') {
        const catEx = catalogMap.get(s.exercise_id);
        map.set(
          s.exercise_id,
          catEx ? exerciseName(catEx) : s.exercise_name_es
        );
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [analyticsSets, exerciseName]);

  const activeChartExId = selectedExerciseId ?? trackedExercises[0]?.id ?? null;

  const oneRmSeries: LineChartDatum[] = useMemo(() => {
    if (!activeChartExId) return [];
    const hist = getExerciseHistory(activeChartExId, 30);
    const matchingAnalytics = analyticsSets.find(
      (a) => a.exercise_id === activeChartExId
    );
    const tracking = matchingAnalytics?.tracking_type ?? 'weight_reps';

    // Agrupar mejor 1RM por sesión
    const bySession = new Map<string, { label: string; ts: number; bestKg: number }>();
    for (const h of hist) {
      const e1rm = estimateOneRepMax({
        trackingType: tracking,
        weightKg: h.weight_kg,
        reps: h.reps,
        bodyweightKg: settings.current_bodyweight_kg,
      });
      if (e1rm === null) continue;
      const prev = bySession.get(h.session_id);
      if (!prev || e1rm > prev.bestKg) {
        bySession.set(h.session_id, {
          label: new Date(h.completed_at).toLocaleDateString(
            isEn ? 'en-US' : 'es-ES',
            {
              day: '2-digit',
              month: 'short',
            }
          ),
          ts: h.completed_at,
          bestKg: e1rm,
        });
      }
    }

    return Array.from(bySession.values())
      .sort((a, b) => a.ts - b.ts)
      .slice(-8)
      .map((p) => ({
        label: p.label,
        value: toDisplayWeight(p.bestKg, settings.weight_unit) ?? p.bestKg,
      }));
  }, [
    activeChartExId,
    analyticsSets,
    isEn,
    settings.current_bodyweight_kg,
    settings.weight_unit,
  ]);

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-2xl font-bold text-zinc-50">
          {t('progress.title')}
        </Text>
        <Text className="mt-0.5 text-xs text-zinc-400">
          {t('progress.subtitle')}
        </Text>

        {/* Tarjeta del Mapa Muscular */}
        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <View className="flex-row rounded-xl border border-zinc-800 bg-zinc-950 p-1">
            <Pressable
              onPress={() => setMapMode('fatigue')}
              className={`flex-1 rounded-lg py-1.5 ${
                mapMode === 'fatigue' ? 'bg-emerald-600' : ''
              }`}
            >
              <Text
                className={`text-center text-xs font-bold ${
                  mapMode === 'fatigue' ? 'text-white' : 'text-zinc-400'
                }`}
              >
                {t('progress.modeFatigue')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMapMode('volume')}
              className={`flex-1 rounded-lg py-1.5 ${
                mapMode === 'volume' ? 'bg-emerald-600' : ''
              }`}
            >
              <Text
                className={`text-center text-xs font-bold ${
                  mapMode === 'volume' ? 'text-white' : 'text-zinc-400'
                }`}
              >
                {t('progress.modeVolume')}
              </Text>
            </Pressable>
          </View>

          <View className="mt-3 flex-row items-center justify-between">
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => setSide('front')}
                className={`rounded-xl px-3.5 py-1.5 ${
                  side === 'front' ? 'bg-emerald-600' : 'bg-zinc-800'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    side === 'front' ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {isEn ? 'Front' : 'Frontal'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setSide('back')}
                className={`rounded-xl px-3.5 py-1.5 ${
                  side === 'back' ? 'bg-emerald-600' : 'bg-zinc-800'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    side === 'back' ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {isEn ? 'Back' : 'Posterior'}
                </Text>
              </Pressable>
            </View>
            <Text className="text-xs font-medium text-zinc-400">
              {settings.body_map_gender === 'female' ? t('progress.genderFemale') : t('progress.genderMale')}
            </Text>
          </View>

          <BodyMap
            gender={settings.body_map_gender}
            side={side}
            data={bodyMapData}
            colors={bodyMapColors}
            onBodyPartPress={(part) => setSelectedSlug(part.slug ?? null)}
          />

          {/* Leyenda */}
          <View className="mt-1 flex-row flex-wrap items-center justify-center gap-3">
            {(mapMode === 'fatigue'
              ? [
                  ['#10B981', '1–25%'],
                  ['#EAB308', '26–50%'],
                  ['#F97316', '51–75%'],
                  ['#EF4444', '76–100%'],
                ]
              : [
                  ['#52525B', '<6 s'],
                  ['#059669', '6–9 s'],
                  ['#10B981', '10–20 s'],
                  ['#F59E0B', '>20 s'],
                ]
            ).map(([hex, lbl]) => (
              <View key={lbl} className="flex-row items-center gap-1">
                <View
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: hex }}
                />
                <Text className="text-[11px] text-zinc-400">{lbl}</Text>
              </View>
            ))}
          </View>

          {/* Panel interactivo al tocar un músculo */}
          {selectedMuscleDetails ? (
            <View className="mt-3 rounded-xl border border-emerald-500/30 bg-zinc-950/70 p-3">
              <Text className="text-sm font-bold text-emerald-400">
                {selectedMuscleDetails.title}
              </Text>
              {mapMode === 'fatigue' ? (
                selectedMuscleDetails.fatMatches.length === 0 ? (
                  <Text className="mt-1 text-xs text-zinc-400">
                    {isEn ? 'Estimated load: 0% (recovered).' : 'Carga estimada: 0% (recuperado).'}
                  </Text>
                ) : (
                  <View className="mt-1.5 gap-1.5">
                    {selectedMuscleDetails.fatMatches.map((m) => (
                      <View key={m.muscle_id}>
                        <Text className="text-xs font-semibold text-zinc-200">
                          {muscleName(m.muscle_id, m.name_es)}: {m.fatiguePercent}%{' '}
                          {isEn ? 'estimated load' : 'carga estimada'}
                          {m.estimatedHoursRemaining > 0
                            ? isEn
                              ? ` • ~${m.estimatedHoursRemaining}h left`
                              : ` • ~${m.estimatedHoursRemaining}h restantes`
                            : ` • ${t('progress.legendRecovered')}`}
                        </Text>
                        {m.recentExercises.length > 0 && (
                          <Text className="text-[11px] text-zinc-400">
                            {isEn ? 'Recent: ' : 'Recientes: '}
                            {m.recentExercises.join(', ')}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                )
              ) : (
                <View className="mt-1.5 gap-1">
                  {selectedMuscleDetails.volMatches.map((v) => (
                    <Text key={v.muscle_id} className="text-xs text-zinc-200">
                      {muscleName(v.muscle_id, v.name_es)}:{' '}
                      <Text className="font-bold text-emerald-400">
                        {v.effectiveSets} {isEn ? 'effective sets' : 'series efectivas'}
                      </Text>{' '}
                      • {volumeBandLabel[v.band]}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          ) : (
            <Text className="mt-2 text-center text-xs text-zinc-400">
              {t('progress.tapMuscleHint')}
            </Text>
          )}

          <Text className="mt-2.5 text-[11px] leading-4 text-zinc-500">
            {isEn
              ? 'Note: Informational sports estimate. Grouped zones (Shoulders, Upper back = Lats + Mid, Glutes = Glutes + Abductors) show the highest value in the group.'
              : 'Nota: Estimación deportiva orientativa. Las zonas agrupadas (Hombros, Espalda alta = Dorsales + Media, Glúteos = Glúteos + Abductores) muestran el valor máximo del grupo.'}
          </Text>
        </View>

        {/* Gráfico 1: Series por semana */}
        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {t('progress.weeklyVolumeTitle')}
          </Text>
          <View className="mt-2">
            <SimpleBarChart
              data={weeklyBars}
              emptyText={t('progress.noVolumeData')}
            />
          </View>
        </View>

        {/* Gráfico 2: Progreso 1RM estimado */}
        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {t('progress.e1rmTitle')} ({settings.weight_unit})
          </Text>
          {trackedExercises.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mt-2.5"
              contentContainerStyle={{ gap: 6 }}
            >
              {trackedExercises.map((ex) => {
                const active = ex.id === activeChartExId;
                return (
                  <Pressable
                    key={ex.id}
                    onPress={() => setSelectedExerciseId(ex.id)}
                    className={`rounded-full px-3 py-1 ${
                      active ? 'bg-emerald-600' : 'bg-zinc-800'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        active ? 'text-white' : 'text-zinc-300'
                      }`}
                    >
                      {ex.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
          <View className="mt-2">
            <SimpleLineChart
              data={oneRmSeries}
              unitLabel={settings.weight_unit}
              emptyText={t('progress.noE1rmData')}
            />
          </View>
        </View>

        {/* Historial reciente */}
        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {t('progress.historyTitle', { count: sessions.length })}
          </Text>

          {sessions.length === 0 ? (
            <Text className="mt-3 text-sm text-zinc-400">
              {t('progress.historyEmpty')}
            </Text>
          ) : (
            <View className="mt-3 gap-2.5">
              {sessions.map((s) => {
                const mins = Math.max(
                  1,
                  Math.round((s.finished_at - s.started_at) / 60000)
                );
                const dateLabel = new Date(s.finished_at).toLocaleDateString(
                  isEn ? 'en-US' : 'es-ES',
                  {
                    day: '2-digit',
                    month: 'short',
                  }
                );
                return (
                  <View
                    key={s.id}
                    className="flex-row items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                  >
                    <View>
                      <Text className="text-sm font-bold text-zinc-100">
                        {s.name}
                      </Text>
                      <Text className="text-xs text-zinc-400">
                        {dateLabel} • {mins} {t('common.min')} • {s.completed_sets} {t('common.sets')}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
