import { useEffect, useState } from 'react';
import { initWebStore } from './webStore';
import { useSettingsStore } from '@/store/settingsStore';

export function useDatabaseBootstrap(): { ready: boolean; error: string | null } {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        initWebStore();
        loadSettings();
        setReady(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [loadSettings]);

  return { ready, error };
}
