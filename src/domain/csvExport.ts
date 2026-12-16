import { estimateOneRepMax } from './oneRepMax';
import type { SetType, TrackingType, WeightUnit } from './types';
import { toDisplayWeight } from './units';

export interface CsvWorkoutSetRow {
  completed_at: number;
  session_name: string;
  exercise_name: string;
  exercise_name_es: string;
  set_number: number;
  set_type: SetType;
  tracking_type: TrackingType;
  weight_kg: number | null;
  reps: number | null;
  rir: number | null;
  duration_seconds: number | null;
  bodyweight_kg: number | null;
}

const CSV_HEADER =
  'date,session_name,exercise_en,exercise_es,set_number,set_type,weight_kg,weight_display,unit,reps,rir,duration_seconds,e1rm_kg';

/**
 * Escapa un valor según RFC 4180 y neutraliza fórmulas de hoja de cálculo (=, +, -, @).
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }

  let str = String(value);
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Genera un archivo CSV RFC 4180 con todas las series completadas ordenadas cronológicamente.
 */
export function buildWorkoutHistoryCsv(
  rows: CsvWorkoutSetRow[],
  unit: WeightUnit
): string {
  const lines = [CSV_HEADER];

  const sorted = [...rows].sort(
    (a, b) => a.completed_at - b.completed_at || a.set_number - b.set_number
  );

  for (const r of sorted) {
    const dateIso = new Date(r.completed_at).toISOString();
    const dispWeight = toDisplayWeight(r.weight_kg, unit);
    const e1rmKg =
      r.set_type !== 'warmup'
        ? estimateOneRepMax({
            trackingType: r.tracking_type,
            weightKg: r.weight_kg,
            reps: r.reps,
            bodyweightKg: r.bodyweight_kg,
          })
        : null;

    const cells = [
      escapeCsvCell(dateIso),
      escapeCsvCell(r.session_name),
      escapeCsvCell(r.exercise_name),
      escapeCsvCell(r.exercise_name_es),
      escapeCsvCell(r.set_number),
      escapeCsvCell(r.set_type),
      escapeCsvCell(r.weight_kg !== null ? Math.round(r.weight_kg * 100) / 100 : null),
      escapeCsvCell(dispWeight),
      escapeCsvCell(unit),
      escapeCsvCell(r.reps),
      escapeCsvCell(r.rir),
      escapeCsvCell(r.duration_seconds),
      escapeCsvCell(e1rmKg !== null ? Math.round(e1rmKg * 10) / 10 : null),
    ];

    lines.push(cells.join(','));
  }

  return lines.join('\n');
}
