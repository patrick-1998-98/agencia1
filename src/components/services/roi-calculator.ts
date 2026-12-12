/**
 * Maths and formatting for the return calculator on /servicios. Shared by the
 * server render (initial values, so the results show without JS) and the
 * browser script (live updates). Nothing leaves the browser.
 */

export interface RoiInputs {
  people: number;
  hours: number;
  rate: number;
}

export interface RoiResults {
  /** Yearly cost of the manual work, e.g. "39.000 €". */
  yearlyCost: string;
  /** Hours a year spent on repetitive tasks, e.g. "1.560 horas". */
  yearlyHours: string;
  /** Payback time for each plan price, in weeks or months. */
  paybacks: string[];
}

const WEEKS_PER_YEAR = 52;
const WEEKS_PER_MONTH = WEEKS_PER_YEAR / 12;
/** Up to this many weeks the payback is shown in weeks; beyond, in months. */
const MAX_WEEKS = 12;
export const EMPTY = '—';

/** Thousands with a dot, always (es-ES skips the separator for 4 digits). */
const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const plural = (n: number, one: string, many: string) => `${group(n)} ${n === 1 ? one : many}`;

/** A field is usable only when it is a finite number above zero. */
export const isValid = (n: number) => Number.isFinite(n) && n > 0;

export function formatPayback(weeks: number): string {
  if (weeks < 1) return 'menos de 1 semana';
  const rounded = Math.round(weeks);
  if (rounded <= MAX_WEEKS) return plural(rounded, 'semana', 'semanas');
  return plural(Math.round(weeks / WEEKS_PER_MONTH), 'mes', 'meses');
}

export function calculate({ people, hours, rate }: RoiInputs, prices: number[]): RoiResults {
  if (![people, hours, rate].every(isValid)) {
    return { yearlyCost: EMPTY, yearlyHours: EMPTY, paybacks: prices.map(() => EMPTY) };
  }
  const weeklyCost = people * hours * rate;
  const yearlyHours = people * hours * WEEKS_PER_YEAR;
  return {
    yearlyCost: `${group(weeklyCost * WEEKS_PER_YEAR)} €`,
    yearlyHours: plural(Math.round(yearlyHours), 'hora', 'horas'),
    paybacks: prices.map((price) => formatPayback(price / weeklyCost)),
  };
}
