/** Reads balance history from a bank or broker CSV export. Everything happens on the device. */
import type { Point } from './money';

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  const t = text.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows.map((r) => r.map((x) => x.trim()));
}

const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = (n: number) => String(n).padStart(2, '0');
const ok = (y: number, m: number, d: number) => m >= 1 && m <= 12 && d >= 1 && d <= new Date(Date.UTC(y, m, 0)).getUTCDate() ? `${y}-${pad(m)}-${pad(d)}` : null;

/** UK date formats first: 31/12/2026, 31-12-26, 2026-12-31, 31 Dec 2026. Any time after the date is ignored. */
export function parseDate(s: string): string | null {
  const v = s.trim();
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return ok(+m[1], +m[2], +m[3]);
  m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})\b/);
  if (m) return ok(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
  m = v.match(/^(\d{1,2})[ -]([A-Za-z]{3})[A-Za-z]*[ -](\d{2,4})\b/);
  if (m) { const mo = MON.indexOf(m[2].toLowerCase()) + 1; return mo ? ok(m[3].length === 2 ? 2000 + +m[3] : +m[3], mo, +m[1]) : null; }
  return null;
}

/** "£1,234.56", "-12", "(12.00)" and "1234.5 GBP" all read as pence. Anything with other words or letters is refused, not guessed at. */
export function parseMoney(s: string): number | null {
  const v = s.trim().replace(/gbp|[£\s]/gi, '').replace(/[\u2212\u2013]/g, '-');
  const m = v.match(/^(\(?)([-+]?)(\d[\d,]*(?:\.\d*)?|\.\d+)(-?)(\)?)$/);
  if (!m || !!m[1] !== !!m[5]) return null;
  const p = Math.round(parseFloat(m[3].replace(/,/g, '')) * 100);
  return m[1] || m[2] === '-' || m[4] ? -p : p;
}

export type Guess = { header: string[]; rows: string[][]; dateCol: number; valueCol: number };

/**
 * Finds the header row and guesses which columns hold the date and the balance. It never guesses a payments column
 * such as "Amount", because that would save each payment as if it were the whole balance.
 */
export function guess(text: string): Guess | null {
  const all = parseCsv(text);
  if (all.length < 2) return null;
  const hi = Math.max(0, all.findIndex((r) => r.some((c) => /date|time/i.test(c))));
  const header = all[hi];
  const rows = all.slice(hi + 1);
  const find = (re: RegExp) => header.findIndex((h) => re.test(h));
  let dateCol = find(/date/i);
  if (dateCol < 0) dateCol = find(/time/i);
  let valueCol = find(/balance/i);
  if (valueCol < 0) valueCol = find(/value|total/i);
  return { header, rows, dateCol, valueCol };
}

/**
 * One balance per day. Files can be newest first or oldest first; the latest row of each day wins.
 * skipped counts rows left out because the date or balance could not be read, or the date is after max.
 */
export function readRows(g: Guess, dateCol: number, valueCol: number, max = '9999-12-31'): { points: Point[]; skipped: number } {
  const got = g.rows.map((r) => ({ d: parseDate(r[dateCol] ?? ''), p: parseMoney(r[valueCol] ?? '') }))
    .filter((x): x is Point => x.d !== null && x.p !== null && x.d <= max);
  const skipped = g.rows.length - got.length;
  if (got.length && got[0].d > got[got.length - 1].d) got.reverse();
  const m = new Map<string, number>();
  for (const x of got) m.set(x.d, x.p);
  return { points: [...m].map(([d, p]) => ({ d, p })).sort((a, b) => a.d.localeCompare(b.d)), skipped };
}
