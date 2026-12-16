import { create } from 'zustand';
import {
  getSettings,
  updateSettings as repoUpdateSettings,
  type UserSettingsModel,
} from '@/db/repositories/settingsRepository';

interface SettingsState {
  settings: UserSettingsModel;
  loaded: boolean;
  loadSettings: () => void;
  updateSettings: (
    patch: Partial<Omit<UserSettingsModel, 'id' | 'catalog_seed_version'>>
  ) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: {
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
  },
  loaded: false,
  loadSettings: () => {
    const settings = getSettings();
    set({ settings, loaded: true });
  },
  updateSettings: (patch) => {
    const updated = repoUpdateSettings(patch);
    set({ settings: updated, loaded: true });
  },
}));
