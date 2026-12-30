// Made-up prices and headlines for tests and screenshots. Not real market data.
import type { Instrument, Market, Row } from '../src/money/market';

function walk(seed: number, start: number, drift: number, vol: number, days: number, end: string): Row[] {
  let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const out: Row[] = [];
  const t = new Date(`${end}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() - days);
  let p = start;
  for (let i = 0; i <= days; i++, t.setUTCDate(t.getUTCDate() + 1)) {
    if (t.getUTCDay() === 0 || t.getUTCDay() === 6) continue;
    const z = Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
    p *= Math.exp(drift / 252 + (vol / Math.sqrt(252)) * z);
    out.push([t.toISOString().slice(0, 10), +p.toFixed(4)]);
  }
  return out;
}

export function sampleMarket(end = '2026-12-11'): Market {
  const spec: [string, string, number, number, number][] = [
    ['XMWX', 'Xtrackers MSCI World ex USA UCITS ETF 1C', 0.09, 0.15, 1], ['FWRG', 'Invesco FTSE All-World UCITS ETF Acc', 0.08, 0.14, 2],
    ['EMIM', 'iShares Core MSCI EM IMI UCITS ETF (Acc)', 0.05, 0.19, 3], ['TECW', 'SPDR MSCI World Technology UCITS ETF (Acc)', 0.15, 0.24, 4],
    ['SGLN', 'iShares Physical Gold ETC', 0.07, 0.15, 5], ['NVO', 'Novo Nordisk A/S', 0.06, 0.32, 6],
  ];
  const items: Instrument[] = spec.map(([ticker, name, mu, vol, seed]) => {
    const daily = walk(seed * 7919, 100, mu, vol, 3650, end);
    const monthly = daily.filter((x, i) => i === daily.length - 1 || daily[i + 1][0].slice(0, 7) !== x[0].slice(0, 7)).map(([d, c]) => [`${d.slice(0, 7)}-01`, c] as Row);
    return {
      ticker, name, symbol: ticker, currency: ticker === 'NVO' ? 'USD' : 'GBp', monthly, daily: daily.slice(-500),
      news: [
        { title: `Sample headline about ${name}`, source: 'Example News', d: '2026-12-10', url: 'https://example.com/a' },
        { title: 'Markets steady as investors wait for interest rate news', source: 'Example Times', d: '2026-12-08', url: 'https://example.com/b' },
      ],
    };
  });
  return { updated: `${end}T05:30:00Z`, items, fx: walk(104729, 1.3, 0, 0.07, 3650, end).slice(-500) };
}
