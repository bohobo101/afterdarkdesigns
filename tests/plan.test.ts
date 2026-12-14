import { describe, expect, it } from 'vitest';
import { houseSums, moves, todo, upcoming } from '../src/money/plan';
import { isData, mergeBackup, type Data } from '../src/money/money';

// Made-up figures only: the repo is public.
const sample: Data = {
  v: 1,
  accounts: [
    { id: 'cur', name: 'Current', kind: 'cash', provider: '', points: [{ d: '2026-12-01', p: 800000 }] },
    { id: 'sav', name: 'Savings', kind: 'savings', provider: '', points: [{ d: '2026-12-01', p: 1000000 }] },
    { id: 'inv', name: 'Sample ISA', kind: 'invest', provider: '', points: [{ d: '2026-12-01', p: 2000000 }] },
  ],
  monthly: { income: [{ id: 'i', name: 'Pay', p: 200000 }], bills: [{ id: 'b', name: 'Bills', p: 50000 }] },
  plan: {
    house: { price: 5000000, buyBy: '2027-03-01', costs: [{ id: 'c', name: 'Fees', p: 200000 }],
      from: [{ id: 's', name: 'Savings', p: 1200000, acc: 'sav' }, { id: 'l', name: 'Loan', p: 1000000, loan: true }, { id: 'i', name: 'ISA', p: 1500000, acc: 'inv' }],
      sell: { p: 2500000, by: '2027-06-01' } },
    dates: [{ id: 'k1', d: '2026-12-19', text: 'Deal window opens' }],
    tasks: [{ id: 't1', d: '2027-01-10', text: 'Bonus rate ends' }, { id: 't2', d: '2027-05-01', text: 'Later' }, { id: 't3', d: '2027-01-02', text: 'Done', done: true }],
  },
};

describe('plans', () => {
  it('adds up the home plan', () => {
    const s = houseSums(sample.plan!.house!);
    expect(s).toMatchObject({ needed: 5200000, from: 3700000, gap: 1500000, loans: 1000000, back: 1500000 });
  });
  it('lists key dates in the next three months, soonest first', () => {
    const l = upcoming(sample, '2026-12-14');
    expect(l.map((x) => x.id)).toEqual(['k1', 'auto-2027-01-31', 'auto-buy']);
  });
  it('orders the to-do list by priority, then date, without done items', () => {
    const l = todo([...sample.plan!.tasks!, { id: 'p1', d: '2027-06-01', text: 'Urgent', pri: 1 }]);
    expect(l.map((x) => x.id)).toEqual(['p1', 't1', 't2']);
  });
  it('suggests moves from balances and the plan', () => {
    const m = moves(sample, '2026-12-14').join(' | ');
    expect(m).toContain('Current holds about £7,000.00 more');
    expect(m).toContain('but it holds £10,000.00 today');
    expect(m).toContain('Sample ISA, which is invested');
    expect(m).toContain('higher stamp duty');
  });
  it('validates and merges plans', () => {
    expect(isData(sample)).toBe(true);
    expect(isData({ ...sample, plan: { tasks: [{ id: 'x', d: 'soon', text: 'x' }] } })).toBe(false);
    expect(isData({ ...sample, plan: { tips: [{ id: 'x', title: 'T', body: 'B' }] } })).toBe(true);
    const merged = mergeBackup({ v: 1, accounts: [], plan: { tasks: [{ id: 'new', d: '2027-02-01', text: 'Mine' }] } }, sample);
    expect(merged.plan?.house?.price).toBe(5000000);
    expect(merged.plan?.tasks?.map((t) => t.id)).toEqual(['t3', 't1', 'new', 't2']);
  });
});
