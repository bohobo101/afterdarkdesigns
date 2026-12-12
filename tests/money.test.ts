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
