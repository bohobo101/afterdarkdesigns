/** Plans page logic: home purchase sums, dates coming up, and suggestions. Pure functions, so they can be tested. */
import { pcopy as c } from './plan-copy';
import { ISA_ALLOWANCE } from './insights';
import { fmt, fmtDate, latest, spendAverage, sumLines, type Data, type House, type Task } from './money';

const day = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd) / 864e5; };
export const daysBetween = (from: string, to: string) => Math.round(day(to) - day(from));
const addDays = (d: string, n: number) => new Date((day(d) + n) * 864e5).toISOString().slice(0, 10);

/** Totals for a home plan. gap is positive when money is still to find, negative when there is some to spare. */
export function houseSums(h: House) {
  const costs = sumLines(h.costs), needed = h.price + costs, from = sumLines(h.from);
  const loans = sumLines(h.from.filter((x) => x.loan));
  const back = h.sell ? Math.max(0, h.sell.p - loans) : 0;
  return { costs, needed, from, gap: needed - from, loans, back };
}

export type Upcoming = { id: string; d: string; text: string };
export const WINDOW = 92; // about three months

/** Open to-dos, most important first, then by date. */
export const todo = (tasks: Task[]) => tasks.filter((t) => !t.done).sort((a, b) => (a.pri ?? 3) - (b.pri ?? 3) || a.d.localeCompare(b.d));

/** Key dates in the next three months, soonest first: saved reminders, the home plan and the tax year. To-dos are listed separately. */
export function upcoming(data: Data, now: string): Upcoming[] {
  const end = addDays(now, WINDOW);
  const inWin = (d?: string) => !!d && d >= now && d <= end;
  const out: Upcoming[] = [];
  const h = data.plan?.house;
  for (const x of data.plan?.dates ?? []) if (inWin(x.d)) out.push({ id: x.id, d: x.d, text: x.text });
  if (inWin(h?.buyBy)) out.push({ id: 'auto-buy', d: h!.buyBy!, text: c.auto.buy });
  if (inWin(h?.sell?.by)) out.push({ id: 'auto-sell', d: h!.sell!.by!, text: c.auto.sell });
  const y = Number(now.slice(0, 4));
  const isaUsed = data.prefs?.isaUsed;
  for (const yr of [y, y + 1]) {
    const dates: [string, string][] = [
      [`${yr}-01-31`, c.auto.saTax],
      [`${yr}-04-05`, c.auto.taxYearEnd(isaUsed === undefined ? undefined : fmt(Math.max(0, ISA_ALLOWANCE - isaUsed)))],
      [`${yr}-04-06`, c.auto.taxYearStart],
      [`${yr}-07-31`, c.auto.payOnAccount],
      [`${yr}-10-05`, c.auto.saRegister],
    ];
    for (const [d, text] of dates) if (inWin(d)) out.push({ id: `auto-${d}`, d, text });
  }
  return out.sort((a, b) => a.d.localeCompare(b.d));
}

/** General suggestions for moving money, worked out from balances and the home plan. */
export function moves(data: Data, now: string): string[] {
  const out: string[] = [];
  const byId = new Map(data.accounts.map((a) => [a.id, a]));
  const bills = sumLines(data.monthly?.bills ?? []), card = data.spending?.length ? spendAverage(data.spending) : 0;
  const twoMonths = (bills + card) * 2;
  if (bills + card > 0) for (const a of data.accounts.filter((x) => x.kind === 'cash')) {
    const extra = (latest(a)?.p ?? 0) - twoMonths;
    if (extra >= 100000) out.push(c.moves.spareCash(a.name, fmt(Math.floor(extra / 10000) * 10000)));
  }
  const h = data.plan?.house;
  if (h) {
    const soon = !!h.buyBy && daysBetween(now, h.buyBy) <= 366 && daysBetween(now, h.buyBy) >= 0;
    for (const l of h.from) {
      const a = l.acc ? byId.get(l.acc) : undefined;
      if (!a) continue;
      const bal = latest(a)?.p ?? 0;
      if (l.p > bal) out.push(c.moves.notEnough(a.name, fmt(bal), fmt(l.p)));
      if (soon && a.kind === 'invest') out.push(c.moves.investedSoon(a.name, fmt(l.p), fmtDate(h.buyBy!)));
    }
    if (h.sell && (!h.sell.by || !h.buyBy || h.buyBy < h.sell.by)) out.push(c.moves.surcharge);
    const { back } = houseSums(h);
    if (h.sell && back > 0) out.push(c.moves.refill(fmt(back)));
    if (h.from.some((x) => x.loan)) out.push(c.moves.loanWrite);
  }
  return out;
}
