/**
 * Small replacements for the Angular pipes used in templates (number / date / lowercase).
 * Angular's default LOCALE_ID is en-US, so number formatting uses en-US as well.
 */

/** Angular DecimalPipe digitsInfo: `{minIntegerDigits}.{minFractionDigits}-{maxFractionDigits}` */
export function formatNumber(value: number | string, digitsInfo = '1.0-3'): string {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num)) return String(value);
  const m = /^(\d+)?\.?(\d+)?-?(\d+)?$/.exec(digitsInfo) || [];
  const minInt = m[1] ? Number(m[1]) : 1;
  const minFrac = m[2] ? Number(m[2]) : 0;
  const maxFrac = m[3] ? Number(m[3]) : Math.max(minFrac, 3);
  return new Intl.NumberFormat('en-US', {
    minimumIntegerDigits: minInt,
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(num);
}

const pad = (n: number, len = 2) => String(n).padStart(len, '0');

/** Subset of Angular DatePipe formats: yyyy, yy, MM, M, dd, d, HH, H, hh, h, mm, ss, a */
export function formatDate(value: string | number | Date, format = 'mediumDate'): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const tokens: Record<string, () => string> = {
    yyyy: () => String(date.getFullYear()),
    yy: () => String(date.getFullYear()).slice(-2),
    MM: () => pad(date.getMonth() + 1),
    M: () => String(date.getMonth() + 1),
    dd: () => pad(date.getDate()),
    d: () => String(date.getDate()),
    HH: () => pad(date.getHours()),
    H: () => String(date.getHours()),
    hh: () => pad(date.getHours() % 12 || 12),
    h: () => String(date.getHours() % 12 || 12),
    mm: () => pad(date.getMinutes()),
    ss: () => pad(date.getSeconds()),
    a: () => (date.getHours() < 12 ? 'AM' : 'PM'),
  };
  return format.replace(/yyyy|yy|MM|M|dd|d|HH|H|hh|h|mm|ss|a/g, (t) => tokens[t]());
}
