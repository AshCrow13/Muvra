import { getWebState, persistWebStore } from '../webStore';
import type { UserSettingsModel } from './settingsRepository';

export type { UserSettingsModel };

export function getSettings(): UserSettingsModel {
  return { ...getWebState().settings };
}

export function updateSettings(
  patch: Partial<Omit<UserSettingsModel, 'id' | 'catalog_seed_version'>>
): UserSettingsModel {
  const s = getWebState();
  s.settings = { ...s.settings, ...patch };
  persistWebStore();
  return { ...s.settings };
}
