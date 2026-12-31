/**
 * Reads public market figures from a Google Sheet published to the web as CSV, so /money updates
 * without a redeploy. Two tabs, each published as its own CSV:
 *  - Prices: columns Ticker, Name, Symbol, Currency, Date, Close. One row per fund per day.
 *    Use Ticker FX for the dollar rate (Close = US dollars per pound).
 *  - Headlines: columns Ticker, Date, Title, Source, URL.
 * Only public market data belongs in the sheet, because anyone with the link can read it.
 */
import { parseCsv, parseDate } from './csv';
import type { Instrument, Market, News, Row } from './market';

const num = (s: string) => { const v = Number(s.replace(/[£,\s]/g, '')); return Number.isFinite(v) && v > 0 ? v : null; };

/** Last close of each month, from daily rows (the sheet holds about two years of days). */
function monthly(rows: Row[]): Row[] {
  const last = new Map<string, Row>();
  for (const r of rows) last.set(r[0].slice(0, 7), r);
  return [...last.values()];
}

export function marketFromSheets(prices: string, headlines: string, updated = new Date().toISOString()): Market | null {
  const p = parseCsv(prices);
  const h = parseCsv(headlines);
  if (p.length < 2) return null;
  const col = (rows: string[][], name: string) => rows[0].findIndex((c) => c.toLowerCase() === name.toLowerCase());
  const [T, N, S, C, D, V] = ['Ticker', 'Name', 'Symbol', 'Currency', 'Date', 'Close'].map((n) => col(p, n));
  if ([T, N, S, C, D, V].some((i) => i < 0)) return null;

  const byTicker = new Map<string, { name: string; symbol: string; currency: string; daily: Row[] }>();
  let fx: Row[] | undefined;
  for (const r of p.slice(1)) {
    const d = parseDate(r[D] ?? ''), v = num(r[V] ?? '');
    if (!d || v === null) continue;
    if (r[T].toUpperCase() === 'FX') { (fx ??= []).push([d, v]); continue; }
    const e = byTicker.get(r[T]) ?? { name: r[N], symbol: r[S], currency: r[C], daily: [] };
    e.daily.push([d, v]);
    byTicker.set(r[T], e);
  }

  const newsBy = new Map<string, News[]>();
  if (h.length > 1) {
    const [HT, HD, HTi, HS, HU] = ['Ticker', 'Date', 'Title', 'Source', 'URL'].map((n) => col(h, n));
    if ([HT, HD, HTi, HS, HU].every((i) => i >= 0)) {
      for (const r of h.slice(1)) {
        const d = parseDate(r[HD] ?? '');
        if (!d || !/^https:\/\//.test(r[HU] ?? '')) continue;
        const list = newsBy.get(r[HT]) ?? [];
        list.push({ title: r[HTi], source: r[HS], d, url: r[HU] });
        newsBy.set(r[HT], list);
      }
    }
  }

  const items: Instrument[] = [...byTicker].map(([ticker, e]) => {
    const daily = e.daily.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    return { ticker, name: e.name, symbol: e.symbol, currency: e.currency, daily, monthly: monthly(daily), news: newsBy.get(ticker) ?? [] };
  });
  if (!items.length) return null;
  fx?.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return { updated, items, fx };
}
