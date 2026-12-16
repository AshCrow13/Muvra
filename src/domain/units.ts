import type { AppLanguage, LoadInputMode, WeightUnit } from './types';

export const KG_TO_LB = 2.20462262;

/**
 * Convierte kilogramos a libras redondeando al paso indicado (por defecto 0.5 lb).
 */
export function kgToLb(kg: number, step = 0.5): number {
  if (!Number.isFinite(kg) || kg <= 0) return 0;
  const raw = kg * KG_TO_LB;
  return Math.round(raw / step) * step;
}

/**
 * Convierte libras a kilogramos con precisión de 3 decimales para persistencia en SQLite.
 */
export function lbToKg(lb: number): number {
  if (!Number.isFinite(lb) || lb <= 0) return 0;
  return Math.round((lb / KG_TO_LB) * 1000) / 1000;
}

/**
 * Convierte un valor almacenado en kg a la unidad visible del usuario.
 */
export function toDisplayWeight(kg: number | null | undefined, unit: WeightUnit): number | null {
  if (kg === null || kg === undefined || !Number.isFinite(kg)) return null;
  if (unit === 'kg') return Math.round(kg * 100) / 100;
  return kgToLb(kg, 0.5);
}

/**
 * Convierte el valor ingresado en UI a kg para guardarlo en SQLite.
 */
export function fromDisplayWeight(value: number | null | undefined, unit: WeightUnit): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  if (unit === 'kg') return Math.round(value * 1000) / 1000;
  return lbToKg(value);
}

/**
 * Devuelve un incremento práctico según la unidad del usuario (docs/GUIA_KINESIOLOGIA_Y_CARGA.md).
 */
export function getDisplayIncrement(incrementKg: number, unit: WeightUnit): number {
  if (unit === 'kg') return incrementKg;
  if (incrementKg <= 0) return 0;
  if (incrementKg <= 1.25) return 2.5;
  if (incrementKg <= 2.5) return 5;
  if (incrementKg <= 5) return 10;
  return Math.round((incrementKg * KG_TO_LB) / 2.5) * 2.5;
}

/**
 * Formatea un peso almacenado en kg con su unidad visible.
 */
export function formatWeight(kg: number | null | undefined, unit: WeightUnit): string {
  const val = toDisplayWeight(kg, unit);
  if (val === null) return '—';
  const clean = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(1)));
  return `${clean} ${unit}`;
}

/**
 * Devuelve la etiqueta contextual de carga según unidad, modo de carga y equipamiento.
 */
export function getLoadUnitLabel(
  unit: WeightUnit,
  loadInputMode: LoadInputMode,
  equipment: string | null,
  lang: AppLanguage = 'es'
): string {
  const isEn = lang === 'en';
  if (loadInputMode === 'per_side' && equipment === 'dumbbell') {
    return isEn ? `${unit} / DB • per side` : `${unit} / manc. • por lado`;
  }
  if (loadInputMode === 'per_dumbbell') {
    return isEn ? `${unit} / DB` : `${unit} / manc.`;
  }
  if (loadInputMode === 'per_side') {
    return isEn ? `${unit} • per side` : `${unit} • por lado`;
  }
  return unit;
}
