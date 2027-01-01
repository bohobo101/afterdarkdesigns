/**
 * Market maths for the investments page. Prices are public (from /money/market.json, built at each deploy, plus newer ones from sheet.ts);
 * the values that weight them come from the signed-in person's own figures and never leave the browser.
 */
export type Row = [string, number]; // [yyyy-mm-dd, adjusted close]
export type News = { title: string; source: string; d: string; url: string };
export type Instrument = { ticker: string; name: string; symbol: string; currency: string; monthly: Row[]; daily: Row[]; news: News[] };
/**
 * fx: US dollars per pound, for shares priced in dollars. Missing on older files.
 * fileDate: when the deployed file was built, set only when newer prices from the sheet were added to it.
 */
export type Market = { updated: string; items: Instrument[]; fx?: Row[]; fileDate?: string };
export type Bar = { label: string; r: number }; // r: return as a fraction, 0.05 is 5%
export type Grain = 'week' | 'month' | 'year';

export function isMarket(x: unknown): x is Market {
  const m = x as Market;
  return !!m && typeof m.updated === 'string' && Array.isArray(m.items) && (m.fx === undefined || Array.isArray(m.fx)) && m.items.every((i) =>
    typeof i.ticker === 'string' && Array.isArray(i.monthly) && Array.isArray(i.daily) && Array.isArray(i.news));
}

const iso = (t: Date) => t.toISOString().slice(0, 10);
const back = (d: string, days: number) => { const t = new Date(`${d}T00:00:00Z`); t.setUTCDate(t.getUTCDate() - days); return iso(t); };

/** Last close on or before a date. */
export function closeOn(rows: Row[], d: string): number | undefined {
  let v: number | undefined;
  for (const [x, c] of rows) { if (x <= d) v = c; else break; }
  return v;
}

/** Return over the last n days, or null if the history does not reach that far. */
export function trailing(rows: Row[], days: number): number | null {
  if (rows.length < 2) return null;
  const [d, last] = rows[rows.length - 1];
  if (rows[0][0] > back(d, days)) return null;
  const then = closeOn(rows, back(d, days));
  return then ? last / then - 1 : null;
}

/** Funds whose prices stop more than five days before the newest ones, with the day they stop. */
export function behind(m: Market): { ticker: string; d: string }[] {
  const newest = m.updated.slice(0, 10);
  return m.items.map((i) => ({ ticker: i.ticker, d: i.daily[i.daily.length - 1]?.[0] ?? '' })).filter((x) => x.d && x.d < back(newest, 5));
}

export const PERIODS: { id: Grain; label: string; days: number }[] = [
  { id: 'week', label: 'Past week', days: 7 },
  { id: 'month', label: 'Past month', days: 30 },
  { id: 'year', label: 'Past year', days: 365 },
];

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (d: string) => { const [, m, dd] = d.split('-').map(Number); return `${dd} ${MON[m - 1]}`; };

/** Groups closes by a key and returns the change from each group's last close to the next one's. */
function grouped(rows: Row[], key: (d: string) => string, label: (k: string, last: string) => string): Bar[] {
  const ends: { k: string; d: string; c: number }[] = [];
  for (const [d, c] of rows) {
    const k = key(d);
    if (ends.length && ends[ends.length - 1].k === k) ends[ends.length - 1] = { k, d, c }; else ends.push({ k, d, c });
  }
  return ends.slice(1).map((e, i) => ({ label: label(e.k, e.d), r: e.c / ends[i].c - 1 }));
}

const weekKey = (d: string) => { const t = new Date(`${d}T00:00:00Z`); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return iso(t); };

/** Weekly (last 12), monthly (last 12) or calendar-year (last 5, this year so far) returns. */
export function breakdown(i: Instrument, g: Grain): Bar[] {
  if (g === 'week') return grouped(i.daily, weekKey, (k) => short(k)).slice(-12);
  if (g === 'month') return grouped(i.daily.length > 260 ? i.daily : i.monthly, (d) => d.slice(0, 7), (k) => `${MON[+k.slice(5) - 1]} ${k.slice(2, 4)}`).slice(-12);
  const yr = new Date().getUTCFullYear().toString();
  return grouped(i.monthly, (d) => d.slice(0, 4), (k) => (k === yr ? `${k} so far` : k)).slice(-6);
}

/** Today's mix: weights by current value, kept only for funds that have prices. */
export type Weight = { ticker: string; w: number };
export function weights(values: { ticker: string; p: number }[], m: Market): Weight[] {
  const have = values.filter((v) => v.p > 0 && m.items.some((i) => i.ticker === v.ticker));
  const tot = have.reduce((s, v) => s + v.p, 0);
  return tot ? have.map((v) => ({ ticker: v.ticker, w: v.p / tot })) : [];
}

/** How today's mix would have done: each period's fund returns, weighted. Periods missing a fund are reweighted. */
export function mixBreakdown(m: Market, ws: Weight[], g: Grain): Bar[] {
  const per = ws.map((w) => ({ w: w.w, bars: breakdown(m.items.find((i) => i.ticker === w.ticker)!, g) }));
  const labels = [...new Set(per.flatMap((p) => p.bars.map((b) => b.label)))];
  const order = per.reduce((a, p) => (p.bars.length > a.length ? p.bars : a), [] as Bar[]).map((b) => b.label);
  return (order.length ? order : labels).map((label) => {
    let s = 0, wt = 0;
    for (const p of per) { const b = p.bars.find((x) => x.label === label); if (b) { s += p.w * b.r; wt += p.w; } }
    return { label, r: wt ? s / wt : 0 };
  });
}

export function mixTrailing(m: Market, ws: Weight[], days: number): number | null {
  let s = 0, wt = 0;
  for (const w of ws) { const r = trailing(m.items.find((i) => i.ticker === w.ticker)!.daily, days); if (r !== null) { s += w.w * r; wt += w.w; } }
  return wt ? s / wt : null;
}

/** Month-on-month returns, keyed by yyyy-mm, from the monthly closes. The current, partial month is left out. */
export function monthReturns(rows: Row[]): Map<string, number> {
  const out = new Map<string, number>();
  const cur = iso(new Date()).slice(0, 7);
  const full = rows.filter(([d]) => d.slice(0, 7) < cur);
  for (let i = 1; i < full.length; i++) out.set(full[i][0].slice(0, 7), full[i][1] / full[i - 1][1] - 1);
  return out;
}

/**
 * The mix's weighted return in each past month. A month counts when funds making up at least half of today's mix
 * have a price for it; funds with no price that month are left out and the rest reweighted. This keeps a long
 * history even when one fund is new.
 */
export function mixMonths(m: Market, ws: Weight[], cover = 0.5): number[] {
  const maps = ws.map((w) => ({ w: w.w, r: monthReturns(m.items.find((i) => i.ticker === w.ticker)!.monthly) }));
  const keys = [...new Set(maps.flatMap((x) => [...x.r.keys()]))].sort();
  const out: number[] = [];
  for (const k of keys) {
    let s = 0, wt = 0;
    for (const x of maps) { const r = x.r.get(k); if (r !== undefined) { s += x.w * r; wt += x.w; } }
    if (wt >= cover) out.push(s / wt);
  }
  return out;
}

/** Small seeded generator so the same prices always give the same picture. */
function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const q = (sorted: number[], p: number) => { const i = (sorted.length - 1) * p, lo = Math.floor(i); return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (i - lo); };

export type Fan = { month: number; p10: number; p25: number; p50: number; p75: number; p90: number }[];

/**
 * Historical bootstrap (a Monte Carlo method): build many possible next years by drawing real past months at random,
 * with replacement, and see where they end. It keeps the real ups, downs and big drops, and assumes nothing beyond
 * "the next year will be made of months like the past ones". Values are growth of 1 (1.05 is up 5%).
 */
export function simulate(months: number[], horizon = 12, paths = 4000, seed = 7): Fan {
  const r = rng(seed);
  const at: number[][] = Array.from({ length: horizon + 1 }, () => []);
  for (let p = 0; p < paths; p++) {
    let v = 1;
    at[0].push(v);
    for (let h = 1; h <= horizon; h++) { v *= 1 + months[Math.floor(r() * months.length)]; at[h].push(v); }
  }
  return at.map((xs, month) => { const s = xs.sort((a, b) => a - b); return { month, p10: q(s, 0.1), p25: q(s, 0.25), p50: q(s, 0.5), p75: q(s, 0.75), p90: q(s, 0.9) }; });
}

/** Every real 12-month stretch in the history: worst, typical and best, and how often it ended down. */
export function rolling(months: number[], span = 12) {
  const out: number[] = [];
  for (let i = 0; i + span <= months.length; i++) out.push(months.slice(i, i + span).reduce((v, r) => v * (1 + r), 1) - 1);
  if (!out.length) return null;
  const s = [...out].sort((a, b) => a - b);
  return { n: s.length, worst: s[0], median: q(s, 0.5), best: s[s.length - 1], down: out.filter((x) => x < 0).length / out.length };
}

/** Average yearly return and yearly volatility (standard deviation), from monthly returns. */
export function stats(months: number[]) {
  const n = months.length;
  if (n < 2) return null;
  const logs = months.map((r) => Math.log(1 + r));
  const mean = logs.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(logs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  return { years: n / 12, growth: Math.exp(mean * 12) - 1, vol: sd * Math.sqrt(12) };
}

const pc = new Intl.NumberFormat('en-GB', { style: 'percent', maximumFractionDigits: 1, minimumFractionDigits: 1 });
/** "up 4.2%" or "down 1.0%", so the direction is in words, never colour alone. */
export const pctWords = (r: number) => (Math.abs(r) < 0.0005 ? 'no change' : `${r > 0 ? 'up' : 'down'} ${pc.format(Math.abs(r))}`);
export const pctSigned = (r: number) => `${r > 0 ? '+' : r < 0 ? '−' : ''}${pc.format(Math.abs(r))}`;
export const pct = (r: number) => pc.format(r);

/** Nice round gridline values covering lo..hi, about n of them. */
export function ticks(lo: number, hi: number, n = 4): number[] {
  const span = hi - lo || Math.abs(hi) || 1, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((x) => x >= raw)!;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}
