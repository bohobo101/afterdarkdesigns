/**
 * Official full names of funds, by London Stock Exchange code, checked against provider and
 * fund-data pages (justETF, Fidelity UK, Hargreaves Lansdown) on 12 Dec 2026.
 * Shown alongside the code wherever a fund appears. Codes not listed fall back to the name saved with the fund.
 */
export const FUND_NAMES: Record<string, string> = {
  EMIM: 'iShares Core MSCI EM IMI UCITS ETF (Acc)',
  FWRG: 'Invesco FTSE All-World UCITS ETF Acc',
  SGLN: 'iShares Physical Gold ETC',
  SMGB: 'VanEck Semiconductor UCITS ETF',
  TDGB: 'VanEck Morningstar Developed Markets Dividend Leaders UCITS ETF',
  TECW: 'SPDR MSCI World Technology UCITS ETF (Acc)',
  XMWX: 'Xtrackers MSCI World ex USA UCITS ETF 1C',
};

/** Full name for a fund code, or the saved name if the code is not in the list. */
export const fundName = (ticker: string, saved?: string) => FUND_NAMES[ticker.toUpperCase()] ?? (saved && saved !== ticker ? saved : ticker);

/** "Full name (CODE)", for legends, tooltips and screen readers. */
export const fundLabel = (ticker: string, saved?: string) => {
  const n = fundName(ticker, saved);
  return n === ticker ? ticker : `${n} (${ticker})`;
};
