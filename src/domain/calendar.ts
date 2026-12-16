import type { AppLanguage } from './types';

const DAY_LABELS_SHORT_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const DAY_LABELS_SHORT_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_LETTERS_ES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DAY_LETTERS_EN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];
const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export interface CalendarCell {
  date: Date;
  dateKey: string;
  dayOfMonth: number;
  isoWeekday: number; // 1 = Lun .. 7 = Dom
  inCurrentMonth: boolean;
}

/**
 * Convierte Date.getDay() (0=Dom..6=Sáb) a ISO weekday (1=Lun..7=Dom).
 */
export function getIsoWeekday(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

/**
 * Formatea una fecha local como YYYY-MM-DD sin desfase UTC.
 */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayLetter(isoWeekday: number, lang: AppLanguage = 'es'): string {
  const letters = lang === 'en' ? DAY_LETTERS_EN : DAY_LETTERS_ES;
  return letters[isoWeekday - 1] ?? '?';
}

export function getMonthLabel(year: number, monthIndex: number, lang: AppLanguage = 'es'): string {
  const months = lang === 'en' ? MONTH_NAMES_EN : MONTH_NAMES_ES;
  return `${months[monthIndex] ?? ''} ${year}`;
}

export function formatDayNames(days: number[], lang: AppLanguage = 'es'): string {
  if (!days || days.length === 0) {
    return lang === 'en' ? 'Flexible days' : 'Sin días fijos';
  }
  const labels = lang === 'en' ? DAY_LABELS_SHORT_EN : DAY_LABELS_SHORT_ES;
  const sorted = [...new Set(days)]
    .filter((d) => d >= 1 && d <= 7)
    .sort((a, b) => a - b);
  return sorted.map((d) => labels[d - 1]).join(', ');
}

/**
 * Devuelve el rango [startMs, endMs] de la semana ISO (lunes 00:00:00.000 a domingo 23:59:59.999).
 */
export function getWeekRange(date: Date): { startMs: number; endMs: number } {
  const iso = getIsoWeekday(date);
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - (iso - 1), 0, 0, 0, 0);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 23, 59, 59, 999);
  return { startMs: start.getTime(), endMs: end.getTime() };
}

/**
 * Devuelve el rango [startMs, endMs] completo de un mes calendario.
 */
export function getMonthRange(year: number, monthIndex: number): { startMs: number; endMs: number } {
  const start = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const end = new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);
  return { startMs: start.getTime(), endMs: end.getTime() };
}

/**
 * Construye la grilla mensual empezando siempre en lunes (35 o 42 celdas).
 */
export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const leading = getIsoWeekday(firstDay) - 1;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = leading + daysInMonth > 35 ? 42 : 35;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(year, monthIndex, 1 - leading + i);
    cells.push({
      date: d,
      dateKey: toDateKey(d),
      dayOfMonth: d.getDate(),
      isoWeekday: getIsoWeekday(d),
      inCurrentMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}
