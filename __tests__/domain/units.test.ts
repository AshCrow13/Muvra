import {
  formatWeight,
  fromDisplayWeight,
  getDisplayIncrement,
  getLoadUnitLabel,
  kgToLb,
  lbToKg,
  toDisplayWeight,
} from '@/domain/units';

describe('units domain helpers', () => {
  test('convierte kg <-> lb manteniendo precisión', () => {
    expect(kgToLb(100)).toBe(220.5);
    expect(lbToKg(220.462262)).toBeCloseTo(100, 2);
    expect(toDisplayWeight(80, 'kg')).toBe(80);
    expect(toDisplayWeight(80, 'lb')).toBe(176.5);
    expect(fromDisplayWeight(100, 'kg')).toBe(100);
    expect(fromDisplayWeight(220.462262, 'lb')).toBeCloseTo(100, 2);
  });

  test('mapea incrementos prácticos en lb según guía kinesiológica', () => {
    expect(getDisplayIncrement(1.0, 'lb')).toBe(2.5);
    expect(getDisplayIncrement(1.25, 'lb')).toBe(2.5);
    expect(getDisplayIncrement(2.0, 'lb')).toBe(5);
    expect(getDisplayIncrement(2.5, 'lb')).toBe(5);
    expect(getDisplayIncrement(5.0, 'lb')).toBe(10);
    expect(getDisplayIncrement(2.5, 'kg')).toBe(2.5);
    expect(getDisplayIncrement(0, 'lb')).toBe(0);
  });

  test('formatea pesos y etiquetas contextuales de carga', () => {
    expect(formatWeight(82.5, 'kg')).toBe('82.5 kg');
    expect(formatWeight(null, 'kg')).toBe('—');
    expect(getLoadUnitLabel('kg', 'total', 'barbell')).toBe('kg');
    expect(getLoadUnitLabel('kg', 'per_dumbbell', 'dumbbell')).toBe('kg / manc.');
    expect(getLoadUnitLabel('kg', 'per_side', 'dumbbell')).toBe('kg / manc. • por lado');
    expect(getLoadUnitLabel('lb', 'per_side', 'cable')).toBe('lb • por lado');
  });
});
