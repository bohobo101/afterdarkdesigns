import { describe, it, expect } from 'vitest';
import { marketFromSheets } from '../src/money/sheet';

const prices = `Ticker,Name,Symbol,Currency,Date,Close
XMWX,Xtrackers,XMWX.L,GBP,2026-12-29,10.5
XMWX,Xtrackers,XMWX.L,GBP,2026-12-30,10.7
FX,,GBPUSD=X,USD,2026-12-30,1.27
`;
const news = `Ticker,Date,Title,Source,URL
XMWX,2026-12-30,Markets rise,Example News,https://example.com/a
XMWX,2026-12-30,Bad link,Example News,http://example.com/b
`;

describe('sheet market', () => {
  it('builds prices, fx, monthly and https-only headlines', () => {
    const m = marketFromSheets(prices, news, '2026-12-31T00:00:00Z')!;
    expect(m.items).toHaveLength(1);
    expect(m.items[0].daily).toEqual([['2026-12-29', 10.5], ['2026-12-30', 10.7]]);
    expect(m.items[0].monthly).toEqual([['2026-12-30', 10.7]]);
    expect(m.items[0].news).toHaveLength(1);
    expect(m.fx).toEqual([['2026-12-30', 1.27]]);
  });
  it('returns null without a prices header', () => {
    expect(marketFromSheets('Foo,Bar\n1,2', news)).toBeNull();
  });
});
