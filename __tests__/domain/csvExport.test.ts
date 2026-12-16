import {
  buildWorkoutHistoryCsv,
  escapeCsvCell,
  type CsvWorkoutSetRow,
} from '@/domain/csvExport';

describe('csvExport RFC 4180 & formula safety', () => {
  it('escapes commas, quotes, newlines and neutralizes spreadsheet formulas', () => {
    expect(escapeCsvCell('Bench Press')).toBe('Bench Press');
    expect(escapeCsvCell('Squat, Barbell')).toBe('"Squat, Barbell"');
    expect(escapeCsvCell('Press "Strict"')).toBe('"Press ""Strict"""');
    expect(escapeCsvCell('=CMD("calc")')).toBe("'=CMD(\"\"calc\"\")".replace("'=CMD(\"\"calc\"\")", "\"'=CMD(\"\"calc\"\")\""));
    expect(escapeCsvCell(-12.5)).toBe('-12.5');
    expect(escapeCsvCell(null)).toBe('');
  });

  it('builds sorted CSV rows with kg/lb display values and e1RM', () => {
    const rows: CsvWorkoutSetRow[] = [
      {
        completed_at: Date.UTC(2026, 11, 15, 10, 30, 0),
        session_name: 'Upper A',
        exercise_name: 'Barbell Bench Press',
        exercise_name_es: 'Press de banca con barra',
        set_number: 1,
        set_type: 'working',
        tracking_type: 'weight_reps',
        weight_kg: 80,
        reps: 5,
        rir: 2,
        duration_seconds: null,
        bodyweight_kg: null,
      },
      {
        completed_at: Date.UTC(2026, 11, 14, 9, 0, 0),
        session_name: 'Warmup Day',
        exercise_name: 'Front Plank',
        exercise_name_es: 'Plancha frontal',
        set_number: 1,
        set_type: 'warmup',
        tracking_type: 'duration',
        weight_kg: null,
        reps: null,
        rir: null,
        duration_seconds: 60,
        bodyweight_kg: null,
      },
    ];

    const csvKg = buildWorkoutHistoryCsv(rows, 'kg');
    const linesKg = csvKg.split('\n');
    expect(linesKg).toHaveLength(3);
    expect(linesKg[0]).toContain('date,session_name,exercise_en,exercise_es');
    // Chronological: Dec 14 warmup first, Dec 15 bench second
    expect(linesKg[1]).toContain('Front Plank');
    expect(linesKg[1]).toContain(',60,');
    expect(linesKg[2]).toContain('Barbell Bench Press');
    expect(linesKg[2]).toContain(',80,80,kg,5,2,,');
    // Epley e1RM for 80kg x 5 reps = 80 * (1 + 5/30) = 93.3
    expect(linesKg[2]).toMatch(/,93\.3$/);

    const csvLb = buildWorkoutHistoryCsv([rows[0]], 'lb');
    expect(csvLb).toContain(',80,176.5,lb,5,');
  });
});
