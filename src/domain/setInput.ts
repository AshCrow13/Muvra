/**
 * Parsea un entero no negativo desde un campo de texto numérico.
 * - Cadena vacía -> `null` (limpiar valor)
 * - Valor negativo o no numérico -> `undefined` (rechazar sin actualizar)
 * - Entero >= 0 -> `number`
 */
export function parseNonNegativeIntInput(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const val = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(val) || val < 0) return undefined;
  return val;
}

/**
 * Parsea un decimal no negativo desde un campo de texto numérico (soporta coma o punto).
 * - Cadena vacía -> `null` (limpiar valor)
 * - Valor negativo o no numérico -> `undefined` (rechazar sin actualizar)
 * - Número >= 0 -> `number`
 */
export function parseNonNegativeFloatInput(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const val = Number.parseFloat(trimmed.replace(',', '.'));
  if (!Number.isFinite(val) || val < 0) return undefined;
  return val;
}
