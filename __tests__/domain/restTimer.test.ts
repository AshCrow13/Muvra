import {
  adjustRestEndsAt,
  computeRemainingSeconds,
  computeRestEndsAt,
  formatCountdown,
} from '@/domain/restTimer';

describe('restTimer domain helpers', () => {
  test('calcula y ajusta restEndsAt basado en timestamps absolutos', () => {
    const now = 1_700_000_000_000;
    const endsAt = computeRestEndsAt(now, 90);
    expect(endsAt).toBe(now + 90_000);
    expect(computeRemainingSeconds(endsAt, now + 15_000)).toBe(75);
    expect(computeRemainingSeconds(endsAt, now + 95_000)).toBe(0);

    const plus15 = adjustRestEndsAt(endsAt, 15, now + 15_000);
    expect(computeRemainingSeconds(plus15, now + 15_000)).toBe(90);

    const expired = adjustRestEndsAt(now + 5_000, -15, now);
    expect(expired).toBeNull();
  });

  test('formatea MM:SS correctamente', () => {
    expect(formatCountdown(0)).toBe('00:00');
    expect(formatCountdown(75)).toBe('01:15');
    expect(formatCountdown(180)).toBe('03:00');
  });
});
