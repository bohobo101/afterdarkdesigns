import { describe, expect, it } from 'vitest';
import type { Instrument, Market, Row } from '../src/money/market';
import type { Account } from '../src/money/money';
import { monthsBefore, returns } from '../src/money/returns';

// Made-up figures.
const inst = (ticker: string, currency: string, daily: Row[]): Instrument => ({ ticker, name: ticker, symbol: ticker, currency, monthly: [], daily, news: [] });
const m: Market = {
  updated: '2026-06-16T05:30:00Z',
  items: [
    inst('AAA', 'GBp', [['2026-04-15', 80], ['2026-05-15', 100], ['2026-06-15', 110]]),
    inst('USA', 'USD', [['2026-04-15', 10], ['2026-05-15', 10], ['2026-06-15', 12]]),
  ],
  fx: [['2026-04-15', 1.25], ['2026-05-15', 1.25], ['2026-06-15', 1.5]],
};
const acc = (id: string, name: string, items: [string, number][], cash = 0, paid?: number): Account => {
  const p = items.reduce((s, [, v]) => s + v, cash);
  return { id, name, kind: 'invest', provider: '', points: [{ d: '2026-06-16', p }], ...(paid !== undefined ? { paidIn: paid } : {}),
    holdings: { d: '2026-06-16', cash, items: items.map(([ticker, v]) => ({ ticker, name: `${ticker} fund`, p: v, updatedAt: '2026-06-16', priceAt: '2026-06-15' })) } };
};

describe('returns', () => {
  it('steps back by calendar month, using the last day of shorter months', () => {
    expect(monthsBefore('2026-12-29', 3)).toBe('2026-09-29');
    expect(monthsBefore('2026-03-31', 1)).toBe('2026-02-28');
    expect(monthsBefore('2026-01-31', 2)).toBe('2025-11-30');
    expect(monthsBefore('2026-12-30', 12)).toBe('2025-12-30');
  });
  it('scales each holding by its price and keeps cash flat', () => {
    const t = returns([acc('g', 'General', [['AAA', 11000]], 1000, 6000)], m)!;
    expect(t.rows).toHaveLength(14);
    expect(t.rows[1].accounts[0]).toEqual({ p: 1000, r: 12000 / 11000 - 1 });
    expect(t.rows[2].accounts[0]!.p).toBe(3000);
    expect(t.rows[13]).toMatchObject({ span: 'start', total: { p: 6000, r: 1 } });
    expect(t.to).toBe('2026-06-15');
  });
  it('counts months back from the day the figure was updated, not the market close before it', () => {
    const daily: Row[] = [['2026-05-15', 100], ['2026-05-16', 105], ['2026-06-15', 110]];
    const t = returns([acc('g', 'General', [['AAA', 11000]])], { updated: '', items: [inst('AAA', 'GBp', daily)] })!;
    expect(t.rows[1].total!.p).toBe(500);
  });
  it('starts with the last week, seven days back from the update', () => {
    const daily: Row[] = [['2026-06-08', 90], ['2026-06-09', 100], ['2026-06-10', 105], ['2026-06-15', 110]];
    const t = returns([acc('g', 'General', [['AAA', 11000]])], { updated: '', items: [inst('AAA', 'GBp', daily)] })!;
    expect(t.rows[0]).toMatchObject({ span: 'week', total: { p: 1000 } });
    expect(t.rows[1].span).toBe(1);
  });
  it('converts dollar prices to pounds at each date', () => {
    // 12 dollars at 1.5 is 8 pounds, and 10 dollars at 1.25 was also 8 pounds: no change.
    const t = returns([acc('u', 'Shares', [['USA', 8000]])], m)!;
    expect(t.rows[1].accounts[0]!.p).toBe(0);
    expect(returns([acc('u', 'Shares', [['USA', 8000]])], { ...m, fx: undefined })!.rows[1].total).toBeNull();
  });
  it('adds accounts for the total, with the ISA first', () => {
    const t = returns([acc('g', 'General', [['AAA', 22000]], 0, 10000), acc('i', 'My ISA', [['AAA', 11000]], 0, 10000)], m)!;
    expect(t.accounts.map((a) => a.name)).toEqual(['My ISA', 'General']);
    expect(t.rows[1].total!.p).toBe(3000);
    expect(t.rows[1].total!.r).toBeCloseTo(0.1);
    expect(t.rows[13].total!.p).toBe(13000);
  });
  it('says what is missing instead of guessing', () => {
    const t = returns([acc('g', 'General', [['AAA', 11000], ['ZZZ', 500]]), { ...acc('n', 'Empty', [], 100), holdings: undefined }], m)!;
    expect(t.rows[1].total).toBeNull();
    expect(t.rows[6].total).toBeNull();
    expect(t.rows[13].total).toBeNull(); // paid in is not known
    expect(t.noPrice).toContain('ZZZ fund');
    expect(t.leftOut).toEqual(['Empty']);
    expect(returns([], m)).toBeNull();
  });
  it('does not treat a gap in prices as no change', () => {
    const gap: Market = { updated: '', items: [inst('AAA', 'GBp', [['2026-01-02', 100], ['2026-06-15', 110]])] };
    expect(returns([acc('g', 'General', [['AAA', 11000]])], gap)!.rows[1].total).toBeNull();
  });
});
