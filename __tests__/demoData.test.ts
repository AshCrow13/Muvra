import seedExercises from '@/data/exercises.seed.json';
import {
  BACKUP_APP_VERSION,
  BACKUP_SCHEMA_VERSION,
  parseAndValidateBackup,
  serializeBackup,
} from '@/domain/backup';
import { buildDemoBackupPayload } from '@/domain/demoData';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

describe('buildDemoBackupPayload', () => {
  const fixedNowMs = Date.UTC(2026, 4, 15, 18, 0, 0);
  const seedIds = new Set(seedExercises.map((e) => e.id));

  it('usa exclusivamente exercise_id existentes en src/data/exercises.seed.json', () => {
    const payload = buildDemoBackupPayload({ language: 'es', nowMs: fixedNowMs });

    expect(payload.data.routine_exercises.length).toBeGreaterThan(0);
    expect(payload.data.workout_exercises.length).toBeGreaterThan(0);
    expect(payload.data.workout_sets.length).toBeGreaterThan(0);

    for (const re of payload.data.routine_exercises) {
      expect(seedIds.has(re.exercise_id)).toBe(true);
    }
    for (const we of payload.data.workout_exercises) {
      expect(seedIds.has(we.exercise_id)).toBe(true);
    }
    for (const ws of payload.data.workout_sets) {
      expect(seedIds.has(ws.exercise_id)).toBe(true);
    }
  });

  it('pasa parseAndValidateBackup(serializeBackup(payload.data)) con ok: true', () => {
    const payload = buildDemoBackupPayload({
      language: 'es',
      nowMs: fixedNowMs,
      currentSettings: {
        weight_unit: 'lb',
        body_map_gender: 'female',
        current_bodyweight_kg: 64,
      },
    });

    expect(payload.schema_version).toBe(BACKUP_SCHEMA_VERSION);
    expect(payload.app_version).toBe(BACKUP_APP_VERSION);
    expect(payload.data.user_settings[0].weight_unit).toBe('lb');
    expect(payload.data.user_settings[0].body_map_gender).toBe('female');
    expect(payload.data.user_settings[0].current_bodyweight_kg).toBe(64);

    const serialized = serializeBackup(payload.data, new Date(fixedNowMs));
    const validation = parseAndValidateBackup(serialized);

    expect(validation.ok).toBe(true);
    if (validation.ok) {
      expect(validation.summary.routinesCount).toBe(3);
      expect(validation.summary.sessionsCount).toBe(6);
      expect(validation.summary.setsCount).toBe(payload.data.workout_sets.length);
    }
  });

  it('incluye sesiones completadas en las últimas 96h y últimos 14 días con series completadas', () => {
    const payload = buildDemoBackupPayload({ language: 'es', nowMs: fixedNowMs });
    const sessions = payload.data.workout_sessions;

    expect(sessions).toHaveLength(6);

    const sessionsIn96h = sessions.filter(
      (s) => s.finished_at !== null && fixedNowMs - s.finished_at <= 96 * HOUR_MS
    );
    const sessionsIn14d = sessions.filter(
      (s) => s.finished_at !== null && fixedNowMs - s.finished_at <= 14 * DAY_MS
    );

    expect(sessionsIn96h.length).toBeGreaterThanOrEqual(3);
    expect(sessionsIn14d).toHaveLength(6);

    const completedSets = payload.data.workout_sets.filter((st) => st.is_completed === 1);
    expect(completedSets.length).toBe(payload.data.workout_sets.length);
  });

  it('genera rutinas y sesiones localizadas en es y en', () => {
    const esPayload = buildDemoBackupPayload({ language: 'es', nowMs: fixedNowMs });
    const enPayload = buildDemoBackupPayload({ language: 'en', nowMs: fixedNowMs });

    expect(esPayload.data.user_settings[0].language).toBe('es');
    expect(enPayload.data.user_settings[0].language).toBe('en');

    expect(esPayload.data.routines.map((r) => r.name)).toContain('Push • Pecho, Hombro y Tríceps');
    expect(enPayload.data.routines.map((r) => r.name)).toContain('Push • Chest, Shoulders & Triceps');

    expect(parseAndValidateBackup(serializeBackup(esPayload.data)).ok).toBe(true);
    expect(parseAndValidateBackup(serializeBackup(enPayload.data)).ok).toBe(true);
  });
});
