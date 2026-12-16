/**
 * Funciones puras para el temporizador de descanso basado en timestamp absoluto (restEndsAt).
 */
export function computeRestEndsAt(nowMs: number, seconds: number): number {
  const safeSeconds = Math.max(0, Math.round(seconds));
  return nowMs + safeSeconds * 1000;
}

export function computeRemainingSeconds(restEndsAt: number | null, nowMs: number): number {
  if (restEndsAt === null) return 0;
  return Math.max(0, Math.ceil((restEndsAt - nowMs) / 1000));
}

export function adjustRestEndsAt(
  restEndsAt: number | null,
  deltaSeconds: number,
  nowMs: number
): number | null {
  if (restEndsAt === null) return null;
  const next = restEndsAt + deltaSeconds * 1000;
  if (next <= nowMs) return null;
  return next;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
