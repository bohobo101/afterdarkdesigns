/**
 * Published forecasts for the funds and shares on the investments page. Public information only, checked by hand.
 * Update about twice a year: fund managers publish new long-term forecasts around October and again mid-year.
 * Last checked 12 Dec 2026.
 */
export type Forecast = {
  ticker: string;
  kind: 'longrun' | 'target';
  /** Central figure, low and high, as fractions. longrun: average a year over 10 years. target: change over 12 months. */
  mid: number; lo: number; hi: number;
  who: string; url: string; date: string; // date: when the forecast was published or last updated (yyyy-mm-dd)
  stand?: string; // set when no forecast exists for this fund and a broader one stands in for it
};

const consensus = 'https://www.portfoliolab.app/blog/capital-market-assumptions-consensus';
const jpm = 'https://am.jpmorgan.com/us/en/asset-management/adv/about-us/media/press-releases/jp-morgan-releases-2027-long-term-capital-market-assumptions/';
const world = { kind: 'longrun', mid: 0.075, lo: 0.048, hi: 0.09, who: 'J.P. Morgan (middle), with the lowest and highest of 14 managers', url: jpm, date: '2026-10-19' } as const;

export const FORECASTS: Forecast[] = [
  { ticker: 'XMWX', kind: 'longrun', mid: 0.075, lo: 0.062, hi: 0.078, who: 'Middle of 11 fund managers', url: consensus, date: '2026-09-30' },
  { ticker: 'FWRG', ...world },
  { ticker: 'EMIM', kind: 'longrun', mid: 0.073, lo: 0.037, hi: 0.099, who: 'Middle of 14 fund managers (Vanguard lowest)', url: consensus, date: '2026-09-30' },
  { ticker: 'TDGB', ...world, stand: 'whole world shares' },
  { ticker: 'TECW', ...world, stand: 'whole world shares' },
  { ticker: 'SMGB', ...world, stand: 'whole world shares' },
  { ticker: 'SGLN', kind: 'longrun', mid: 0.055, lo: 0.048, hi: 0.055, who: 'J.P. Morgan (gold), low is its commodities figure', url: jpm, date: '2026-10-19' },
  { ticker: 'BRYN', kind: 'target', mid: 0.12, lo: 0.12, hi: 0.12, who: '1 analyst', url: 'https://www.wallstreetzen.com/stocks/us/nyse/brk.b/stock-forecast', date: '2026-11-20' },
  { ticker: 'NVO', kind: 'target', mid: 0.113, lo: -0.041, hi: 0.559, who: '13 analysts, rated Hold', url: 'https://stockanalysis.com/stocks/nvo/forecast/', date: '2026-11-04' },
];

/** Evidence on how accurate forecasts like these have been. */
export const TRACK = {
  targetsMet: 0.38, targetsMiss: 0.45,
  targetsUrl: 'https://ideas.repec.org/a/spr/reaccs/v18y2013i4d10.1007_s11142-012-9216-5.html',
  longrunMiss: 0.04,
  longrunUrl: 'https://www.dimensional.com/ca-fr/insights/reality-check-capital-market-assumptions-vs-actual-returns',
};

/** Long-run forecast for today's mix: each fund's forecast weighted by value. Shares with only 12-month targets are left out. */
export function blend(ws: { ticker: string; w: number }[]) {
  const have = ws.map((w) => ({ w: w.w, f: FORECASTS.find((f) => f.ticker === w.ticker && f.kind === 'longrun') })).filter((x) => x.f);
  const tot = have.reduce((s, x) => s + x.w, 0);
  if (!tot) return null;
  const sum = (k: 'mid' | 'lo' | 'hi') => have.reduce((s, x) => s + x.w * x.f![k], 0) / tot;
  return { mid: sum('mid'), lo: sum('lo'), hi: sum('hi'), cover: tot };
}
