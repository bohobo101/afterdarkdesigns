/**
 * Change in value over past months, worked out in the browser from the person's own holdings and public past prices.
 * It assumes today's holdings were held the whole time: each fund's value now is scaled by how its price has moved.
 * Cash is held flat. The "since the beginning" row is separate: balance now less money paid in.
 */
import { fundName } from './funds';
import { closeOn, type Market, type Row } from './market';
import { daysBefore, latest, paidIn, type Account, type Holding, type Holdings } from './money';

/** p: change in pence. r: change as a fraction of the starting value. */
export type Change = { p: number; r: number };
/** How far back a row looks: the last week, a number of months, or since the beginning. */
export type Span = 'week' | number | 'start';
export type Period = { span: Span; total: Change | null; accounts: (Change | null)[] };
export type Returns = { accounts: { id: string; name: string }[]; rows: Period[]; from: string; to: string; noPrice: string[]; leftOut: string[] };

/** The same day n months earlier, or the last day of that month if it is shorter. */
export function monthsBefore(d: string, n: number): string {
  const [y, m, dd] = d.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 - n, Math.min(dd, last))).toISOString().slice(0, 10);
}

/** Last close on or before a date, ignoring one more than 10 days old, so a gap in prices never looks like "no change". */
function near(rows: Row[], d: string): number | undefined {
  const upTo = rows.filter(([x]) => x <= d);
  return upTo.length && upTo[upTo.length - 1][0] >= daysBefore(d, 10) ? closeOn(upTo, d) : undefined;
}

/** The date a holding's value belongs to: its market close if known, otherwise when it was last changed. */
const valuedOn = (i: Holding, h: Holdings) => i.priceAt ?? i.updatedAt ?? h.d;

/** What a holding was worth a week or n months before it was last updated, in pence, or null without prices for both dates. */
export function valueBefore(i: Holding, h: Holdings, span: 'week' | number, m: Market): number | null {
  const f = m.items.find((x) => x.ticker === i.ticker.toUpperCase());
  if (!f) return null;
  // Periods are counted back from the day the figure was updated, which can be a day or more after the market close it uses.
  const now = valuedOn(i, h), upd = i.updatedAt ?? h.d, day = upd > now ? upd : now;
  const then = span === 'week' ? daysBefore(day, 7) : monthsBefore(day, span);
  const c1 = near(f.daily, now), c0 = near(f.daily, then);
  if (!c1 || !c0) return null;
  if (/^gb[px]$/i.test(f.currency)) return i.p * (c0 / c1);
  if (f.currency !== 'USD') return null;
  const x1 = near(m.fx ?? [], now), x0 = near(m.fx ?? [], then); // US dollars per pound
  return x1 && x0 ? i.p * (c0 / c1) * (x1 / x0) : null;
}

const change = (now: number, then: number): Change | null => (then > 0 ? { p: Math.round(now - then), r: now / then - 1 } : null);

export function returns(all: Account[], m: Market, months = 12): Returns | null {
  const invest = all.filter((a) => a.kind === 'invest' && latest(a));
  const isa = (a: Account) => (/\bISA\b/i.test(a.name) ? 0 : 1);
  const accs = invest.filter((a) => a.holdings?.items.length).sort((a, b) => isa(a) - isa(b) || latest(b)!.p - latest(a)!.p);
  if (!accs.length) return null;
  const noPrice = new Set<string>();
  const row = (span: Span, pairs: ({ now: number; then: number } | null)[]): Period => ({
    span,
    accounts: pairs.map((x) => x && change(x.now, x.then)),
    total: pairs.every((x) => x) ? change(pairs.reduce((s, x) => s + x!.now, 0), pairs.reduce((s, x) => s + x!.then, 0)) : null,
  });
  const spans: ('week' | number)[] = ['week', ...Array.from({ length: months }, (_, k) => k + 1)];
  const rows = spans.map((span) => row(span, accs.map((a) => {
    const h = a.holdings!;
    let now = h.cash, then = h.cash, ok = true;
    for (const i of h.items) {
      const v = valueBefore(i, h, span, m);
      if (v === null) { ok = false; noPrice.add(fundName(i.ticker.toUpperCase(), i.name)); } else { now += i.p; then += v; }
    }
    return ok ? { now, then } : null;
  })));
  rows.push(row('start', accs.map((a) => { const paid = paidIn(a); return paid === undefined ? null : { now: latest(a)!.p, then: paid }; })));
  const dates = accs.flatMap((a) => a.holdings!.items.map((i) => valuedOn(i, a.holdings!))).sort();
  return {
    accounts: accs.map((a) => ({ id: a.id, name: a.name })), rows, from: dates[0], to: dates[dates.length - 1],
    noPrice: [...noPrice], leftOut: invest.filter((a) => !accs.includes(a)).map((a) => a.name),
  };
}
