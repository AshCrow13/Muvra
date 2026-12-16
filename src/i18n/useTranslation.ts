import { useCallback } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import {
  getCategoryLabel,
  getEquipmentLabel,
  getExerciseName,
  getLevelLabel,
  getMovementPatternLabel,
  getMuscleName,
  getTrackingTypeLabel,
  translate,
  type TranslationKey,
} from './translations';

export function useTranslation() {
  const lang = useSettingsStore((s) => s.settings.language);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(lang, key, params),
    [lang]
  );

  const exerciseName = useCallback(
    (ex: { name?: string | null; name_es: string }) => getExerciseName(ex, lang),
    [lang]
  );

  const muscleName = useCallback(
    (idOrSlug: string, nameEs: string) => getMuscleName(idOrSlug, nameEs, lang),
    [lang]
  );

  const equipmentLabel = useCallback(
    (equipment: string | null | undefined) => getEquipmentLabel(equipment, lang),
    [lang]
  );

  const categoryLabel = useCallback(
    (category: string) => getCategoryLabel(category, lang),
    [lang]
  );

  const levelLabel = useCallback(
    (level: string) => getLevelLabel(level, lang),
    [lang]
  );

  const trackingTypeLabel = useCallback(
    (trackingType: string) => getTrackingTypeLabel(trackingType, lang),
    [lang]
  );

  const patternLabel = useCallback(
    (pattern: string) => getMovementPatternLabel(pattern, lang),
    [lang]
  );

  return {
    lang,
    t,
    exerciseName,
    muscleName,
    equipmentLabel,
    categoryLabel,
    levelLabel,
    trackingTypeLabel,
    patternLabel,
  };
}
