import { describe, it, expect, vi, afterEach } from 'vitest';
import { addSheet, readSheet, withSheet } from '../src/money/sheet';
import { behind, trailing, type Market } from '../src/money/market';

const csv = (s = '') => `XMWX,,EMIM,,FX,,SGLN,
LON:XMWX,GBP,LON:EMIM,GBX,CURRENCY:GBPUSD,USD,LON:SGLN,#N/A
2027-01-12,34.9000,2027-01-12,3800.0000,2027-01-12,1.2700,#N/A,#N/A
Date,Close,Date,Close,Date,Close,#N/A,
2026-12-30,34.4200,2026-12-30,3708.0000,2026-12-30,1.2732,,
2026-12-31,34.2900,2026-12-31,3731.0000,2026-12-31,1.2699,,
2027-01-04,34.5000,2027-01-04,3750.0000,2027-01-04,1.2710,,
2027-01-11,34.8000,2027-01-11,3790.0000,,,,
${s}`;
const fund = (ticker: string, currency: string, a: number, b: number) => ({
  ticker, name: ticker, symbol: ticker, currency, news: [{ title: 't', source: 's', d: '2026-12-30', url: 'https://example.com' }],
  daily: [['2026-12-30', a], ['2026-12-31', b]] as [string, number][],
  monthly: [['2026-11-01', a], ['2026-12-01', a], ['2026-12-31', b]] as [string, number][],
});
const file = (): Market => ({
  updated: '2026-12-31T16:08:16Z', fx: [['2026-12-30', 1.2732], ['2026-12-31', 1.27]],
  items: [fund('XMWX', 'GBP', 34.4225, 34.1), fund('EMIM', 'GBp', 3708, 3731), fund('SGLN', 'GBp', 5382, 5426)],
});
afterEach(() => vi.unstubAllGlobals());

describe('sheet prices', () => {
  it('adds newer days to the file and replaces its unfinished last day', () => {
    const m = addSheet(file(), csv());
    expect(m.items[0].daily).toEqual([['2026-12-30', 34.4225], ['2026-12-31', 34.29], ['2027-01-04', 34.5], ['2027-01-11', 34.8], ['2027-01-12', 34.9]]);
    expect(m.items[0].monthly).toEqual([['2026-11-01', 34.4225], ['2026-12-31', 34.29], ['2027-01-12', 34.9]]);
    expect(m.items[0].news).toHaveLength(1);
    expect(m.fx!.at(-1)).toEqual(['2027-01-12', 1.27]);
    expect([m.updated, m.fileDate]).toEqual(['2027-01-12', '2026-12-31']);
    expect(trailing(m.items[0].daily, 7)).toBeCloseTo(34.9 / 34.5 - 1);
  });
  it('keeps a fund Google does not cover, and says where it stops', () => {
    const m = addSheet(file(), csv());
    expect(m.items[2]).toEqual(file().items[2]);
    expect(behind(m)).toEqual([{ ticker: 'SGLN', d: '2026-12-31' }]);
  });
  it('uses the official close over the last traded price on the same day', () => {
    expect(readSheet(csv('2027-01-12,34.8500,,,,,,')).get('XMWX')!.rows.at(-1)).toEqual(['2027-01-12', 34.85]);
  });
  it('turns pence into pounds when the file is in pounds', () => {
    const f = file();
    f.items = [fund('EMIM', 'GBP', 37.08, 37.31)];
    expect(addSheet(f, csv()).items[0].daily.at(-1)).toEqual(['2027-01-12', 38]);
  });
  it('ignores a fund whose prices or currency do not match', () => {
    const f = file();
    f.items = [fund('XMWX', 'GBP', 68.8, 68.6), fund('EMIM', 'USD', 3708, 3731)];
    expect(addSheet(f, csv())).toBe(f);
  });
  it('falls back to the file for a broken sheet, an error or no link', async () => {
    const f = file();
    expect(addSheet(f, '<html>Sorry</html>')).toBe(f);
    expect(await withSheet(f, '')).toBe(f);
    vi.stubGlobal('fetch', async () => { throw new Error('offline'); });
    expect(await withSheet(f, 'https://example.com/x')).toBe(f);
    vi.stubGlobal('fetch', async () => new Response('no', { status: 404 }));
    expect(await withSheet(f, 'https://example.com/x')).toBe(f);
  });
});
