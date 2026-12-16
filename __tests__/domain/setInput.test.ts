import {
  parseNonNegativeFloatInput,
  parseNonNegativeIntInput,
} from '@/domain/setInput';

describe('setInput (MUV-01)', () => {
  test('parseNonNegativeIntInput acepta enteros >= 0 y cadena vacía como null', () => {
    expect(parseNonNegativeIntInput('')).toBeNull();
    expect(parseNonNegativeIntInput('   ')).toBeNull();
    expect(parseNonNegativeIntInput('0')).toBe(0);
    expect(parseNonNegativeIntInput('12')).toBe(12);
    expect(parseNonNegativeIntInput(' 45 ')).toBe(45);
  });

  test('parseNonNegativeIntInput rechaza valores negativos y no numéricos', () => {
    expect(parseNonNegativeIntInput('-1')).toBeUndefined();
    expect(parseNonNegativeIntInput('-45')).toBeUndefined();
    expect(parseNonNegativeIntInput('abc')).toBeUndefined();
    expect(parseNonNegativeIntInput('-')).toBeUndefined();
  });

  test('parseNonNegativeFloatInput acepta decimales >= 0 (punto y coma) y cadena vacía como null', () => {
    expect(parseNonNegativeFloatInput('')).toBeNull();
    expect(parseNonNegativeFloatInput('0')).toBe(0);
    expect(parseNonNegativeFloatInput('82.5')).toBe(82.5);
    expect(parseNonNegativeFloatInput('82,5')).toBe(82.5);
  });

  test('parseNonNegativeFloatInput rechaza valores negativos y no numéricos', () => {
    expect(parseNonNegativeFloatInput('-0.5')).toBeUndefined();
    expect(parseNonNegativeFloatInput('-100')).toBeUndefined();
    expect(parseNonNegativeFloatInput('xyz')).toBeUndefined();
  });
});
