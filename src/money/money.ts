/** Accounts, balances and totals. Money is held in pence (whole numbers) so sums never drift. */
export type Kind = 'invest' | 'cash' | 'savings' | 'property';
export type Point = { d: string; p: number }; // d: yyyy-mm-dd (local date), p: pence
/**
 * A fund. p and gain in pence.
 * updatedAt: date (yyyy-mm-dd) the figure was last changed, by hand, by import or by the weekly price check.
 * priceAt: date of the market close the price comes from, set only when the value came from a market price.
 */
export type Holding = { ticker: string; name: string; p: number; gain?: number; updatedAt?: string; priceAt?: string };
export type Holdings = { d: string; cash: number; contributions?: number; items: Holding[] };
/** paidIn: pence, net of withdrawals. updatedAt: date (yyyy-mm-dd) any figure in the account was last changed; missing on older data. detailsAt: date the name, type, provider or paidIn was last changed by hand. */
export type Account = { id: string; name: string; kind: Kind; provider: string; points: Point[]; holdings?: Holdings; paidIn?: number; updatedAt?: string; detailsAt?: string };
export type Line = { id: string; name: string; p: number }; // pence per month
/** updatedAt: date (yyyy-mm-dd) last changed in the app; missing on older data. */
export type Monthly = { income: Line[]; bills: Line[]; updatedAt?: string };
/**
 * A card payment. p in pence: positive is spending, negative is a refund.
 * oneOff leaves it out of the monthly average; yearly counts a twelfth of it each month instead.
 */
export type Spend = { d: string; name: string; p: number; cat: string; oneOff?: boolean; yearly?: boolean };
/**
 * Private choices for the insights page, kept with the figures and never in the repo.
 * keep: names or spending types never to suggest cutting. hidden: insights marked "Not for me".
 * cashMonths: months of outgoings to keep as a cash safety net. isaUsed: pence paid into ISAs this tax year.
 */
export type Prefs = { keep?: string[]; hidden?: string[]; cashMonths?: number; isaUsed?: number };
/**
 * A plan line, in pence. acc links it to one of the accounts, so the plan can check the balance.
 * loan marks money borrowed for the purchase, to be paid back from the sale.
 */
export type PlanLine = { id: string; name: string; p: number; acc?: string; loan?: boolean };
/** A home purchase: price, extra costs, where the money comes from, and an optional sale of the current home. */
export type House = { price: number; buyBy?: string; costs: PlanLine[]; from: PlanLine[]; sell?: { p: number; by?: string } };
/** A to-do. pri: 1 do first, 2 next, 3 when you can (missing counts as 3). */
export type Task = { id: string; d: string; text: string; done?: boolean; pri?: 1 | 2 | 3 };
/** A money-saving tip written for this person, kept private with the figures. */
export type Tip = { id: string; title: string; body: string };
/** Private plans, kept with the figures and never in the repo. */
/** A date to be reminded of, such as an energy deal ending. Shown with the key dates, not on the to-do list. */
export type KeyDate = { id: string; d: string; text: string };
export type Plan = { house?: House; tasks?: Task[]; tips?: Tip[]; dates?: KeyDate[] };
export type Data = { v: 1; accounts: Account[]; monthly?: Monthly; spending?: Spend[]; prefs?: Prefs; plan?: Plan };

/** Saves a change worked out from the newest figures. Resolves to true once the save is confirmed. */
export type Change<T> = (f: (current: T) => T) => Promise<boolean>;

export const KINDS: { id: Kind; label: string }[] = [
  { id: 'invest', label: 'Investments' },
  { id: 'cash', label: 'Current accounts' },
  { id: 'savings', label: 'Savings' },
  { id: 'property', label: 'Property' },
];
export const kindLabel = (k: Kind) => KINDS.find((x) => x.id === k)?.label ?? k;

const KEY = 'fd.v1';
export const empty = (): Data => ({ v: 1, accounts: [] });

export function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const d = JSON.parse(raw) as Data;
    return Array.isArray(d.accounts) ? d : empty();
  } catch { return empty(); }
}
export function save(d: Data): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; }
}

export const today = (): string => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};
export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
export const fmt = (p: number) => gbp.format(p / 100);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtMonth = (m: string) => { const [y, mm] = m.split('-').map(Number); return `${MONTHS[mm - 1]} ${y}`; };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** Like fmtDate with the weekday first, such as Fri 18 Dec 2026. */
export const fmtDay = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return `${DAYS[new Date(y, m - 1, dd).getDay()]} ${dd} ${MONTHS[m - 1]} ${y}`; };
export const fmtDate = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MONTHS[m - 1]} ${y}`; };

/** Adds or replaces points by date, kept in date order. */
export function mergePoints(old: Point[], add: Point[]): Point[] {
  const m = new Map(old.map((x) => [x.d, x.p]));
  for (const x of add) m.set(x.d, x.p);
  return [...m].map(([d, p]) => ({ d, p })).sort((a, b) => a.d.localeCompare(b.d));
}

const isDay = (d: unknown) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const laterDate = (a?: string, b?: string) => (!a ? b : !b ? a : a > b ? a : b);

/** Marks an account as changed today. */
export const touch = (a: Account, d = today()): Account => ({ ...a, updatedAt: d });

export const latest = (a: Account): Point | undefined => a.points[a.points.length - 1];

/** Value of an account on a date: its last balance on or before that date (0 before the first). */
export function valueOn(a: Account, d: string): number {
  let v = 0;
  for (const x of a.points) { if (x.d <= d) v = x.p; else break; }
  return v;
}

/** Net worth on every date that any account has a balance. */
export function series(accounts: Account[]): Point[] {
  const dates = [...new Set(accounts.flatMap((a) => a.points.map((x) => x.d)))].sort();
  return dates.map((d) => ({ d, p: accounts.reduce((s, a) => s + valueOn(a, d), 0) }));
}

export const total = (accounts: Account[]) => accounts.reduce((s, a) => s + (latest(a)?.p ?? 0), 0);

export function byKind(accounts: Account[]) {
  return KINDS.map((k) => ({ ...k, p: total(accounts.filter((a) => a.kind === k.id)) })).filter((k) => k.p !== 0);
}

/** A date (yyyy-mm-dd) some days before another. */
export function daysBefore(d: string, n: number): string {
  const [y, m, dd] = d.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, dd - n));
  return t.toISOString().slice(0, 10);
}

/**
 * Change over the 30 days up to now, or null if no account goes back that far. Accounts first recorded since then are
 * left out and named, because adding an account is not the same as gaining money.
 */
export function change30(accounts: Account[], now = today()): { p: number; leftOut: string[] } | null {
  const cut = daysBefore(now, 30), has = accounts.filter((a) => a.points.length);
  const old = has.filter((a) => a.points[0].d <= cut);
  if (!old.length) return null;
  return { p: old.reduce((s, a) => s + valueOn(a, now) - valueOn(a, cut), 0), leftOut: has.filter((a) => a.points[0].d > cut).map((a) => a.name) };
}

/** When an account was last changed: its own date, or its latest balance on older data. */
export const lastChanged = (a: Account) => a.updatedAt ?? latest(a)?.d ?? '';

/**
 * Merges a backup into the current data without deleting anything. Where both have a figure, the newer one is kept,
 * so loading an old file never replaces newer figures. On equal dates the file wins, because it was just chosen.
 */
export function mergeBackup(cur: Data, add: Data): Data {
  const out = cur.accounts.map((a) => ({ ...a }));
  for (const b of add.accounts) {
    const i = out.findIndex((a) => a.id === b.id);
    if (i < 0) { out.push(b); continue; }
    const a = out[i], newer = lastChanged(b) >= lastChanged(a), up = laterDate(a.updatedAt, b.updatedAt);
    const next: Account = { ...a, points: newer ? mergePoints(a.points, b.points) : mergePoints(b.points, a.points) };
    // Details changed by hand carry their own date, so the weekly price update never undoes a rename.
    const details = a.detailsAt || b.detailsAt ? (b.detailsAt ?? '') >= (a.detailsAt ?? '') : newer;
    if (details) { next.name = b.name; next.kind = b.kind; next.provider = b.provider; if (b.detailsAt) next.detailsAt = b.detailsAt; }
    if (b.holdings && (!a.holdings || b.holdings.d >= a.holdings.d)) next.holdings = b.holdings;
    if (b.paidIn !== undefined && (details || (a.paidIn === undefined && !a.detailsAt))) next.paidIn = b.paidIn;
    if (up) next.updatedAt = up;
    out[i] = next;
  }
  const res: Data = { v: 1, accounts: out };
  const m = newerMonthly(cur, add);
  if (m) res.monthly = m;
  const sp = mergeSpending(cur.spending ?? [], add.spending ?? []);
  if (sp.length) res.spending = sp;
  const pr = mergePrefs(cur.prefs, add.prefs);
  if (pr) res.prefs = pr;
  const pl = mergePlan(cur.plan, add.plan);
  if (pl) res.plan = pl;
  return res;
}

/** Keeps the current house plan if there is one, and adds tasks from the backup that are not already there. */
export function mergePlan(cur?: Plan, add?: Plan): Plan | undefined {
  if (!cur && !add) return undefined;
  const out: Plan = {};
  const house = cur?.house ?? add?.house;
  if (house) out.house = house;
  const tasks = [...(cur?.tasks ?? [])];
  for (const t of add?.tasks ?? []) if (!tasks.some((x) => x.id === t.id)) tasks.push(t);
  if (tasks.length) out.tasks = tasks.sort((a, b) => a.d.localeCompare(b.d));
  const tips = cur?.tips?.length ? cur.tips : add?.tips;
  if (tips?.length) out.tips = tips;
  const dates = [...(cur?.dates ?? [])];
  for (const x of add?.dates ?? []) if (!dates.some((y) => y.id === x.id)) dates.push(x);
  if (dates.length) out.dates = dates.sort((a, b) => a.d.localeCompare(b.d));
  return out;
}

/** Monthly figures changed in the app carry a date. Without one on either side, the newest account date decides. */
function newerMonthly(cur: Data, add: Data): Monthly | undefined {
  if (!cur.monthly || !add.monthly) return cur.monthly ?? add.monthly;
  const newest = (d: Data) => d.accounts.map(lastChanged).sort().pop() ?? '';
  const dated = cur.monthly.updatedAt || add.monthly.updatedAt;
  const takeFile = dated ? (add.monthly.updatedAt ?? '') >= (cur.monthly.updatedAt ?? '') : newest(add) >= newest(cur);
  return takeFile ? add.monthly : cur.monthly;
}

/** What to show for the saved document. "Nothing saved" counts only when the server has said so. */
export function readSaved(raw: unknown, fromServer: boolean): { data: Data | null; err?: 'offline' | 'unreadable' } {
  if (raw === undefined) return fromServer ? { data: empty() } : { data: null, err: 'offline' };
  return isData(raw) ? { data: raw } : { data: null, err: 'unreadable' };
}

/** Keeps the current settings, adds any keep or hidden entries from the backup, and fills settings not yet set. */
export function mergePrefs(cur?: Prefs, add?: Prefs): Prefs | undefined {
  if (!cur && !add) return undefined;
  const uniq = (a?: string[], b?: string[]) => [...new Set([...(a ?? []), ...(b ?? [])])];
  const out: Prefs = { ...add, ...cur, keep: uniq(cur?.keep, add?.keep), hidden: uniq(cur?.hidden, add?.hidden) };
  for (const k of Object.keys(out) as (keyof Prefs)[]) if (out[k] === undefined) delete out[k];
  return out;
}

export function isData(x: unknown): x is Data {
  const d = x as Data;
  return !!d && d.v === 1 && Array.isArray(d.accounts) && d.accounts.every((a) =>
    typeof a.id === 'string' && typeof a.name === 'string' && KINDS.some((k) => k.id === a.kind) && Array.isArray(a.points)
    && a.points.every((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.d) && Number.isInteger(p.p))
    && (a.holdings === undefined || isHoldings(a.holdings))
    && (a.paidIn === undefined || Number.isInteger(a.paidIn))
    && (a.updatedAt === undefined || isDay(a.updatedAt)) && (a.detailsAt === undefined || isDay(a.detailsAt)))
    && (d.monthly === undefined || isMonthly(d.monthly))
    && (d.spending === undefined || isSpending(d.spending))
    && (d.prefs === undefined || isPrefs(d.prefs))
    && (d.plan === undefined || isPlan(d.plan));
}

const isDate = (d: unknown) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const isPlanLines = (l: unknown) => Array.isArray(l) && l.every((x: PlanLine) => typeof x.id === 'string' && typeof x.name === 'string'
  && Number.isInteger(x.p) && (x.acc === undefined || typeof x.acc === 'string') && (x.loan === undefined || typeof x.loan === 'boolean'));
export const isPlan = (x: unknown): x is Plan => {
  const p = x as Plan;
  if (!p || typeof p !== 'object') return false;
  const h = p.house;
  const okHouse = h === undefined || (Number.isInteger(h.price) && (h.buyBy === undefined || isDate(h.buyBy)) && isPlanLines(h.costs) && isPlanLines(h.from)
    && (h.sell === undefined || (Number.isInteger(h.sell.p) && (h.sell.by === undefined || isDate(h.sell.by)))));
  const okTasks = p.tasks === undefined || (Array.isArray(p.tasks) && p.tasks.every((t) => typeof t.id === 'string' && isDate(t.d)
    && typeof t.text === 'string' && (t.done === undefined || typeof t.done === 'boolean') && (t.pri === undefined || [1, 2, 3].includes(t.pri))));
  const okTips = p.tips === undefined || (Array.isArray(p.tips) && p.tips.every((t) => typeof t.id === 'string' && typeof t.title === 'string' && typeof t.body === 'string'));
  const okDates = p.dates === undefined || (Array.isArray(p.dates) && p.dates.every((x) => typeof x.id === 'string' && isDate(x.d) && typeof x.text === 'string'));
  return okHouse && okTasks && okTips && okDates;
};

const isStrings = (l: unknown) => Array.isArray(l) && l.every((x) => typeof x === 'string');
export const isPrefs = (x: unknown): x is Prefs => {
  const p = x as Prefs;
  return !!p && typeof p === 'object' && (p.keep === undefined || isStrings(p.keep)) && (p.hidden === undefined || isStrings(p.hidden))
    && (p.cashMonths === undefined || (typeof p.cashMonths === 'number' && p.cashMonths >= 0))
    && (p.isaUsed === undefined || Number.isInteger(p.isaUsed));
};

export function isHoldings(h: unknown): h is Holdings {
  const x = h as Holdings;
  return !!x && typeof x.d === 'string' && Number.isInteger(x.cash) && Array.isArray(x.items)
    && x.items.every((i) => typeof i.ticker === 'string' && typeof i.name === 'string' && Number.isInteger(i.p)
      && (i.gain === undefined || Number.isInteger(i.gain))
      && (i.updatedAt === undefined || isDay(i.updatedAt)) && (i.priceAt === undefined || isDay(i.priceAt)));
}

/** Adds or replaces a holding by ticker, largest first. */
export function setHolding(h: Holdings | undefined, item: Holding, d: string): Holdings {
  const items = (h?.items ?? []).filter((i) => i.ticker.toUpperCase() !== item.ticker.toUpperCase());
  return { cash: h?.cash ?? 0, ...h, d, items: [...items, item].sort((a, b) => b.p - a.p) };
}

/** Every holding across accounts, combined by ticker, largest first. */
export function allHoldings(accounts: Account[]) {
  const m = new Map<string, Holding & { accounts: string[] }>();
  for (const a of accounts) for (const i of a.holdings?.items ?? []) {
    const k = i.ticker.toUpperCase(), cur = m.get(k);
    if (cur) { cur.p += i.p; cur.gain = (cur.gain ?? 0) + (i.gain ?? 0); cur.accounts.push(a.name); }
    else m.set(k, { ...i, ticker: k, accounts: [a.name] });
  }
  return [...m.values()].sort((a, b) => b.p - a.p);
}

const isLines = (l: unknown) => Array.isArray(l) && l.every((x: Line) => typeof x.id === 'string' && typeof x.name === 'string' && Number.isInteger(x.p));
export const isMonthly = (m: unknown): m is Monthly => !!m && isLines((m as Monthly).income) && isLines((m as Monthly).bills)
  && ((m as Monthly).updatedAt === undefined || isDay((m as Monthly).updatedAt));
export const sumLines = (l: Line[]) => l.reduce((s, x) => s + x.p, 0);

export const isSpending = (l: unknown): l is Spend[] => Array.isArray(l) && l.every((x: Spend) =>
  /^\d{4}-\d{2}-\d{2}$/.test(x.d) && typeof x.name === 'string' && typeof x.cat === 'string' && Number.isInteger(x.p)
  && (x.oneOff === undefined || typeof x.oneOff === 'boolean') && (x.yearly === undefined || typeof x.yearly === 'boolean'));

/** Adds payments that are not already there. Two payments match on date, name and amount, and repeats are kept by count. */
export function mergeSpending(old: Spend[], add: Spend[]): Spend[] {
  const key = (x: Spend) => `${x.d}|${x.name}|${x.p}`;
  const have = new Map<string, number>();
  for (const x of old) have.set(key(x), (have.get(key(x)) ?? 0) + 1);
  const out = [...old];
  for (const x of add) { const n = have.get(key(x)) ?? 0; if (n > 0) have.set(key(x), n - 1); else out.push(x); }
  return out.sort((a, b) => a.d.localeCompare(b.d));
}

export type CountsAs = 'everyday' | 'oneOff' | 'yearly';
export const countsAs = (x: Spend): CountsAs => (x.oneOff ? 'oneOff' : x.yearly ? 'yearly' : 'everyday');
export function setCountsAs(x: Spend, k: CountsAs): Spend {
  const { oneOff: _o, yearly: _y, ...rest } = x;
  return k === 'everyday' ? rest : { ...rest, [k]: true };
}
export const addSpend = (l: Spend[], x: Spend) => [...l, x].sort((a, b) => a.d.localeCompare(b.d));
/** Swaps one payment for another, or removes it when next is null. Only the first match changes, so real repeats stay. */
export function replaceSpend(l: Spend[], old: Spend, next: Spend | null): Spend[] {
  const i = l.findIndex((x) => x.d === old.d && x.name === old.name && x.p === old.p && x.cat === old.cat && countsAs(x) === countsAs(old));
  return i < 0 ? l : [...l.slice(0, i), ...(next ? [next] : []), ...l.slice(i + 1)];
}

/** Spending per calendar month (yyyy-mm), each split by category, oldest first. One-offs are included. */
export function spendByMonth(sp: Spend[]): { m: string; cats: { cat: string; p: number }[] }[] {
  const months = new Map<string, Map<string, number>>();
  for (const x of sp) {
    const m = x.d.slice(0, 7), c = months.get(m) ?? new Map<string, number>();
    c.set(x.cat, (c.get(x.cat) ?? 0) + x.p);
    months.set(m, c);
  }
  return [...months].sort(([a], [b]) => a.localeCompare(b))
    .map(([m, c]) => ({ m, cats: [...c].map(([cat, p]) => ({ cat, p: Math.max(0, p) })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p) }));
}

/** Categories by total spend, largest first, so colours stay fixed across months. */
export const spendCats = (sp: Spend[]) => {
  const t = new Map<string, number>();
  for (const x of sp) t.set(x.cat, (t.get(x.cat) ?? 0) + x.p);
  return [...t].sort((a, b) => b[1] - a[1]).map(([c]) => c);
};

/**
 * Average spending per month. Everyday payments are averaged over the days from the first to the last (at least 30).
 * Yearly payments add a twelfth of the latest one for each name. One-offs are left out.
 */
export function spendAverage(sp: Spend[]): number {
  const reg = sp.filter((x) => !x.oneOff && !x.yearly).sort((a, b) => a.d.localeCompare(b.d));
  const yearly = new Map<string, Spend>();
  for (const x of sp) if (x.yearly && !x.oneOff && (!yearly.has(x.name) || yearly.get(x.name)!.d < x.d)) yearly.set(x.name, x);
  const perYear = [...yearly.values()].reduce((s, x) => s + x.p, 0) / 12;
  if (!reg.length) return Math.round(perYear);
  const day = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd) / 864e5; };
  const days = Math.max(30, day(reg[reg.length - 1].d) - day(reg[0].d) + 1);
  return Math.round((reg.reduce((s, x) => s + x.p, 0) / days) * (365.25 / 12) + perYear);
}

/** What was paid in (net), from the account or its holdings. */
export const paidIn = (a: Account): number | undefined => a.paidIn ?? a.holdings?.contributions;

/**
 * Profit per investment account: value now minus net money paid in.
 * This counts every fund ever held, including ones since sold, unlike per-fund gains.
 */
export function profits(accounts: Account[]) {
  return accounts.filter((a) => a.kind === 'invest' && paidIn(a) !== undefined && latest(a))
    .map((a) => { const paid = paidIn(a)!, value = latest(a)!.p; return { id: a.id, name: a.name, paid, value, profit: value - paid }; })
    .sort((x, y) => y.value - x.value);
}
