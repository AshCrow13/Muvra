import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useEffect, useState } from 'react';
import { db } from './client';
import migrations from './migrations/migrations';
import { seedDatabaseIfNeeded } from './seed';
import { setupNotificationChannel } from '@/services/notifications';
import { useSettingsStore } from '@/store/settingsStore';

export function useDatabaseBootstrap(): { ready: boolean; error: string | null } {
  const { success, error } = useMigrations(db, migrations);
  const [seeded, setSeeded] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);
  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useEffect(() => {
    if (!success) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        seedDatabaseIfNeeded();
        loadSettings();
        void setupNotificationChannel();
        setSeeded(true);
      } catch (e) {
        setSeedError(e instanceof Error ? e.message : String(e));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [success, loadSettings]);

  return {
    ready: Boolean(success && seeded),
    error: error?.message ?? seedError,
  };
}
