/**
 * Adds the newest prices from a published Google Sheet to the prices file built at the last deploy, so /money stays
 * current without a redeploy. The sheet fills itself in with GOOGLEFINANCE. Only public prices belong in it, because
 * anyone with the link can read it.
 *
 * Each fund takes two columns in the sheet:
 *   row 1: our ticker, (blank)            FX is the dollar rate: US dollars per pound
 *   row 2: Google's symbol, currency      GBX is pence
 *   row 3: date and latest price           a fund Google does not cover shows #N/A and is skipped
 *   row 4 on: Date, Close                 about a year of daily closes
 */
import { parseCsv, parseDate } from './csv';
import type { Instrument, Market, Row } from './market';

/** The sheet's "Publish to web" CSV link, which shows the Prices tab only.
 * Blank means the page uses the deployed prices file alone. */
export const PRICES_CSV =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vQo3BrBi_Xk8kVKUjM6bCsQJO627KByqggl9R4zW375Jkiy1oukUBFrEYH_GA06nErJnnMKC1PV58JB/pub?gid=0&single=true&output=csv';

const num = (s = '') => { const v = Number(s.replace(/[£$,\s]/g, '')); return s && Number.isFinite(v) && v > 0 ? v : null; };
type Column = { currency: string; rows: Row[] };

export function readSheet(csv: string): Map<string, Column> {
  const g = parseCsv(csv);
  const out = new Map<string, Column>();
  (g[0] ?? []).forEach((ticker, c) => {
    if (!ticker) return;
    const days = new Map<string, number>();
    // Row 3 first, then the closes, so that a day's official close replaces its last traded price.
    for (const r of g.slice(2)) {
      const d = parseDate(r[c] ?? ''), v = num(r[c + 1]);
      if (d && v !== null) days.set(d, v);
    }
    const rows = [...days].sort((a, b) => (a[0] < b[0] ? -1 : 1));
    if (rows.length) out.set(ticker.toUpperCase(), { currency: g[1]?.[c + 1] ?? '', rows });
  });
  return out;
}

/** Google's pence are GBX and Yahoo's are GBp. Null when the two currencies cannot be matched. */
function scale(sheet: string, file: string): number | null {
  const pence = (c: string) => c === 'GBX' || c === 'GBp';
  if (sheet === file || (pence(sheet) && pence(file))) return 1;
  if (pence(sheet) && file === 'GBP') return 0.01;
  if (sheet === 'GBP' && pence(file)) return 100;
  return null;
}

/**
 * Joins newer rows to the file's rows. The file's last day may have been fetched before the market closed, so the
 * sheet replaces it. The two must share an earlier day and agree on its price within 5%, which catches a wrong fund,
 * a share split or mixed-up pounds and pence. If not, the file's rows are kept as they are.
 */
function join(file: Row[], sheet: Row[], by: number): Row[] {
  if (file.length < 2) return file;
  const last = file[file.length - 1][0];
  const seen = new Map(sheet);
  const shared = file.slice(0, -1).reverse().find(([d]) => seen.has(d));
  if (!shared || Math.abs((seen.get(shared[0])! * by) / shared[1] - 1) > 0.05) return file;
  const fresh = sheet.filter(([d]) => d >= last).map(([d, v]) => [d, +(v * by).toFixed(4)] as Row);
  return fresh.length ? [...file.slice(0, -1), ...(fresh[0][0] === last ? [] : [file[file.length - 1]]), ...fresh] : file;
}

/** Month-end closes: the file's months, with its last month onwards taken from the joined daily closes. */
function months(file: Row[], daily: Row[]): Row[] {
  if (!file.length) return file;
  const from = file[file.length - 1][0].slice(0, 7);
  const ends = new Map<string, Row>();
  for (const r of daily) if (r[0].slice(0, 7) >= from) ends.set(r[0].slice(0, 7), r);
  return ends.size ? [...file.filter(([d]) => d.slice(0, 7) < from), ...ends.values()] : file;
}

export function addSheet(m: Market, csv: string): Market {
  const sheet = readSheet(csv);
  let used = false;
  const items = m.items.map((i): Instrument => {
    const s = sheet.get(i.ticker.toUpperCase());
    const by = s ? scale(s.currency, i.currency) : null;
    if (!s || by === null) return i;
    const daily = join(i.daily, s.rows, by);
    if (daily === i.daily) return i;
    used = true;
    return { ...i, daily, monthly: months(i.monthly, daily) };
  });
  if (!used) return m;
  const rate = sheet.get('FX');
  const fx = m.fx && rate ? join(m.fx, rate.rows, 1) : m.fx;
  const updated = items.map((i) => i.daily[i.daily.length - 1]?.[0] ?? '').sort().pop()!;
  return { ...m, updated, items, fx, fileDate: m.updated.slice(0, 10) };
}

/** The newest prices, or the file unchanged if the sheet is not set up, slow or broken. */
export async function withSheet(m: Market, url = PRICES_CSV): Promise<Market> {
  if (!url) return m;
  try {
    const r = await fetch(url, { cache: 'no-cache', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) });
    return r.ok ? addSheet(m, await r.text()) : m;
  } catch { return m; }
}
