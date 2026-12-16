import { eq } from 'drizzle-orm';
import type { AppLanguage, BodyMapGender, WeightUnit } from '@/domain/types';
import { db } from '../client';
import { userSettings } from '../schema';

export interface UserSettingsModel {
  id: number;
  weight_unit: WeightUnit;
  language: AppLanguage;
  default_rest_seconds: number;
  recovery_factor: number;
  current_bodyweight_kg: number | null;
  body_map_gender: BodyMapGender;
  available_equipment: string[];
  rest_sound_enabled: boolean;
  rest_vibration_enabled: boolean;
  catalog_seed_version: number;
}

export function getSettings(): UserSettingsModel {
  const row = db
    .select()
    .from(userSettings)
    .where(eq(userSettings.id, 1))
    .get();

  if (!row) {
    return {
      id: 1,
      weight_unit: 'kg',
      language: 'es',
      default_rest_seconds: 90,
      recovery_factor: 1.0,
      current_bodyweight_kg: null,
      body_map_gender: 'male',
      available_equipment: [],
      rest_sound_enabled: true,
      rest_vibration_enabled: true,
      catalog_seed_version: 0,
    };
  }

  let equip: string[] = [];
  try {
    const parsed = JSON.parse(row.available_equipment);
    if (Array.isArray(parsed)) equip = parsed;
  } catch {
    equip = [];
  }

  return {
    id: row.id,
    weight_unit: row.weight_unit === 'lb' ? 'lb' : 'kg',
    language: row.language === 'en' ? 'en' : 'es',
    default_rest_seconds: row.default_rest_seconds,
    recovery_factor: row.recovery_factor,
    current_bodyweight_kg: row.current_bodyweight_kg ?? null,
    body_map_gender: row.body_map_gender === 'female' ? 'female' : 'male',
    available_equipment: equip,
    rest_sound_enabled: row.rest_sound_enabled === 1,
    rest_vibration_enabled: row.rest_vibration_enabled === 1,
    catalog_seed_version: row.catalog_seed_version,
  };
}

export function updateSettings(
  patch: Partial<Omit<UserSettingsModel, 'id' | 'catalog_seed_version'>>
): UserSettingsModel {
  const values: Record<string, unknown> = {};
  if (patch.weight_unit !== undefined) values.weight_unit = patch.weight_unit;
  if (patch.language !== undefined) values.language = patch.language;
  if (patch.default_rest_seconds !== undefined) {
    values.default_rest_seconds = patch.default_rest_seconds;
  }
  if (patch.recovery_factor !== undefined) {
    values.recovery_factor = patch.recovery_factor;
  }
  if (patch.current_bodyweight_kg !== undefined) {
    values.current_bodyweight_kg = patch.current_bodyweight_kg;
  }
  if (patch.body_map_gender !== undefined) {
    values.body_map_gender = patch.body_map_gender;
  }
  if (patch.available_equipment !== undefined) {
    values.available_equipment = JSON.stringify(patch.available_equipment);
  }
  if (patch.rest_sound_enabled !== undefined) {
    values.rest_sound_enabled = patch.rest_sound_enabled ? 1 : 0;
  }
  if (patch.rest_vibration_enabled !== undefined) {
    values.rest_vibration_enabled = patch.rest_vibration_enabled ? 1 : 0;
  }

  if (Object.keys(values).length > 0) {
    db.update(userSettings).set(values).where(eq(userSettings.id, 1)).run();
  }

  return getSettings();
}
