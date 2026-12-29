/**
 * Insights: a small set of plain rules run in the browser on B3x's own figures. Nothing here is sent anywhere.
 * Every insight carries the figures and the rule behind it, so a suggestion can always be checked.
 * Names of things B3x wants to keep live in their private data (Prefs), never in this file.
 */
import { icopy as c } from './insights-copy';
import { fundLabel, fundName } from './funds';
import { allHoldings, fmt as fmtP, latest, profits, spendAverage, sumLines, type Account, type Data, type Prefs, type Spend } from './money';

export type Fact = { label: string; value: string };
export type Area = 'spending' | 'saving' | 'investing';
export type Insight = {
  id: string; area: Area; title: string; headline: string; facts: Fact[]; rule: string;
  tip?: string; estimate?: string;
};

/**
 * Rough fund facts for the rules: yearly charge (OCF, a fraction) and the share invested in US companies.
 * Rough figures from provider factsheets, rounded. They drift as markets move, so insights using them are marked as estimates.
 */
export const FUND_FACTS: Record<string, { ocf: number; us: number }> = {
  XMWX: { ocf: 0.0015, us: 0 },
  FWRG: { ocf: 0.0015, us: 0.62 },
  EMIM: { ocf: 0.0018, us: 0 },
  TDGB: { ocf: 0.0038, us: 0.3 },
  TECW: { ocf: 0.003, us: 0.85 },
  SGLN: { ocf: 0.0012, us: 0 },
  SMGB: { ocf: 0.0035, us: 0.75 },
};
/** UK limits for the 2026 to 2027 tax year (checked 12 Dec 2026). */
export const ISA_ALLOWANCE = 2000000, CGT_ALLOWANCE = 300000;
const WORLD_FUND = 'FWRG';

const whole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
/** Pounds and pence under £100, whole pounds above, so big figures stay readable. */
const fmt = (p: number) => (Math.abs(p) < 10000 ? fmtP(p) : whole.format(Math.round(p / 100)));
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const pct = (n: number) => `${Math.round(n * 100)}%`;
const months = (n: number) => (n >= 24 ? `${Math.round(n / 12)} years` : `${Math.round(n)} months`);
const day = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd) / 864e5; };

/** True if a payment or spending type is on the keep list (names match in part, ignoring case). */
export const isKept = (keep: string[], name: string, cat?: string) => keep.some((k) => {
  const x = k.trim().toLowerCase();
  return !!x && (name.toLowerCase().includes(x) || cat?.toLowerCase() === x);
});

/** Everyday spending per type, as a monthly average over the days the payments cover. One-offs and yearly costs are left out. */
export function catAverages(sp: Spend[]): { cat: string; p: number }[] {
  const reg = sp.filter((x) => !x.oneOff && !x.yearly);
  if (!reg.length) return [];
  const ds = reg.map((x) => day(x.d));
  const span = Math.max(30, Math.max(...ds) - Math.min(...ds) + 1) / (365.25 / 12);
  const t = new Map<string, number>();
  for (const x of reg) t.set(x.cat, (t.get(x.cat) ?? 0) + x.p);
  return [...t].map(([cat, p]) => ({ cat, p: Math.round(p / span) })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p);
}

/** UK tax year label for a date, like "2026 to 2027" (it starts on 6 April). */
export function taxYear(d: string) {
  const [y, m, dd] = d.split('-').map(Number);
  const start = m > 4 || (m === 4 && dd >= 6) ? y : y - 1;
  return `${start} to ${start + 1}`;
}

export function insights(data: Data, now: string): Insight[] {
  const p: Prefs = data.prefs ?? {};
  const keep = p.keep ?? [];
  const sp = data.spending ?? [];
  const out: Insight[] = [];
  const income = sumLines(data.monthly?.income ?? []), bills = sumLines(data.monthly?.bills ?? []);
  const card = sp.length ? spendAverage(sp) : 0;
  const outgoings = bills + card;

  // 1. Left over each month
  if (income > 0) {
    const left = income - outgoings, rate = left / income;
    out.push({
      id: 'left-over', area: 'saving', title: c.leftTitle,
      headline: left >= 0 ? c.leftHeadline(fmt(left), pct(rate)) : c.leftHeadlineMinus(fmt(-left)),
      facts: [
        { label: c.fIncome, value: fmt(income) }, { label: c.fBills, value: fmt(bills) },
        ...(sp.length ? [{ label: c.fCard, value: `${fmt(card)} (${pct(card / income)} of income)` }] : []),
        { label: c.fLeft, value: fmt(left) },
      ],
      rule: c.leftRule,
      tip: left < 0 ? c.leftTipMinus : c.leftTip(fmt(left)),
    });
  }

  // 2. Yearly costs spread over the year
  const yearly = new Map<string, Spend>();
  for (const x of sp) if (x.yearly && !x.oneOff && (!yearly.has(x.name) || yearly.get(x.name)!.d < x.d)) yearly.set(x.name, x);
  if (yearly.size) {
    const ys = [...yearly.values()].sort((a, b) => b.p - a.p), per = Math.round(ys.reduce((s, x) => s + x.p, 0) / 12);
    out.push({
      id: 'yearly-costs', area: 'saving', title: c.yearlyTitle, headline: c.yearlyHeadline(fmt(per)),
      facts: ys.map((x) => ({ label: x.name, value: `${fmt(x.p)} a year, ${fmt(Math.round(x.p / 12))} a month` })),
      rule: c.yearlyRule,
    });
  }

  // 3. Everyday spending with room (types and names on the keep list are skipped)
  const cats = catAverages(sp.filter((x) => !isKept(keep, x.name, x.cat)));
  if (cats.length) {
    const top = cats[0], tenth = Math.round(top.p / 10);
    out.push({
      id: `room-${top.cat}`, area: 'spending', title: c.roomTitle, headline: c.roomHeadline(top.cat, fmt(top.p)),
      facts: cats.slice(0, 4).map((x) => ({ label: x.cat, value: `${fmt(x.p)} a month` })),
      rule: c.roomRule(keep.length), tip: c.roomTip(top.cat, fmt(tenth), fmt(tenth * 12)),
    });
  }

  // 4. A spending type up on its usual (last full month against the full months before it)
  const full = fullMonths(sp, now);
  if (full.length >= 3) {
    const last = full[full.length - 1], before = full.slice(0, -1);
    const ups = [...new Set(sp.map((x) => x.cat))].filter((cat) => !isKept(keep, '', cat)).map((cat) => {
      const v = (m: string) => sp.filter((x) => x.cat === cat && !x.oneOff && !x.yearly && x.d.startsWith(m)).reduce((s, x) => s + x.p, 0);
      const usual = Math.round(before.reduce((s, m) => s + v(m), 0) / before.length);
      return { cat, now: v(last), usual };
    }).filter((x) => x.now - x.usual >= 2000 && x.now >= x.usual * 1.25).sort((a, b) => (b.now - b.usual) - (a.now - a.usual));
    if (ups.length) {
      const u = ups[0];
      out.push({
        id: `trend-${u.cat}-${last}`, area: 'spending', title: c.trendTitle, headline: c.trendHeadline(u.cat, fmt(u.now - u.usual)),
        facts: [{ label: c.fThisMonth, value: fmt(u.now) }, { label: c.fUsual(before.length), value: fmt(u.usual) }],
        rule: c.trendRule, tip: c.trendTip(u.cat),
      });
    }
  }

  // 5. One-off costs
  const ones = sp.filter((x) => x.oneOff && x.p > 0);
  if (ones.length) {
    const t = ones.reduce((s, x) => s + x.p, 0), all = sp.reduce((s, x) => s + Math.max(0, x.p), 0);
    out.push({
      id: 'one-offs', area: 'spending', title: c.onesTitle, headline: c.onesHeadline(fmt(t), pct(t / (all || 1))),
      facts: ones.map((x) => ({ label: x.name, value: fmt(x.p) })), rule: c.onesRule,
    });
  }

  // 6. Cash against a safety net
  const cashAccs = data.accounts.filter((a) => a.kind === 'cash' || a.kind === 'savings');
  const cash = cashAccs.reduce((s, a) => s + (latest(a)?.p ?? 0), 0);
  if (cash > 0 && outgoings > 0) {
    const net = p.cashMonths ?? 6, spare = cash - outgoings * net;
    out.push({
      id: 'cash-net', area: 'saving', title: c.cashTitle, headline: c.cashHeadline(fmt(cash), months(cash / outgoings)),
      facts: [{ label: c.fOutgoings, value: fmt(outgoings) }, { label: c.fNet(net), value: fmt(outgoings * net) },
        { label: c.fSpare, value: fmt(Math.max(0, spare)) }],
      rule: c.cashRule(net), tip: spare > 0 ? c.cashTip(fmt(spare)) : undefined,
      estimate: p.cashMonths === undefined ? c.cashGuess : undefined,
    });
  }

  const inv = data.accounts.filter((a) => a.kind === 'invest');
  const funds = allHoldings(inv), fundTotal = funds.reduce((s, i) => s + i.p, 0);

  // 7. Gains against what was paid in
  const made = profits(data.accounts); // the same figures as the profit panel on the overview, so the two always agree
  if (made.length) {
    const facts = made.map((r) => ({ label: r.name, value: c.gainFact(fmt(r.paid), fmt(r.value), fmt(Math.abs(r.profit)), pct(Math.abs(r.profit) / (r.paid || 1)), r.profit >= 0) }));
    const inn = made.reduce((s, r) => s + r.paid, 0), gain = made.reduce((s, r) => s + r.profit, 0);
    out.push({ id: 'gains', area: 'investing', title: c.gainsTitle, headline: c.gainsHeadline(fmt(Math.abs(gain)), fmt(inn), gain >= 0), facts, rule: c.gainsRule });
  }

  // 8. Money outside the ISA
  const isa = inv.filter((a) => /\bISA\b/i.test(a.name)), gen = inv.filter((a) => !/\bISA\b/i.test(a.name) && a.holdings?.items.length);
  if (isa.length && gen.length) {
    const g = gen.reduce((s, a) => s + (latest(a)?.p ?? 0), 0);
    const gains = gen.reduce((s, a) => s + a.holdings!.items.reduce((x, i) => x + Math.max(0, i.gain ?? 0), 0), 0);
    const left = p.isaUsed === undefined ? undefined : Math.max(0, ISA_ALLOWANCE - p.isaUsed);
    out.push({
      id: 'bed-and-isa', area: 'investing', title: c.isaTitle, headline: c.isaHeadline(fmt(g), list(gen.map((a) => a.name))),
      facts: [{ label: c.fOutside, value: fmt(g) }, { label: c.fOutsideGains, value: fmt(gains) },
        { label: c.fIsaLeft(taxYear(now)), value: left === undefined ? c.notSet : fmt(left) }],
      rule: c.isaRule(fmt(ISA_ALLOWANCE), fmt(CGT_ALLOWANCE)), tip: left === 0 ? undefined : c.isaTip(fmt(left ?? ISA_ALLOWANCE), fmt(CGT_ALLOWANCE)),
      estimate: left === undefined ? c.isaGuess : undefined,
    });
  }

  if (fundTotal > 0) {
    // 9. One fund carrying a lot
    const big = funds[0], share = big.p / fundTotal;
    if (share >= 0.4) {
      out.push({
        id: `one-fund-${big.ticker}`, area: 'investing', title: c.bigTitle, headline: c.bigHeadline(pct(share), fundName(big.ticker, big.name), big.ticker),
        facts: funds.slice(0, 4).map((i) => ({ label: `${fundName(i.ticker, i.name)} (${i.ticker})`, value: `${fmt(i.p)}, ${pct(i.p / fundTotal)}` })),
        rule: c.bigRule, tip: c.bigTip,
      });
    }
    // 10. US share, as an estimate
    const known = funds.filter((i) => FUND_FACTS[i.ticker]);
    const kt = known.reduce((s, i) => s + i.p, 0);
    if (kt / fundTotal >= 0.8 && FUND_FACTS[WORLD_FUND]) {
      const us = known.reduce((s, i) => s + i.p * FUND_FACTS[i.ticker].us, 0) / kt, world = FUND_FACTS[WORLD_FUND].us;
      out.push({
        id: 'us-share', area: 'investing', title: c.usTitle, headline: c.usHeadline(pct(us)),
        facts: [{ label: c.fYourUs, value: pct(us) }, { label: c.fWorldUs, value: pct(world) },
          ...known.filter((i) => FUND_FACTS[i.ticker].us === 0).slice(0, 2).map((i) => ({ label: fundLabel(i.ticker, i.name), value: c.noUs }))],
        rule: c.usRule, tip: us < world / 2 ? c.usTip(fundName(WORLD_FUND), WORLD_FUND) : undefined, estimate: c.factsGuess,
      });
    }
    // 11. Fund charges
    if (known.length) {
      const fee = known.reduce((s, i) => s + i.p * FUND_FACTS[i.ticker].ocf, 0), rate = fee / kt;
      const dear = known.filter((i) => FUND_FACTS[i.ticker].ocf >= 0.003).map((i) => fundLabel(i.ticker, i.name));
      out.push({
        id: 'fund-charges', area: 'investing', title: c.feeTitle, headline: c.feeHeadline(fmt(Math.round(fee)), (rate * 100).toFixed(2)),
        facts: known.slice(0, 7).map((i) => ({ label: fundLabel(i.ticker, i.name), value: `${(FUND_FACTS[i.ticker].ocf * 100).toFixed(2)}%, about ${fmt(Math.round(i.p * FUND_FACTS[i.ticker].ocf))} a year` })),
        rule: c.feeRule, tip: dear.length ? c.feeTip(list(dear)) : undefined, estimate: c.factsGuess,
      });
    }
  }

  // 12. Cash waiting in investment accounts
  for (const a of inv) {
    const v = latest(a)?.p ?? 0, idle = a.holdings?.cash ?? 0;
    if (v > 0 && idle >= 50000 && idle / v >= 0.02) {
      out.push({
        id: `idle-${a.id}`, area: 'investing', title: c.idleTitle(a.name), headline: c.idleHeadline(fmt(idle), pct(idle / v)),
        facts: [{ label: c.fIdle, value: fmt(idle) }], rule: c.idleRule, tip: c.idleTip,
      });
    }
  }
  return out;
}

/** Calendar months (yyyy-mm) fully covered by the spending list and before the current month. */
function fullMonths(sp: Spend[], now: string): string[] {
  if (!sp.length) return [];
  const ds = sp.map((x) => x.d).sort(), first = ds[0], last = ds[ds.length - 1];
  const end = (m: string) => { const [y, mm] = m.split('-').map(Number); return `${m}-${String(new Date(y, mm, 0).getDate()).padStart(2, '0')}`; };
  return [...new Set(ds.map((d) => d.slice(0, 7)))].filter((m) => m < now.slice(0, 7) && `${m}-01` >= first && end(m) <= last);
}

/** A short written summary from the same rules, two or three sentences. */
export function summary(list: Insight[]): string {
  const by = (id: string) => list.find((x) => x.id === id || x.id.startsWith(id));
  const parts = [by('left-over')?.headline, by('room-')?.headline, by('bed-and-isa')?.headline ?? by('cash-net')?.headline];
  return parts.filter(Boolean).join(' ');
}
