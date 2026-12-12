import { useEffect, useRef, useState } from 'react';
import { mcopy } from './market-copy';
import {
  PERIODS, breakdown, isMarket, mixBreakdown, mixMonths, mixTrailing, monthReturns, pct, pctSigned, pctWords, rolling, simulate, stats, trailing,
  weights, type Bar, type Fan, type Grain, type Instrument, type Market,
} from './market';
import { allHoldings, fmtDate, type Account } from './money';
import { fundLabel, fundName } from './funds';
import './markets.css';

const whole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
/** Pence to whole pounds, for estimates where pence would suggest false precision. */
const pounds = (p: number) => whole.format(Math.round(p / 100));

/** Diverging pair (dataviz reference): blue for up, red for down. Direction is always in words too. */
const UP = '#2370cd', DOWN = '#d23a3b';

function useWidth(fallback = 600) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || fallback));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fallback]);
  return [box, w] as const;
}

/** Loads the public prices file built each night. Tests and screenshots can pass one in instead. */
export function useMarket(initial?: Market) {
  const [m, setM] = useState<Market | null | undefined>(initial);
  useEffect(() => {
    if (initial) return;
    fetch('/money/market.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null)).then((x) => setM(isMarket(x) ? x : null)).catch(() => setM(null));
  }, [initial]);
  return m;
}

export function Markets({ accounts, market }: { accounts: Account[]; market?: Market }) {
  const m = useMarket(market);
  if (m === undefined) return <p role="status">Loading prices…</p>;
  if (!m || !m.items.length) return <p className="lead">{mcopy.noData}</p>;
  const held = allHoldings(accounts);
  const ws = weights(held.map((h) => ({ ticker: h.ticker, p: h.p })), m);
  const value = held.filter((h) => ws.some((w) => w.ticker === h.ticker)).reduce((s, h) => s + h.p, 0);
  const funds = [...m.items].sort((a, b) => (held.find((h) => h.ticker === b.ticker)?.p ?? 0) - (held.find((h) => h.ticker === a.ticker)?.p ?? 0));
  return (
    <>
      <p className="lead">{mcopy.lead}</p>
      <p>{mcopy.updated(fmtDate(m.updated.slice(0, 10)), 'Yahoo Finance')}</p>
      <div className="mk-note"><p><strong>Please note: </strong>{mcopy.notAdvice}</p></div>

      <section aria-labelledby="mk-mix">
        <h2 id="mk-mix">{mcopy.mixTitle}</h2>
        {ws.length ? (
          <>
            <p>{mcopy.mixBody}</p>
            <ul className="mk-tiles">
              {PERIODS.map((p) => {
                const r = mixTrailing(m, ws, p.days);
                return (
                  <li key={p.id}>
                    <span className="mk-tile-label">{p.label}</span>
                    <strong>{r === null ? 'Not enough history' : pctWords(r)}</strong>
                    {r !== null && <span>About {pounds(Math.abs(value - value / (1 + r)))} {r >= 0 ? 'more' : 'less'} than then, on today’s {pounds(value)}</span>}
                  </li>
                );
              })}
            </ul>
            <Breakdown id="mix" title={mcopy.breakdownTitle} get={(g) => mixBreakdown(m, ws, g)} subject="Your mix" />
          </>
        ) : <p>{mcopy.noMix}</p>}
      </section>

      {ws.length > 0 && <Forecast months={mixMonths(m, ws)} value={value} />}

      <section aria-labelledby="mk-funds">
        <h2 id="mk-funds">{mcopy.holdingsTitle}</h2>
        <p>{mcopy.holdingsBody}</p>
        <div className="panel">
          <table className="stack mk-funds">
            <thead><tr><th scope="col">Fund</th>{PERIODS.map((p) => <th key={p.id} scope="col" className="num">{p.label}</th>)}</tr></thead>
            <tbody>
              {funds.map((i) => (
                <tr key={i.ticker}>
                  <td data-l="Fund" className="fund"><span>{fundName(i.ticker, i.name)} <span className="ticker">{i.ticker}</span></span></td>
                  {PERIODS.map((p) => { const r = trailing(i.daily, p.days); return <td key={p.id} data-l={p.label} className="num">{r === null ? 'Not enough history' : <Change r={r} />}</td>; })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {funds.map((i) => <FundDetail key={i.ticker} i={i} />)}
      </section>
    </>
  );
}

const Change = ({ r }: { r: number }) => (
  <span className="mk-change"><span className="mk-arrow" aria-hidden="true" style={{ color: r >= 0 ? UP : DOWN }}>{r > 0 ? '▲' : r < 0 ? '▼' : '•'}</span>{pctWords(r)}</span>
);

function FundDetail({ i }: { i: Instrument }) {
  const months = [...monthReturns(i.monthly).values()];
  const st = stats(months);
  const end = months.length >= 24 ? simulate(months)[12] : null;
  return (
    <details className="kit-expandable mk-fund">
      <summary><span>{fundName(i.ticker, i.name)} <span className="ticker">{i.ticker}</span></span></summary>
      <p>{mcopy.currency(i.currency)}</p>
      <Breakdown id={i.ticker} title={mcopy.breakdownTitle} get={(g) => breakdown(i, g)} subject={fundLabel(i.ticker, i.name)} level={3} />
      <h3>{mcopy.newsTitle}</h3>
      <p>{mcopy.newsBody}</p>
      {i.news.length ? (
        <ul className="mk-news">
          {i.news.map((n) => (
            <li key={n.url}>
              <a href={n.url} target="_blank" rel="noopener noreferrer">{n.title}<span className="kit-sr-only"> (opens in a new tab)</span></a>
              <span className="mk-meta">{n.source}{n.source && ', '}{fmtDate(n.d)}</span>
            </li>
          ))}
        </ul>
      ) : <p>{mcopy.newsNone}</p>}
      <h3>The year ahead</h3>
      {st && <p>{mcopy.fundStats(st.years.toFixed(0), pct(st.growth), pct(st.vol))}</p>}
      {end && <p>{mcopy.fundRange(pctSigned(end.p10 - 1), pctSigned(end.p50 - 1), pctSigned(end.p90 - 1))}</p>}
      <p className="mk-small">{mcopy.notAdvice}</p>
    </details>
  );
}

const GRAINS: Grain[] = ['week', 'month', 'year'];

function Breakdown({ id, title, get, subject, level = 3 }: { id: string; title: string; get: (g: Grain) => Bar[]; subject: string; level?: 2 | 3 }) {
  const [g, setG] = useState<Grain>('month');
  const bars = get(g);
  const H = level === 2 ? 'h2' : 'h3';
  return (
    <div className="panel mk-breakdown">
      <H>{title}</H>
      <fieldset className="mk-seg">
        <legend>{mcopy.grainLegend}</legend>
        {GRAINS.map((x) => (
          <label key={x}><input type="radio" name={`grain-${id}`} value={x} checked={g === x} onChange={() => setG(x)} />{mcopy.grains[x]}</label>
        ))}
      </fieldset>
      <Bars bars={bars} label={`${subject}, change by ${mcopy.grains[g].toLowerCase()}`} />
      <details className="kit-expandable">
        <summary>{mcopy.tableToggle}</summary>
        <div className="scroll" tabIndex={0} role="region" aria-label={`${subject} by ${mcopy.grains[g].toLowerCase()}`}>
          <table>
            <thead><tr><th scope="col">{mcopy.grainHead[g]}</th><th scope="col" className="num">Change</th></tr></thead>
            <tbody>{[...bars].reverse().map((b) => <tr key={b.label}><td>{b.label}</td><td className="num">{pctWords(b.r)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/** Columns from a zero line: up in blue above it, down in red below it. Hover or focus a column for its figure. */
export function Bars({ bars, label }: { bars: Bar[]; label: string }) {
  const [box, w] = useWidth();
  const [tip, setTip] = useState<number | null>(null);
  if (!bars.length) return <p>Not enough history yet.</p>;
  const h = 220, pt = 28, pb = 36, pl = 4, pr = 4;
  const hi = Math.max(0.01, ...bars.map((b) => b.r)), lo = Math.min(-0.01, ...bars.map((b) => b.r));
  const Y = (v: number) => pt + ((hi - v) / (hi - lo)) * (h - pt - pb);
  const band = (w - pl - pr) / bars.length, bw = Math.min(24, band * 0.6);
  const every = Math.ceil(bars.length / Math.max(1, Math.floor(w / 64)));
  const best = bars.reduce((a, b, i) => (b.r > bars[a].r ? i : a), 0), worst = bars.reduce((a, b, i) => (b.r < bars[a].r ? i : a), 0);
  return (
    <div ref={box} className="mk-chart" onPointerLeave={() => setTip(null)}>
      <svg width={w} height={h} role="img" aria-label={`${label}. Best ${bars[best].label}, ${pctWords(bars[best].r)}. Worst ${bars[worst].label}, ${pctWords(bars[worst].r)}. The table below has every figure.`}>
        {bars.map((b, i) => {
          const x = pl + band * i + (band - bw) / 2, y0 = Y(0), y1 = Y(b.r), top = Math.min(y0, y1), ht = Math.max(1, Math.abs(y1 - y0));
          const r = Math.min(4, ht, bw / 2), up = b.r >= 0;
          const d = up
            ? `M${x},${y0}V${top + r}Q${x},${top} ${x + r},${top}H${x + bw - r}Q${x + bw},${top} ${x + bw},${top + r}V${y0}Z`
            : `M${x},${y0}V${top + ht - r}Q${x},${top + ht} ${x + r},${top + ht}H${x + bw - r}Q${x + bw},${top + ht} ${x + bw},${top + ht - r}V${y0}Z`;
          return (
            <g key={b.label} onPointerEnter={() => setTip(i)}>
              <rect x={pl + band * i} y={pt} width={band} height={h - pt - pb} fill="transparent" />
              <path d={d} fill={up ? UP : DOWN} opacity={tip === null || tip === i ? 1 : 0.45} />
              {(bars.length - 1 - i) % every === 0 && <text x={x + bw / 2} y={h - 10} className="mk-axis" textAnchor="middle">{b.label}</text>}
            </g>
          );
        })}
        <line x1={pl} x2={w - pr} y1={Y(0)} y2={Y(0)} className="mk-zero" />
        <text x={pl} y={16} className="mk-axis">{pctSigned(hi)}</text>
      </svg>
      {tip !== null && (
        <div className="mk-tip" style={{ left: Math.min(Math.max(pl + band * tip + band / 2, 70), w - 70) }} aria-hidden="true">
          <strong>{bars[tip].label}</strong><br />{pctWords(bars[tip].r)}
        </div>
      )}
    </div>
  );
}

function Forecast({ months, value }: { months: number[]; value: number }) {
  if (months.length < 24) return null;
  const fan = simulate(months), past = rolling(months), end = fan[12];
  const money = (g: number) => pounds(value * g);
  return (
    <section aria-labelledby="mk-fc">
      <h2 id="mk-fc">{mcopy.forecastTitle}</h2>
      <p>{mcopy.forecastBody}</p>
      <div className="panel">
        <FanChart fan={fan} value={value} />
        <p><strong>{mcopy.fanHalf(money(end.p25), money(end.p75))}</strong> {mcopy.fanTails(money(end.p10), money(end.p90))}</p>
        <p>{mcopy.forecastHow}</p>
        <details className="kit-expandable">
          <summary>{mcopy.tableToggle}</summary>
          <div className="scroll" tabIndex={0} role="region" aria-label="Range for the next 12 months">
            <table>
              <thead><tr><th scope="col">Months ahead</th><th scope="col" className="num">1 in 10 below</th><th scope="col" className="num">Middle</th><th scope="col" className="num">1 in 10 above</th></tr></thead>
              <tbody>{fan.filter((f) => f.month % 3 === 0 && f.month > 0).map((f) => <tr key={f.month}><td>{f.month}</td><td className="num">{money(f.p10)}</td><td className="num">{money(f.p50)}</td><td className="num">{money(f.p90)}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      </div>
      {past && (
        <div className="panel">
          <h3>{mcopy.pastTitle}</h3>
          <p>{mcopy.past(past.n, pctWords(past.worst), pctWords(past.median), pctWords(past.best))} {mcopy.pastDown(pct(past.down))}</p>
        </div>
      )}
      <details className="kit-expandable">
        <summary>{mcopy.assumptionsTitle}</summary>
        <ul>{mcopy.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
        <p>Based on {months.length} months of prices.</p>
      </details>
    </section>
  );
}

/** Fan chart: the middle line is the typical path, the bands hold the middle half and 8 in 10 of possible paths. */
export function FanChart({ fan, value }: { fan: Fan; value: number }) {
  const [box, w] = useWidth();
  const [tip, setTip] = useState<number | null>(null);
  const h = 260, pt = 16, pb = 36, pl = 4, pr = 96;
  const hi = Math.max(...fan.map((f) => f.p90)), lo = Math.min(...fan.map((f) => f.p10));
  const X = (m: number) => pl + (m / 12) * (w - pl - pr);
  const Y = (v: number) => pt + ((hi - v) / (hi - lo || 1)) * (h - pt - pb);
  const area = (a: 'p10' | 'p25', b: 'p75' | 'p90') =>
    `${fan.map((f, i) => `${i ? 'L' : 'M'}${X(f.month).toFixed(1)},${Y(f[b]).toFixed(1)}`).join('')}${[...fan].reverse().map((f) => `L${X(f.month).toFixed(1)},${Y(f[a]).toFixed(1)}`).join('')}Z`;
  const mid = fan.map((f, i) => `${i ? 'L' : 'M'}${X(f.month).toFixed(1)},${Y(f.p50).toFixed(1)}`).join('');
  const end = fan[12];
  const money = (g: number) => pounds(value * g);
  return (
    <div ref={box} className="mk-chart" onPointerLeave={() => setTip(null)}
      onPointerMove={(e) => { const x = e.clientX - e.currentTarget.getBoundingClientRect().left; setTip(Math.max(0, Math.min(12, Math.round(((x - pl) / (w - pl - pr)) * 12)))); }}>
      <svg width={w} height={h} role="img" aria-label={`Possible value of your mix over the next 12 months. Middle ${money(end.p50)}, 8 in 10 between ${money(end.p10)} and ${money(end.p90)}. The table below has the figures.`}>
        <line x1={pl} x2={X(12)} y1={Y(1)} y2={Y(1)} className="mk-grid" />
        <path d={area('p10', 'p90')} className="mk-band-outer" />
        <path d={area('p25', 'p75')} className="mk-band-inner" />
        <path d={mid} className="mk-mid" />
        <circle cx={X(0)} cy={Y(1)} r={5} className="mk-dot" />
        <text x={X(12) + 8} y={Y(end.p90) + 5} className="mk-axis">{money(end.p90)}</text>
        <text x={X(12) + 8} y={Y(end.p50) + 5} className="mk-axis mk-strong">{money(end.p50)}</text>
        <text x={X(12) + 8} y={Y(end.p10) + 5} className="mk-axis">{money(end.p10)}</text>
        <text x={pl} y={h - 10} className="mk-axis">Today</text>
        <text x={X(12)} y={h - 10} className="mk-axis" textAnchor="end">In 12 months</text>
        {tip !== null && <line x1={X(tip)} x2={X(tip)} y1={pt} y2={h - pb} className="mk-cross" />}
      </svg>
      {tip !== null && (
        <div className="mk-tip" style={{ left: Math.min(Math.max(X(tip), 90), w - 90) }} aria-hidden="true">
          <strong>{tip === 0 ? 'Today' : `${tip} month${tip > 1 ? 's' : ''} ahead`}</strong><br />
          Middle {money(fan[tip].p50)}<br />8 in 10 between {money(fan[tip].p10)} and {money(fan[tip].p90)}
        </div>
      )}
    </div>
  );
}
