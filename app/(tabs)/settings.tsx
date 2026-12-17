import { useRouter } from 'expo-router';
import { ChevronRight, Download, Sparkles, Upload, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  exportDatabaseBackup,
  importDatabaseBackup,
} from '@/db/repositories/backupRepository';
import { listCompletedSetsForCsvExport } from '@/db/repositories/workoutRepository';
import { parseAndValidateBackup } from '@/domain/backup';
import { buildWorkoutHistoryCsv } from '@/domain/csvExport';
import { buildDemoBackupPayload } from '@/domain/demoData';
import { fromDisplayWeight, toDisplayWeight } from '@/domain/units';
import { useTranslation } from '@/i18n/useTranslation';
import {
  exportBackupFile,
  pickBackupJsonFile,
  supportsFilePicker,
} from '@/services/backupTransfer';
import { useSettingsStore } from '@/store/settingsStore';
import { confirmAction, showAlert } from '@/utils/confirm';

export default function SettingsScreen() {
  const router = useRouter();
  const settings = useSettingsStore((s) => s.settings);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const { lang, t, equipmentLabel } = useTranslation();
  const weightKey = `${settings.current_bodyweight_kg ?? ''}:${settings.weight_unit}`;
  const [prevWeightKey, setPrevWeightKey] = useState(weightKey);
  const [bwText, setBwText] = useState(() => {
    const disp = toDisplayWeight(settings.current_bodyweight_kg, settings.weight_unit);
    return disp !== null ? String(disp) : '';
  });
  if (weightKey !== prevWeightKey) {
    setPrevWeightKey(weightKey);
    const disp = toDisplayWeight(settings.current_bodyweight_kg, settings.weight_unit);
    setBwText(disp !== null ? String(disp) : '');
  }

  // Modales de respaldo JSON
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportedJson, setExportedJson] = useState('');
  const [exportStatusMsg, setExportStatusMsg] = useState('');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const importValidation = useMemo(
    () => (importText.trim() ? parseAndValidateBackup(importText, lang) : null),
    [importText, lang]
  );

  const exportValidation = useMemo(
    () => (exportedJson.trim() ? parseAndValidateBackup(exportedJson, lang) : null),
    [exportedJson, lang]
  );

  const handleExport = async () => {
    const json = exportDatabaseBackup();
    const dateSlug = new Date().toISOString().slice(0, 10);
    const msg = await exportBackupFile(
      json,
      `muvra-backup-${dateSlug}.json`,
      'application/json',
      lang
    );
    setExportedJson(json);
    setExportStatusMsg(msg);
    setExportModalOpen(true);
  };

  const handleExportCsv = async () => {
    const rows = listCompletedSetsForCsvExport(settings.current_bodyweight_kg);
    if (rows.length === 0) {
      showAlert(t('settings.csvExportBtn'), t('settings.csvEmpty'));
      return;
    }
    const csv = buildWorkoutHistoryCsv(rows, settings.weight_unit);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const msg = await exportBackupFile(
      csv,
      `muvra-workouts-${dateSlug}.csv`,
      'text/csv;charset=utf-8',
      lang
    );
    showAlert(t('settings.csvSuccessTitle'), msg);
  };

  const handlePickImportFile = async () => {
    const content = await pickBackupJsonFile();
    if (content) setImportText(content);
  };

  const handleConfirmRestore = () => {
    if (!importValidation || !importValidation.ok) return;
    const { summary, payload } = importValidation;
    confirmAction(
      t('settings.backupImportBtn'),
      lang === 'en'
        ? `Your current routines and sessions will be replaced by the backup (${summary.routinesCount} routines, ${summary.sessionsCount} sessions, ${summary.setsCount} sets).`
        : `Se reemplazarán tus rutinas y sesiones actuales por el respaldo (${summary.routinesCount} rutinas, ${summary.sessionsCount} sesiones, ${summary.setsCount} series).`,
      () => {
        try {
          importDatabaseBackup(payload);
          loadSettings();
          setImportModalOpen(false);
          setImportText('');
          showAlert(t('settings.backupSuccess'), t('settings.backupSuccess'));
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          showAlert(
            lang === 'en' ? 'Restore failed' : 'Error al restaurar',
            msg
          );
        }
      },
      t('settings.backupRestoreBtn')
    );
  };

  const handleLoadDemoData = () => {
    confirmAction(
      t('settings.demoConfirmTitle'),
      t('settings.demoConfirmBody'),
      () => {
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
          showAlert(t('settings.demoTitle'), t('settings.demoSuccess'));
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          showAlert(t('settings.demoTitle'), msg);
        }
      },
      t('settings.demoBtn')
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-2xl font-bold text-zinc-50">{t('settings.title')}</Text>

        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {t('settings.languageTitle')}
          </Text>
          <Text className="mt-1 text-xs text-zinc-400">
            {t('settings.languageDesc')}
          </Text>
          <View className="mt-3 flex-row gap-2">
            {(
              [
                ['es', 'Español'],
                ['en', 'English'],
              ] as const
            ).map(([code, label]) => (
              <Pressable
                key={code}
                onPress={() => updateSettings({ language: code })}
                className={`flex-1 rounded-xl py-2.5 ${
                  settings.language === code ? 'bg-emerald-600' : 'bg-zinc-800'
                }`}
              >
                <Text
                  className={`text-center font-bold ${
                    settings.language === code ? 'text-white' : 'text-zinc-300'
                  }`}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {t('settings.unitsTitle')}
          </Text>

          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-zinc-100">
              {t('settings.weightUnit')}
            </Text>
            <View className="flex-row gap-2">
              {(['kg', 'lb'] as const).map((unit) => (
                <Pressable
                  key={unit}
                  onPress={() => updateSettings({ weight_unit: unit })}
                  className={`rounded-xl px-4 py-2 ${
                    settings.weight_unit === unit ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`font-bold uppercase ${
                      settings.weight_unit === unit ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {unit}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="mt-4 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-zinc-100">
              {t('settings.bodyMapGender')}
            </Text>
            <View className="flex-row gap-2">
              {(
                [
                  ['male', t('progress.genderMale')],
                  ['female', t('progress.genderFemale')],
                ] as const
              ).map(([g, label]) => (
                <Pressable
                  key={g}
                  onPress={() => updateSettings({ body_map_gender: g })}
                  className={`rounded-xl px-3.5 py-2 ${
                    settings.body_map_gender === g ? 'bg-emerald-600' : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`font-bold ${
                      settings.body_map_gender === g ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="mt-4 flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-base font-semibold text-zinc-100">
                {t('settings.bodyweight', { unit: settings.weight_unit })}
              </Text>
              <Text className="text-xs text-zinc-400">
                {lang === 'en'
                  ? 'Enables 1RM for bodyweight & assisted lifts'
                  : 'Habilita 1RM en peso corporal y asistidos'}
              </Text>
            </View>
            <TextInput
              value={bwText}
              onChangeText={(text) => {
                setBwText(text);
                const trimmed = text.trim();
                if (!trimmed) {
                  updateSettings({ current_bodyweight_kg: null });
                  return;
                }
                const raw = Number.parseFloat(trimmed.replace(',', '.'));
                if (Number.isFinite(raw) && raw > 0) {
                  updateSettings({
                    current_bodyweight_kg: fromDisplayWeight(
                      raw,
                      settings.weight_unit
                    ),
                  });
                }
              }}
              keyboardType="decimal-pad"
              placeholder="—"
              placeholderTextColor="#71717A"
              className="w-24 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-center font-bold text-zinc-100"
            />
          </View>

          <View className="mt-4">
            <Text className="text-base font-semibold text-zinc-100">
              {t('settings.recoveryFactor')}
            </Text>
            <Text className="text-xs text-zinc-400">
              {lang === 'en'
                ? `Adjusts the 96h recovery guide (${settings.recovery_factor.toFixed(1)}x)`
                : `Ajusta la ventana orientativa de 96h (${settings.recovery_factor.toFixed(1)}x)`}
            </Text>
            <View className="mt-2 flex-row gap-2">
              {(
                [
                  [0.8, lang === 'en' ? '0.8x Fast' : '0.8x Rápido'],
                  [1.0, '1.0x Base'],
                  [1.2, lang === 'en' ? '1.2x Conserv.' : '1.2x Conserv.'],
                  [1.4, lang === 'en' ? '1.4x Slow' : '1.4x Lento'],
                ] as const
              ).map(([factor, label]) => (
                <Pressable
                  key={factor}
                  onPress={() => updateSettings({ recovery_factor: factor })}
                  className={`flex-1 rounded-xl py-2 ${
                    Math.abs(settings.recovery_factor - factor) < 0.05
                      ? 'bg-emerald-600'
                      : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-center text-xs font-bold ${
                      Math.abs(settings.recovery_factor - factor) < 0.05
                        ? 'text-white'
                        : 'text-zinc-300'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="mt-4">
            <Text className="text-base font-semibold text-zinc-100">
              {t('settings.equipmentTitle')}
            </Text>
            <Text className="text-xs text-zinc-400">
              {t('settings.equipmentDesc')}
            </Text>
            <View className="mt-2 flex-row flex-wrap gap-2">
              {[
                'barbell',
                'dumbbell',
                'machine',
                'cable',
                'kettlebells',
                'bands',
                'e-z curl bar',
                'body only',
              ].map((eq) => {
                const selected = settings.available_equipment.includes(eq);
                return (
                  <Pressable
                    key={eq}
                    onPress={() => {
                      const next = selected
                        ? settings.available_equipment.filter((x) => x !== eq)
                        : [...settings.available_equipment, eq];
                      updateSettings({ available_equipment: next });
                    }}
                    className={`rounded-xl px-3 py-1.5 ${
                      selected ? 'bg-emerald-600' : 'bg-zinc-800'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        selected ? 'text-white' : 'text-zinc-300'
                      }`}
                    >
                      {equipmentLabel(eq)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {t('settings.timerAlerts')}
          </Text>

          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-zinc-100">
              {t('settings.defaultRest')}
            </Text>
            <View className="flex-row gap-1.5">
              {[60, 90, 120, 180].map((sec) => (
                <Pressable
                  key={sec}
                  onPress={() => updateSettings({ default_rest_seconds: sec })}
                  className={`rounded-lg px-2.5 py-1.5 ${
                    settings.default_rest_seconds === sec
                      ? 'bg-emerald-600'
                      : 'bg-zinc-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      settings.default_rest_seconds === sec
                        ? 'text-white'
                        : 'text-zinc-300'
                    }`}
                  >
                    {sec}s
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="mt-4 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-zinc-100">
              {t('settings.soundEnabled')}
            </Text>
            <Switch
              value={settings.rest_sound_enabled}
              onValueChange={(v) => updateSettings({ rest_sound_enabled: v })}
              trackColor={{ true: '#10B981', false: '#3F3F46' }}
            />
          </View>

          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-zinc-100">
              {t('settings.vibrationEnabled')}
            </Text>
            <Switch
              value={settings.rest_vibration_enabled}
              onValueChange={(v) => updateSettings({ rest_vibration_enabled: v })}
              trackColor={{ true: '#10B981', false: '#3F3F46' }}
            />
          </View>
        </View>

        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {t('settings.backupTitle')}
          </Text>
          <Text className="mt-1 text-xs text-zinc-400">
            {t('settings.backupDesc')}
          </Text>
          <View className="mt-3 flex-row gap-2">
            <Pressable
              onPress={() => void handleExport()}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 active:bg-emerald-700"
            >
              <Download color="#FFFFFF" size={16} />
              <Text className="text-xs font-bold text-white">{t('settings.backupExportBtn')}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setImportText('');
                setImportModalOpen(true);
              }}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-zinc-800 py-3 active:bg-zinc-700"
            >
              <Upload color="#10B981" size={16} />
              <Text className="text-xs font-bold text-emerald-400">
                {t('settings.backupImportBtn')}
              </Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => void handleExportCsv()}
            className="mt-2.5 flex-row items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 py-2.5 active:bg-zinc-700"
          >
            <Download color="#10B981" size={15} />
            <Text className="text-xs font-bold text-zinc-100">
              {t('settings.csvExportBtn')}
            </Text>
          </Pressable>
          <View className="mt-3 border-t border-zinc-800 pt-3">
            <Text className="text-xs text-zinc-400">{t('settings.demoDesc')}</Text>
            <Pressable
              onPress={handleLoadDemoData}
              className="mt-2 flex-row items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 active:bg-emerald-500/20"
            >
              <Sparkles color="#10B981" size={15} />
              <Text className="text-xs font-bold text-emerald-400">
                {t('settings.demoBtn')}
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {lang === 'en' ? 'Sports Use Notice (Non-Medical)' : 'Aviso de uso deportivo (no médico)'}
          </Text>
          <Text className="mt-2 text-xs leading-5 text-zinc-300">
            {lang === 'en'
              ? 'Muvra provides local logs, rough muscular load estimates, and general technique cues for strength, aerobic, and mobility training. Its calculations are not medical advice, diagnosis, or rehabilitation. Before starting or changing an intense training program, consider consulting a qualified health professional. All your data stays strictly on your device.'
              : 'Muvra ofrece registros locales, estimaciones orientativas de carga muscular e instrucciones técnicas generales para entrenamiento de fuerza, aeróbico y movilidad. Sus cálculos no constituyen asesoramiento médico, diagnóstico ni rehabilitación. Antes de iniciar o modificar un programa de ejercicio físico intenso, considera consultar a un profesional de la salud. Todos tus datos se almacenan exclusivamente en tu dispositivo.'}
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/settings/privacy')}
          className="mt-4 flex-row items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
        >
          <Text className="text-base font-semibold text-zinc-100">
            {t('settings.privacyLink')}
          </Text>
          <ChevronRight color="#71717A" size={20} />
        </Pressable>

        <Pressable
          onPress={() => router.push('/settings/licenses')}
          className="mt-3 flex-row items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
        >
          <Text className="text-base font-semibold text-zinc-100">
            {t('settings.licensesLink')}
          </Text>
          <ChevronRight color="#71717A" size={20} />
        </Pressable>
      </ScrollView>

      {/* Modal Exportar Respaldo */}
      <Modal visible={exportModalOpen} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/75">
          <View className="max-h-[82%] rounded-t-3xl border-t border-zinc-800 bg-zinc-900 p-5">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-zinc-100">
                {t('settings.backupExportBtn')}
              </Text>
              <Pressable
                onPress={() => setExportModalOpen(false)}
                accessibilityRole="button"
                accessibilityLabel={lang === 'en' ? 'Close' : 'Cerrar'}
              >
                <X color="#A1A1AA" size={22} />
              </Pressable>
            </View>
            {exportStatusMsg ? (
              <Text className="mt-1 text-xs font-semibold text-emerald-400">
                {exportStatusMsg}
              </Text>
            ) : null}
            {exportValidation?.ok && (
              <Text className="mt-1 text-xs text-zinc-400">
                {t('settings.backupPreviewInfo', {
                  routines: exportValidation.summary.routinesCount,
                  sessions: exportValidation.summary.sessionsCount,
                  sets: exportValidation.summary.setsCount,
                  custom: exportValidation.summary.customExercisesCount,
                })}
              </Text>
            )}
            <TextInput
              value={exportedJson}
              editable={false}
              multiline
              selectTextOnFocus
              className="mt-3 max-h-64 rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] text-zinc-300"
            />
            <Pressable
              onPress={() => setExportModalOpen(false)}
              className="mt-4 rounded-2xl bg-emerald-600 py-3.5"
            >
              <Text className="text-center font-bold text-white">{t('common.close')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Modal Importar Respaldo */}
      <Modal visible={importModalOpen} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/75">
          <View className="max-h-[85%] rounded-t-3xl border-t border-zinc-800 bg-zinc-900 p-5">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-zinc-100">
                {t('settings.backupImportBtn')}
              </Text>
              <Pressable
                onPress={() => setImportModalOpen(false)}
                accessibilityRole="button"
                accessibilityLabel={lang === 'en' ? 'Close' : 'Cerrar'}
              >
                <X color="#A1A1AA" size={22} />
              </Pressable>
            </View>

            {supportsFilePicker && (
              <Pressable
                onPress={() => void handlePickImportFile()}
                className="mt-3 flex-row items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 py-2.5"
              >
                <Upload color="#10B981" size={16} />
                <Text className="text-xs font-bold text-zinc-100">
                  {lang === 'en' ? 'Load .json file' : 'Cargar archivo .json'}
                </Text>
              </Pressable>
            )}

            <Text className="mt-3 text-xs text-zinc-400">
              {t('settings.backupPlaceholder')}
            </Text>
            <TextInput
              value={importText}
              onChangeText={setImportText}
              multiline
              placeholder='{"schema_version": 1, ...}'
              placeholderTextColor="#71717A"
              className="mt-1.5 h-44 rounded-xl border border-zinc-700 bg-zinc-950 p-3 font-mono text-[11px] text-zinc-100"
            />

            {importValidation && (
              <View
                className={`mt-2.5 rounded-xl border p-2.5 ${
                  importValidation.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-red-500/40 bg-red-500/10'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    importValidation.ok ? 'text-emerald-400' : 'text-red-300'
                  }`}
                >
                  {importValidation.ok
                    ? t('settings.backupPreviewInfo', {
                        routines: importValidation.summary.routinesCount,
                        sessions: importValidation.summary.sessionsCount,
                        sets: importValidation.summary.setsCount,
                        custom: importValidation.summary.customExercisesCount,
                      })
                    : importValidation.error}
                </Text>
              </View>
            )}

            <Pressable
              disabled={!importValidation?.ok}
              onPress={handleConfirmRestore}
              className={`mt-4 rounded-2xl py-3.5 ${
                importValidation?.ok ? 'bg-emerald-600' : 'bg-zinc-800'
              }`}
            >
              <Text
                className={`text-center font-bold ${
                  importValidation?.ok ? 'text-white' : 'text-zinc-500'
                }`}
              >
                {t('settings.backupRestoreBtn')}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
