import { describe, expect, it } from 'vitest';
import { catAverages, insights, isKept, taxYear } from '../src/money/insights';
import { isData, mergeBackup, type Data } from '../src/money/money';

// Made-up figures only: the repo is public.
const sample: Data = {
  v: 1,
  accounts: [
    { id: 'isa', name: 'Sample ISA', kind: 'invest', provider: '', points: [{ d: '2026-12-01', p: 1000000 }],
      holdings: { d: '2026-12-01', cash: 0, contributions: 800000, items: [{ ticker: 'XMWX', name: 'XMWX', p: 1000000, gain: 200000 }] } },
    { id: 'gen', name: 'Sample General', kind: 'invest', provider: '', points: [{ d: '2026-12-01', p: 500000 }],
      holdings: { d: '2026-12-01', cash: 0, items: [{ ticker: 'FWRG', name: 'FWRG', p: 500000, gain: 50000 }] } },
    { id: 'sav', name: 'Savings', kind: 'savings', provider: '', points: [{ d: '2026-12-01', p: 1200000 }] },
  ],
  monthly: { income: [{ id: 'i', name: 'Pay', p: 200000 }], bills: [{ id: 'b', name: 'Bills', p: 50000 }] },
  spending: [
    { d: '2026-10-01', name: 'Shop', p: 30000, cat: 'Groceries' },
    { d: '2026-10-15', name: 'Pub', p: 10000, cat: 'Going out' },
    { d: '2026-10-20', name: 'Insurer', p: 60000, cat: 'Insurance', yearly: true },
    { d: '2026-10-30', name: 'Shop', p: 30000, cat: 'Groceries' },
    { d: '2026-11-02', name: 'Sofa', p: 40000, cat: 'Home', oneOff: true },
  ],
  prefs: { keep: ['Going out'] },
};

describe('insights', () => {
  const list = insights(sample, '2026-12-12');
  const get = (id: string) => list.find((x) => x.id.startsWith(id));
  it('works out what is left each month', () => {
    const l = get('left-over')!;
    expect(l.facts.find((f) => f.label.startsWith('Left'))?.value).toMatch(/£/);
  });
  it('skips spending on the keep list', () => {
    expect(get('room-')!.id).toBe('room-Groceries');
    expect(catAverages(sample.spending!).map((x) => x.cat)).toContain('Going out');
  });
  it('spreads yearly costs', () => expect(get('yearly-costs')!.headline).toContain('£50'));
  it('flags money outside the ISA as an estimate when ISA payments are unknown', () => {
    expect(get('bed-and-isa')!.estimate).toBeTruthy();
    const set = insights({ ...sample, prefs: { isaUsed: 1500000 } }, '2026-12-12');
    expect(set.find((x) => x.id === 'bed-and-isa')!.estimate).toBeUndefined();
  });
  it('flags one big fund and a low US share', () => {
    expect(get('one-fund-XMWX')).toBeTruthy();
    expect(get('us-share')!.headline).toContain('21%');
  });
  it('shows the same total profit as the overview, whichever field holds the amount paid in', () => {
    const data: Data = { ...sample, accounts: sample.accounts.map((a) => (a.id === 'gen' ? { ...a, paidIn: 600000 } : a)) };
    const g = insights(data, '2026-12-12').find((x) => x.id === 'gains')!;
    expect(g.facts).toHaveLength(2);
    expect(g.headline).toContain('£1,000 up');
    expect(g.facts[1].value).toContain('down');
  });
  it('matches keep names in part, ignoring case', () => {
    expect(isKept(['audible'], 'Audible yearly')).toBe(true);
    expect(isKept(['Going out'], 'Golden Lion', 'Going out')).toBe(true);
    expect(isKept(['Phone'], 'Shop', 'Groceries')).toBe(false);
  });
  it('knows the tax year', () => {
    expect(taxYear('2026-04-05')).toBe('2025 to 2026');
    expect(taxYear('2026-04-06')).toBe('2026 to 2027');
  });
});

describe('prefs', () => {
  it('validates and merges settings from a backup', () => {
    expect(isData(sample)).toBe(true);
    expect(isData({ ...sample, prefs: { keep: [1] } })).toBe(false);
    const m = mergeBackup({ v: 1, accounts: [], prefs: { hidden: ['a'], cashMonths: 3 } }, { v: 1, accounts: [], prefs: { hidden: ['b'], keep: ['x'], cashMonths: 6 } });
    expect(m.prefs).toEqual({ hidden: ['a', 'b'], keep: ['x'], cashMonths: 3 });
  });
});
