/** Wording for the returns table, in the playbook's tone. */
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
export const rtcopy = {
  title: 'How your investments have changed',
  headline: (n: number, up: boolean, p: string, r: string) => `Over ${n} ${n === 1 ? 'month' : 'months'}, the investments you hold now ${up ? 'rose' : 'fell'} by ${p} (${r})`,
  headlinePlain: 'Change in value over the past 12 months',
  subtitle: (from: string, to: string) => `Change in value, £ and %, up to ${from === to ? to : `each fund’s latest price (${from} to ${to})`}`,
  assumes: 'Last week to 12 months: this assumes you held today’s investments the whole time, with no money added or taken out. If you bought, sold or switched, your real change will be different.',
  beginning: 'Since the beginning: this is your real profit, which is your balance now less what you have paid in.',
  swipe: 'Swipe the table sideways to see each account.',
  period: 'Period',
  total: 'Total',
  months: (n: number) => `${n} ${n === 1 ? 'month' : 'months'}`,
  week: 'Last week',
  start: 'Since the beginning',
  none: 'Not available',
  noPrice: (names: string[]) => `Some periods are not available because past prices are missing for ${list(names)}.`,
  leftOut: (names: string[]) => `This leaves out ${list(names)}, because no funds are listed there yet.`,
  source: 'Source: Yahoo Finance prices, including dividends where a fund pays them, and your saved figures. US shares are converted to pounds at each date’s exchange rate.',
  noData: 'Past prices are not available right now. They are fetched each night, so check back tomorrow.',
};
