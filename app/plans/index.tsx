import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Sparkles } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { listExercises } from '@/db/repositories/exerciseRepository';
import { saveRoutine } from '@/db/repositories/routineRepository';
import { formatDayNames } from '@/domain/calendar';
import {
  buildRecommendedPlan,
  type PlanEquipmentPreset,
} from '@/domain/planBuilder';
import {
  getPredefinedPlans,
  type PlanGoal,
  type PlanRoutineTemplate,
} from '@/domain/predefinedPlans';
import { useTranslation } from '@/i18n/useTranslation';
import { confirmAction } from '@/utils/confirm';

export default function PlansScreen() {
  const router = useRouter();
  const { lang, t, exerciseName } = useTranslation();
  const isEn = lang === 'en';
  const [tab, setTab] = useState<'predefined' | 'builder'>('predefined');

  const [goal, setGoal] = useState<PlanGoal>('hypertrophy');
  const [daysPerWeek, setDaysPerWeek] = useState<2 | 3 | 4 | 5>(3);
  const [level, setLevel] = useState<'beginner' | 'intermediate'>('beginner');
  const [equipment, setEquipment] = useState<PlanEquipmentPreset>('full_gym');
  const [includeCardio, setIncludeCardio] = useState(true);

  const catalog = useMemo(() => listExercises(), []);
  const plans = useMemo(() => getPredefinedPlans(lang), [lang]);

  const recommended = useMemo(
    () =>
      buildRecommendedPlan(
        { goal, daysPerWeek, level, equipment, includeCardio },
        catalog,
        lang
      ),
    [goal, daysPerWeek, level, equipment, includeCardio, catalog, lang]
  );

  const adoptRoutines = (planName: string, routines: PlanRoutineTemplate[]) => {
    confirmAction(
      t('plans.importPlan'),
      isEn
        ? `${routines.length} routines from "${planName}" will be added to your list and weekly calendar.`
        : `Se añadirán ${routines.length} rutinas de "${planName}" a tu lista y calendario semanal.`,
      () => {
        for (const r of routines) {
          saveRoutine({
            name: r.name,
            description: r.description ?? planName,
            estimated_minutes: r.estimated_minutes,
            scheduled_days: r.scheduled_days,
            items: r.items,
          });
        }
        router.replace('/(tabs)');
      },
      t('common.save')
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <View className="flex-row items-center gap-3 px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={lang === 'en' ? 'Go back' : 'Volver'}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-2"
        >
          <ArrowLeft color="#A1A1AA" size={20} />
        </Pressable>
        <View className="flex-1">
          <Text className="text-xl font-bold text-zinc-50">
            {t('plans.title')}
          </Text>
          <Text className="text-xs text-zinc-400">
            {t('plans.subtitle')}
          </Text>
        </View>
      </View>

      <View className="px-4">
        <View className="flex-row rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <Pressable
            onPress={() => setTab('predefined')}
            className={`flex-1 rounded-lg py-2 ${
              tab === 'predefined' ? 'bg-emerald-600' : ''
            }`}
          >
            <Text
              className={`text-center text-sm font-bold ${
                tab === 'predefined' ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {t('plans.tabPredefined')} ({plans.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('builder')}
            className={`flex-1 rounded-lg py-2 ${
              tab === 'builder' ? 'bg-emerald-600' : ''
            }`}
          >
            <Text
              className={`text-center text-sm font-bold ${
                tab === 'builder' ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {t('plans.tabBuilder')}
            </Text>
          </Pressable>
        </View>
      </View>

      {tab === 'predefined' ? (
        <ScrollView
          className="mt-4 flex-1 px-4"
          contentContainerStyle={{ gap: 12, paddingBottom: 32 }}
        >
          {plans.map((plan) => (
            <View
              key={plan.id}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
            >
              <Text className="text-base font-bold text-zinc-100">{plan.name}</Text>
              <Text className="mt-1 text-xs text-zinc-300">{plan.tagline}</Text>

              <View className="mt-2.5 flex-row flex-wrap gap-1.5">
                <View className="rounded-lg bg-zinc-800 px-2.5 py-1">
                  <Text className="text-[11px] font-semibold text-zinc-300">
                    {t('plans.daysPerWeek', { days: plan.daysPerWeek })}
                  </Text>
                </View>
                <View className="rounded-lg bg-zinc-800 px-2.5 py-1">
                  <Text className="text-[11px] font-semibold text-zinc-300">
                    {plan.equipmentLabel}
                  </Text>
                </View>
                {plan.includesCardio && (
                  <View className="rounded-lg bg-emerald-500/15 px-2.5 py-1">
                    <Text className="text-[11px] font-bold text-emerald-400">
                      +{plan.weeklyCardioMinutesTarget} {isEn ? 'min cardio/wk' : 'min aeróbico/sem'}
                    </Text>
                  </View>
                )}
              </View>

              <Text className="mt-2.5 text-[11px] leading-4 text-zinc-400">
                {plan.scienceNote}
              </Text>

              <View className="mt-3 gap-1">
                {plan.routines.map((r, i) => (
                  <Text key={i} className="text-xs text-zinc-300">
                    • <Text className="font-bold text-zinc-100">{r.name}</Text> (
                    <Text className="text-emerald-400">
                      {formatDayNames(r.scheduled_days, lang)}
                    </Text>
                    ) — {t('calendar.exercisesCount', { count: r.items.length })}
                  </Text>
                ))}
              </View>

              <Pressable
                onPress={() => adoptRoutines(plan.name, plan.routines)}
                className="mt-4 flex-row items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 active:bg-emerald-700"
              >
                <Check color="#FFFFFF" size={16} />
                <Text className="font-bold text-white">{t('plans.importPlan')}</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : (
        <ScrollView
          className="mt-4 flex-1 px-4"
          contentContainerStyle={{ gap: 14, paddingBottom: 36 }}
        >
          <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
            <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              1. {t('plans.goalLabel')}
            </Text>
            <View className="mt-2 flex-row flex-wrap gap-2">
              {(
                [
                  ['hypertrophy', t('plans.goalHypertrophy')],
                  ['strength', t('plans.goalStrength')],
                  ['fat_loss', t('plans.goalFatLoss')],
                  ['general_health', t('plans.goalHealth')],
                ] as const
              ).map(([val, label]) => (
                <Pressable
                  key={val}
                  onPress={() => setGoal(val)}
                  className={`rounded-xl px-3.5 py-2 ${
                    goal === val ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      goal === val ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mt-4 text-xs font-bold uppercase tracking-wider text-zinc-400">
              2. {t('plans.daysLabel')} / {t('plans.levelLabel')}
            </Text>
            <View className="mt-2 flex-row gap-2">
              {([2, 3, 4, 5] as const).map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDaysPerWeek(d)}
                  className={`flex-1 rounded-xl py-2 ${
                    daysPerWeek === d ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-center text-xs font-bold ${
                      daysPerWeek === d ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {d} {isEn ? 'days' : 'días'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View className="mt-2 flex-row gap-2">
              {(
                [
                  ['beginner', t('plans.levelBeginner')],
                  ['intermediate', t('plans.levelIntermediate')],
                ] as const
              ).map(([lvl, label]) => (
                <Pressable
                  key={lvl}
                  onPress={() => setLevel(lvl)}
                  className={`flex-1 rounded-xl py-2 ${
                    level === lvl ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-center text-xs font-bold ${
                      level === lvl ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mt-4 text-xs font-bold uppercase tracking-wider text-zinc-400">
              3. {t('plans.equipLabel')}
            </Text>
            <View className="mt-2 flex-row flex-wrap gap-2">
              {(
                [
                  ['full_gym', t('plans.equipFullGym')],
                  ['dumbbells_home', t('plans.equipDumbbells')],
                  ['bands_kettlebells', t('plans.equipBandsKb')],
                  ['bodyweight', t('plans.equipBodyweight')],
                ] as const
              ).map(([eq, label]) => (
                <Pressable
                  key={eq}
                  onPress={() => setEquipment(eq)}
                  className={`rounded-xl px-3 py-2 ${
                    equipment === eq ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      equipment === eq ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View className="mt-4 flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-sm font-bold text-zinc-100">
                  {t('plans.includeCardioToggle')}
                </Text>
                <Text className="text-xs text-zinc-400">
                  {isEn
                    ? 'Zone 2 (RPE 4–6) separated from heavy leg sessions'
                    : 'Zona 2 (RPE 4–6) separada de pierna pesada'}
                </Text>
              </View>
              <Switch
                value={includeCardio}
                onValueChange={setIncludeCardio}
                trackColor={{ true: '#10B981', false: '#3F3F46' }}
              />
            </View>
          </View>

          <View className="rounded-2xl border border-emerald-500/40 bg-zinc-900 p-4">
            <View className="flex-row items-center gap-1.5">
              <Sparkles color="#10B981" size={16} />
              <Text className="text-base font-bold text-zinc-100">
                {recommended.name}
              </Text>
            </View>
            <Text className="mt-0.5 text-xs font-semibold text-emerald-400">
              {recommended.summary}
            </Text>
            <Text className="mt-2 text-xs leading-4 text-zinc-400">
              {recommended.scienceNote}
            </Text>

            <View className="mt-3 gap-2">
              {recommended.routines.map((r, idx) => (
                <View
                  key={idx}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                >
                  <Text className="text-sm font-bold text-zinc-100">
                    {r.name} •{' '}
                    <Text className="text-emerald-400">
                      {formatDayNames(r.scheduled_days, lang)}
                    </Text>
                  </Text>
                  <Text className="mt-1 text-xs text-zinc-400">
                    {r.items
                      .map((it) => {
                        const ex = catalog.find((c) => c.id === it.exercise_id);
                        return ex ? exerciseName(ex) : it.exercise_id;
                      })
                      .join(' • ')}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => adoptRoutines(recommended.name, recommended.routines)}
              className="mt-4 flex-row items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 active:bg-emerald-700"
            >
              <Check color="#FFFFFF" size={18} />
              <Text className="font-bold text-white">
                {t('plans.importGenerated')}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
