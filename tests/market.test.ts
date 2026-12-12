import { describe, expect, it } from 'vitest';
import { ticks, breakdown, closeOn, mixBreakdown, mixMonths, rolling, simulate, stats, trailing, weights, pctWords } from '../src/money/market';
import { parseNews } from '../scripts/market-data.mjs';
import { sampleMarket } from './market-sample';

const rows: [string, number][] = [['2026-01-01', 100], ['2026-06-01', 110], ['2026-12-01', 121]];

describe('market', () => {
  it('finds the close on or before a date', () => {
    expect(closeOn(rows, '2026-07-15')).toBe(110);
    expect(closeOn(rows, '2025-12-31')).toBeUndefined();
  });
  it('works out trailing returns and refuses history it does not have', () => {
    expect(trailing(rows, 183)).toBeCloseTo(0.1);
    expect(trailing(rows, 400)).toBeNull();
  });
  it('breaks down by week, month and year', () => {
    const m = sampleMarket(), i = m.items[0];
    expect(breakdown(i, 'week')).toHaveLength(12);
    expect(breakdown(i, 'month')).toHaveLength(12);
    const y = breakdown(i, 'year');
    expect(y.length).toBeGreaterThan(3);
    expect(y[y.length - 1].label).toMatch(/^2026/);
  });
  it('weights the mix by value and ignores funds without prices', () => {
    const m = sampleMarket();
    const ws = weights([{ ticker: 'XMWX', p: 300 }, { ticker: 'FWRG', p: 100 }, { ticker: 'ZZZZ', p: 999 }], m);
    expect(ws).toEqual([{ ticker: 'XMWX', w: 0.75 }, { ticker: 'FWRG', w: 0.25 }]);
    const a = breakdown(m.items[0], 'month'), b = breakdown(m.items[1], 'month'), mix = mixBreakdown(m, ws, 'month');
    expect(mix[0].r).toBeCloseTo(0.75 * a[0].r + 0.25 * b[0].r);
    expect(mixMonths(m, ws).length).toBeGreaterThan(100);
  });
  it('simulates an ordered, repeatable fan', () => {
    const months = [0.02, -0.03, 0.01, 0.04, -0.01, 0.0, 0.03, -0.05, 0.02, 0.01, 0.015, -0.02];
    const f = simulate(months);
    expect(f).toHaveLength(13);
    expect(f[0].p50).toBe(1);
    const e = f[12];
    expect(e.p10).toBeLessThan(e.p25); expect(e.p25).toBeLessThan(e.p50); expect(e.p50).toBeLessThan(e.p75); expect(e.p75).toBeLessThan(e.p90);
    expect(simulate(months)[12].p50).toBe(e.p50);
  });
  it('summarises real 12-month stretches and yearly stats', () => {
    const r = rolling([...Array(24)].map(() => 0.01))!;
    expect(r.n).toBe(13); expect(r.worst).toBeCloseTo(1.01 ** 12 - 1); expect(r.down).toBe(0);
    expect(stats([...Array(24)].map(() => 0.01))!.vol).toBeCloseTo(0);
  });
  it('says direction in words', () => {
    expect(pctWords(0.042)).toBe('up 4.2%');
    expect(pctWords(-0.01)).toBe('down 1.0%');
  });
  it('parses Google News RSS safely', () => {
    const xml = `<rss><channel><item><title>Gold hits high - Example</title><link>https://news.example/a</link><pubDate>Wed, 10 Dec 2026 09:00:00 GMT</pubDate><source url="x">Example</source></item>
      <item><title>Bad link</title><link>javascript:alert(1)</link><pubDate>Wed, 10 Dec 2026 09:00:00 GMT</pubDate></item></channel></rss>`;
    expect(parseNews(xml)).toEqual([{ title: 'Gold hits high', source: 'Example', d: '2026-12-10', url: 'https://news.example/a' }]);
  });
  it('makes round gridline values', () => {
    expect(ticks(-0.03, 0.05)).toEqual([-0.02, 0, 0.02, 0.04]);
    expect(ticks(0, 100, 4)).toEqual([0, 25, 50, 75, 100]);
  });
  it('keeps a long mix history when one fund is new', () => {
    const m = sampleMarket();
    m.items[0].monthly = m.items[0].monthly.slice(-30);
    const ws = weights([{ ticker: 'XMWX', p: 400 }, { ticker: 'FWRG', p: 600 }], m);
    expect(mixMonths(m, ws).length).toBeGreaterThan(100);
    expect(mixMonths(m, weights([{ ticker: 'XMWX', p: 600 }, { ticker: 'FWRG', p: 400 }], m), 0.7).length).toBeLessThan(31);
  });
});
