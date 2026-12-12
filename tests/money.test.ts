import { describe, expect, it } from 'vitest';
import { extract, guess, parseDate, parseMoney } from '../src/money/csv';
import { change30, mergeBackup, series, type Account } from '../src/money/money';

describe('csv', () => {
  it('reads UK dates', () => {
    expect(parseDate('31/12/2026')).toBe('2026-12-31');
    expect(parseDate('01-02-26')).toBe('2026-02-01');
    expect(parseDate('2026-03-04 10:22:01')).toBe('2026-03-04');
    expect(parseDate('5 Dec 2026')).toBe('2026-12-05');
    expect(parseDate('nonsense')).toBeNull();
  });
  it('reads money as pence', () => {
    expect(parseMoney('£1,234.56')).toBe(123456);
    expect(parseMoney('-12')).toBe(-1200);
    expect(parseMoney('(3.50)')).toBe(-350);
    expect(parseMoney('')).toBeNull();
  });
  it('takes the latest balance of each day from a newest-first statement', () => {
    const g = guess('Date,Description,Amount,Balance\n02/12/2026,Shop,-5.00,95.00\n02/12/2026,Pay,"1,000.00",100.00\n01/12/2026,Open,0,"-900.00"\n')!;
    expect(g.dateCol).toBe(0);
    expect(g.valueCol).toBe(3);
    expect(extract(g, g.dateCol, g.valueCol)).toEqual([{ d: '2026-12-01', p: -90000 }, { d: '2026-12-02', p: 9500 }]);
  });
});

describe('money', () => {
  const a: Account = { id: 'a', name: 'A', kind: 'cash', provider: '', points: [{ d: '2026-01-01', p: 100 }, { d: '2026-03-01', p: 300 }] };
  const b: Account = { id: 'b', name: 'B', kind: 'invest', provider: '', points: [{ d: '2026-02-01', p: 1000 }] };
  it('carries balances forward when adding up net worth', () => {
    expect(series([a, b])).toEqual([{ d: '2026-01-01', p: 100 }, { d: '2026-02-01', p: 1100 }, { d: '2026-03-01', p: 1300 }]);
  });
  it('compares with 30 days earlier', () => {
    expect(change30(series([a, b]))).toBe(1200);
    expect(change30([{ d: '2026-01-01', p: 1 }])).toBeNull();
  });
  it('merges a backup without losing anything', () => {
    const m = mergeBackup({ v: 1, accounts: [a] }, { v: 1, accounts: [{ ...a, points: [{ d: '2026-04-01', p: 5 }] }, b] });
    expect(m.accounts).toHaveLength(2);
    expect(m.accounts[0].points).toHaveLength(3);
  });
});

import { allHoldings, setHolding, isData } from '../src/money/money';
describe('holdings', () => {
  it('replaces a holding by ticker and keeps the largest first', () => {
    let h = setHolding(undefined, { ticker: 'XMWX', name: 'World', p: 100 }, '2026-12-12');
    h = setHolding(h, { ticker: 'emim', name: 'EM', p: 300 }, '2026-12-12');
    h = setHolding(h, { ticker: 'xmwx', name: 'World', p: 500 }, '2026-12-13');
    expect(h.items.map((i) => i.p)).toEqual([500, 300]);
    expect(h.d).toBe('2026-12-13');
  });
  it('combines the same fund across accounts', () => {
    const acc = (id: string, p: number) => ({ id, name: id, kind: 'invest' as const, provider: '', points: [], holdings: { d: '2026-12-12', cash: 0, items: [{ ticker: 'FWRG', name: 'All-World', p, gain: 10 }] } });
    const all = allHoldings([acc('a', 100), acc('b', 200)]);
    expect(all).toHaveLength(1);
    expect(all[0].p).toBe(300);
    expect(all[0].gain).toBe(20);
    expect(all[0].accounts).toEqual(['a', 'b']);
  });
  it('accepts a backup with holdings and rejects bad ones', () => {
    const good = { v: 1, accounts: [{ id: 'a', name: 'A', kind: 'invest', provider: '', points: [], holdings: { d: '2026-12-12', cash: 3349, items: [{ ticker: 'X', name: 'X', p: 1 }] } }] };
    expect(isData(good)).toBe(true);
    expect(isData({ ...good, accounts: [{ ...good.accounts[0], holdings: { d: 'x', cash: 1.5, items: [] } }] })).toBe(false);
  });
});

import { isMonthly, sumLines } from '../src/money/money';
describe('monthly', () => {
  it('adds up lines and checks shape', () => {
    const m = { income: [{ id: 'a', name: 'Rent', p: 60000 }, { id: 'b', name: 'Rent 2', p: 52500 }], bills: [{ id: 'c', name: 'Bills', p: 30000 }] };
    expect(sumLines(m.income) - sumLines(m.bills)).toBe(82500);
    expect(isMonthly(m)).toBe(true);
    expect(isMonthly({ income: [{ id: 'a', name: 'x', p: 1.5 }], bills: [] })).toBe(false);
  });
});
