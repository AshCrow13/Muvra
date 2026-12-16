import {
  buildMonthGrid,
  formatDayNames,
  getIsoWeekday,
  getWeekRange,
  toDateKey,
} from '@/domain/calendar';

describe('calendar domain helpers', () => {
  test('convierte Date.getDay a ISO weekday (1=Lun .. 7=Dom)', () => {
    expect(getIsoWeekday(new Date(2026, 11, 14))).toBe(1); // Lunes
    expect(getIsoWeekday(new Date(2026, 11, 15))).toBe(2); // Martes
    expect(getIsoWeekday(new Date(2026, 11, 20))).toBe(7); // Domingo
  });

  test('formatea fechas locales y días de la semana', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(formatDayNames([5, 1, 3, 1])).toBe('Lun, Mié, Vie');
    expect(formatDayNames([])).toBe('Sin días fijos');
  });

  test('construye grilla mensual empezando en lunes con 35 o 42 celdas', () => {
    const grid = buildMonthGrid(2026, 11); // Diciembre 2026
    expect(grid.length === 35 || grid.length === 42).toBe(true);
    expect(grid[0].isoWeekday).toBe(1);
    const inMonth = grid.filter((c) => c.inCurrentMonth);
    expect(inMonth).toHaveLength(31);
  });

  test('calcula rango semanal de lunes a domingo', () => {
    const wed = new Date(2026, 11, 16, 14, 30);
    const { startMs, endMs } = getWeekRange(wed);
    expect(getIsoWeekday(new Date(startMs))).toBe(1);
    expect(getIsoWeekday(new Date(endMs))).toBe(7);
    expect(endMs - startMs).toBeGreaterThan(6 * 86400_000);
  });
});
