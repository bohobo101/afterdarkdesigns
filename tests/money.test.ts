import { describe, expect, it } from 'vitest';
import { guess, parseDate, parseMoney, readRows } from '../src/money/csv';
import { change30, mergeBackup, profits, series, type Account } from "../src/money/money";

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
    expect(readRows(g, g.dateCol, g.valueCol).points).toEqual([{ d: '2026-12-01', p: -90000 }, { d: '2026-12-02', p: 9500 }]);
  });
});

describe('csv safety', () => {
  it('never guesses a payments column as the balance', () => {
    expect(guess('Date,Description,Amount\n01/12/2026,Shop,-12.50\n')!.valueCol).toBe(-1);
  });
  it('counts rows it leaves out, including future dates', () => {
    const g = guess('Date,Balance\n01/12/2026,10\nnonsense,20\n01/01/2030,30\n')!;
    expect(readRows(g, 0, 1, '2026-12-29')).toEqual({ points: [{ d: '2026-12-01', p: 1000 }], skipped: 2 });
  });
  it('refuses amounts and dates that make no sense', () => {
    for (const x of ['12 Dec', '1e5', '2k', '1.250,50', '-']) expect(parseMoney(x)).toBeNull();
    for (const [x, p] of [['1234.5 GBP', 123450], ['-£5', -500], ['\u2212£5.10', -510], ['12.00-', -1200], ['.5', 50]] as const) expect(parseMoney(x)).toBe(p);
    expect(parseDate('31/02/2026')).toBeNull();
  });
});

describe('money', () => {
  const a: Account = { id: 'a', name: 'A', kind: 'cash', provider: '', points: [{ d: '2026-01-01', p: 100 }, { d: '2026-03-01', p: 300 }] };
  const b: Account = { id: 'b', name: 'B', kind: 'invest', provider: '', points: [{ d: '2026-02-01', p: 1000 }] };
  it('carries balances forward when adding up net worth', () => {
    expect(series([a, b])).toEqual([{ d: '2026-01-01', p: 100 }, { d: '2026-02-01', p: 1100 }, { d: '2026-03-01', p: 1300 }]);
  });
  it('compares with 30 days earlier', () => {
    expect(change30([a], '2026-03-01')).toEqual({ p: 200, leftOut: [] });
    expect(change30([a], '2026-01-10')).toBeNull();
    expect(change30([], '2026-03-01')).toBeNull();
  });
  it('does not count a newly added account as growth, and names it', () => {
    expect(change30([a, { ...b, points: [{ d: '2026-02-20', p: 5000 }] }], '2026-03-01')).toEqual({ p: 200, leftOut: ['B'] });
  });
  it('reports no change, not old growth, when nothing was recorded lately', () => {
    expect(change30([a], '2026-06-01')).toEqual({ p: 0, leftOut: [] });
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

import { isSpending, mergeSpending, spendAverage, spendByMonth, spendCats } from '../src/money/money';
describe('spending', () => {
  const sp = [
    { d: '2026-10-01', name: 'Shop', p: 3000, cat: 'Groceries' },
    { d: '2026-10-30', name: 'Shop', p: 3000, cat: 'Groceries' },
    { d: '2026-11-05', name: 'Garage', p: 40000, cat: 'Car', oneOff: true },
    { d: '2026-11-10', name: 'Insurer', p: 120000, cat: 'Insurance', yearly: true },
    { d: '2026-11-11', name: 'Shop', p: -500, cat: 'Groceries' },
  ];
  it('averages everyday spending, spreads yearly costs and leaves out one-offs', () => {
    // 5500p over 42 days, scaled to a month, plus 120000 / 12
    expect(spendAverage(sp)).toBe(Math.round((5500 / 42) * (365.25 / 12) + 10000));
  });
  it('splits by month and category', () => {
    const m = spendByMonth(sp);
    expect(m.map((x) => x.m)).toEqual(['2026-10', '2026-11']);
    expect(m[1].cats[0]).toEqual({ cat: 'Insurance', p: 120000 });
    expect(spendCats(sp)[0]).toBe('Insurance');
  });
  it('merges without doubling, keeping real repeats', () => {
    const a = [{ d: '2026-11-28', name: 'Inn', p: 250, cat: 'Out' }, { d: '2026-11-28', name: 'Inn', p: 250, cat: 'Out' }];
    expect(mergeSpending(a, a)).toHaveLength(2);
    expect(mergeSpending([a[0]], a)).toHaveLength(2);
  });
  it('checks shape', () => {
    expect(isSpending(sp)).toBe(true);
    expect(isSpending([{ d: '2026-1-1', name: 'x', p: 1, cat: 'y' }])).toBe(false);
  });
});

import { byKind, total } from '../src/money/money';
describe('property', () => {
  it('counts a house in net worth and shows it as its own type', () => {
    const house: Account = { id: 'h', name: 'House', kind: 'property', provider: '', points: [{ d: '2026-12-12', p: 20000000 }] };
    const mortgage: Account = { id: 'm', name: 'Mortgage', kind: 'property', provider: '', points: [{ d: '2026-12-12', p: -5000000 }] };
    expect(total([house, mortgage])).toBe(15000000);
    expect(byKind([house]).map((k) => k.label)).toEqual(['Property']);
    expect(isData({ v: 1, accounts: [house] })).toBe(true);
  });
});

describe('profits', () => {
  const acc = (id: string, value: number, extra: object) => ({ id, name: id, kind: 'invest' as const, provider: '', points: [{ d: '2026-12-01', p: value }], ...extra });
  it('uses paidIn, falls back to holdings contributions, and skips accounts without either', () => {
    const r = profits([
      acc('a', 15000, { paidIn: 10000 }),
      acc('b', 9000, { holdings: { d: '2026-12-01', cash: 0, contributions: 10000, items: [] } }),
      acc('c', 5000, {}),
    ]);
    expect(r.map((x) => [x.id, x.profit])).toEqual([['a', 5000], ['b', -1000]]);
  });
  it('restoring a backup brings in newer paidIn and holdings for an existing account', () => {
    const cur = { v: 1 as const, accounts: [acc('a', 100, {})] };
    const add = { v: 1 as const, accounts: [acc('a', 200, { paidIn: 150, holdings: { d: '2026-12-02', cash: 1, items: [] } })] };
    const out = mergeBackup(cur, add).accounts[0];
    expect(out.paidIn).toBe(150);
    expect(out.holdings?.cash).toBe(1);
  });
});

import { touch } from '../src/money/money';
describe('last updated', () => {
  const a: Account = { id: 'a', name: 'A', kind: 'savings', provider: '', points: [{ d: '2026-12-01', p: 1 }] };
  it('stamps an account and keeps the later date on restore', () => {
    expect(touch(a, '2026-12-21').updatedAt).toBe('2026-12-21');
    const m = mergeBackup({ v: 1, accounts: [{ ...a, updatedAt: '2026-12-21' }] }, { v: 1, accounts: [{ ...a, updatedAt: '2026-12-12' }] });
    expect(m.accounts[0].updatedAt).toBe('2026-12-21');
    expect(mergeBackup({ v: 1, accounts: [a] }, { v: 1, accounts: [{ ...a, updatedAt: '2026-12-12' }] }).accounts[0].updatedAt).toBe('2026-12-12');
  });
  it('accepts dates on accounts and holdings, and rejects bad ones', () => {
    const h = { d: '2026-12-21', cash: 0, items: [{ ticker: 'X', name: 'X', p: 1, updatedAt: '2026-12-21', priceAt: '2026-12-18' }] };
    expect(isData({ v: 1, accounts: [{ ...a, updatedAt: '2026-12-21', holdings: h }] })).toBe(true);
    expect(isData({ v: 1, accounts: [{ ...a, updatedAt: 'yesterday' }] })).toBe(false);
    expect(isData({ v: 1, accounts: [{ ...a, holdings: { ...h, items: [{ ...h.items[0], priceAt: 18 }] } }] })).toBe(false);
  });
});

import { readSaved } from '../src/money/money';
describe('reading saved figures', () => {
  it('shows an empty page only when the server says nothing is saved', () => {
    expect(readSaved(undefined, true)).toEqual({ data: { v: 1, accounts: [] } });
    expect(readSaved(undefined, false)).toEqual({ data: null, err: 'offline' });
  });
  it('never treats figures it cannot read as empty', () => {
    expect(readSaved({ v: 2, accounts: [] }, true)).toEqual({ data: null, err: 'unreadable' });
  });
});

describe('restoring an older or newer file', () => {
  const h = (d: string, p: number) => ({ d, cash: 0, items: [{ ticker: 'X', name: 'X', p }] });
  const acc = (d: string, p: number, name: string): Account => ({ id: 'a', name, kind: 'invest', provider: '', points: [{ d: '2026-12-01', p }], holdings: h(d, p), paidIn: p, updatedAt: d });
  const m = (p: number, updatedAt?: string) => ({ income: [{ id: 'i', name: 'Pay', p }], bills: [], ...(updatedAt ? { updatedAt } : {}) });
  it('keeps newer figures when the file is older', () => {
    const r = mergeBackup({ v: 1, accounts: [acc('2026-12-20', 200, 'New name')], monthly: m(2) }, { v: 1, accounts: [acc('2026-12-10', 100, 'Old name')], monthly: m(1) });
    expect(r.accounts[0]).toEqual(acc('2026-12-20', 200, 'New name'));
    expect(r.monthly).toEqual(m(2));
  });
  it('takes names, holdings, balances and monthly figures from a newer file', () => {
    const r = mergeBackup({ v: 1, accounts: [acc('2026-12-10', 100, 'Old name')], monthly: m(1) }, { v: 1, accounts: [acc('2026-12-20', 200, 'New name')], monthly: m(2) });
    expect(r.accounts[0]).toEqual(acc('2026-12-20', 200, 'New name'));
    expect(r.monthly).toEqual(m(2));
  });
  it('keeps monthly figures changed in the app over an undated file', () => {
    const r = mergeBackup({ v: 1, accounts: [], monthly: m(1, '2026-12-20') }, { v: 1, accounts: [acc('2026-12-28', 1, 'A')], monthly: m(2) });
    expect(r.monthly).toEqual(m(1, '2026-12-20'));
  });
});

import { addSpend, countsAs, replaceSpend, setCountsAs } from '../src/money/money';
describe('correcting figures', () => {
  const pay = { d: '2026-12-01', name: 'Shop', p: 500, cat: 'Groceries' };
  it('changes how one payment counts, leaving real repeats alone', () => {
    const l = replaceSpend([pay, pay], pay, setCountsAs(pay, 'oneOff'));
    expect(l.map(countsAs)).toEqual(['oneOff', 'everyday']);
    expect(setCountsAs(l[0], 'everyday')).toEqual(pay);
  });
  it('removes a payment and puts it back in date order', () => {
    const later = { ...pay, d: '2026-12-05' };
    expect(addSpend(replaceSpend([pay, later], pay, null), pay)).toEqual([pay, later]);
  });
  it('keeps a rename made in the app when a newer price file is loaded', () => {
    const a: Account = { id: 'a', name: 'My name', kind: 'invest', provider: '', points: [{ d: '2026-12-01', p: 1 }], paidIn: 5, updatedAt: '2026-12-20', detailsAt: '2026-12-20' };
    const { detailsAt: _, ...file } = { ...a, name: 'Old name', paidIn: 9, updatedAt: '2026-12-28', points: [{ d: '2026-12-28', p: 2 }] };
    const r = mergeBackup({ v: 1, accounts: [a] }, { v: 1, accounts: [file] }).accounts[0];
    expect([r.name, r.paidIn, r.points.length]).toEqual(['My name', 5, 2]);
  });
});

import { lastChanged } from '../src/money/money';
describe('last updated on older data', () => {
  const a: Account = { id: 'a', name: 'A', kind: 'savings', provider: '', points: [{ d: '2026-12-01', p: 1 }, { d: '2026-12-12', p: 2 }] };
  it('falls back to the date of the latest balance', () => {
    expect(lastChanged(a)).toBe('2026-12-12');
    expect(lastChanged({ ...a, updatedAt: '2026-12-21' })).toBe('2026-12-21');
    expect(lastChanged({ ...a, points: [] })).toBe('');
  });
});
