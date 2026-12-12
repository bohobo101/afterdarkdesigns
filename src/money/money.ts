/** Accounts, balances and totals. Money is held in pence (whole numbers) so sums never drift. */
export type Kind = 'invest' | 'cash' | 'savings';
export type Point = { d: string; p: number }; // d: yyyy-mm-dd (local date), p: pence
export type Account = { id: string; name: string; kind: Kind; provider: string; points: Point[] };
export type Data = { v: 1; accounts: Account[] };

export const KINDS: { id: Kind; label: string }[] = [
  { id: 'invest', label: 'Investments' },
  { id: 'cash', label: 'Current accounts' },
  { id: 'savings', label: 'Savings' },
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
export const fmtDate = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MONTHS[m - 1]} ${y}`; };

/** Adds or replaces points by date, kept in date order. */
export function mergePoints(old: Point[], add: Point[]): Point[] {
  const m = new Map(old.map((x) => [x.d, x.p]));
  for (const x of add) m.set(x.d, x.p);
  return [...m].map(([d, p]) => ({ d, p })).sort((a, b) => a.d.localeCompare(b.d));
}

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

/** Change against the net worth 30 days before the latest date, or null if there is no history that far back. */
export function change30(s: Point[]): number | null {
  if (s.length < 2) return null;
  const last = s[s.length - 1];
  const [y, m, d] = last.d.split('-').map(Number);
  const back = new Date(y, m - 1, d - 30);
  const cut = `${back.getFullYear()}-${String(back.getMonth() + 1).padStart(2, '0')}-${String(back.getDate()).padStart(2, '0')}`;
  const before = s.filter((x) => x.d <= cut);
  return before.length ? last.p - before[before.length - 1].p : null;
}

/** Merges a backup into the current data. Accounts with the same id have their balances merged; nothing is lost. */
export function mergeBackup(cur: Data, add: Data): Data {
  const out = cur.accounts.map((a) => ({ ...a }));
  for (const b of add.accounts) {
    const i = out.findIndex((a) => a.id === b.id);
    if (i < 0) out.push(b); else out[i] = { ...out[i], points: mergePoints(out[i].points, b.points) };
  }
  return { v: 1, accounts: out };
}

export function isData(x: unknown): x is Data {
  const d = x as Data;
  return !!d && d.v === 1 && Array.isArray(d.accounts) && d.accounts.every((a) =>
    typeof a.id === 'string' && typeof a.name === 'string' && KINDS.some((k) => k.id === a.kind) && Array.isArray(a.points)
    && a.points.every((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.d) && Number.isInteger(p.p)));
}
