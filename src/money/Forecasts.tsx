import { useEffect, useRef, useState } from 'react';
import { FORECASTS, TRACK, blend, type Forecast } from './forecasts';
import { fundLabel, fundName } from './funds';
import { fmtDate } from './money';
import { pct, type Instrument, type Weight } from './market';

const pc = (r: number) => `${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r * 100).toFixed(1)}%`;
const tick = (r: number) => (r === 0 ? '0%' : `${r > 0 ? '+' : '−'}${Math.abs(Math.round(r * 100))}%`);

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

/** Published forecasts, kept apart from the page's own range so the two are never confused. */
export function Forecasts({ funds, ws }: { funds: Instrument[]; ws: Weight[] }) {
  const named = (t: string) => fundName(t, funds.find((i) => i.ticker === t)?.name);
  const rows = funds.map((i) => FORECASTS.find((f) => f.ticker === i.ticker)).filter((f): f is Forecast => !!f);
  const long = rows.filter((f) => f.kind === 'longrun').sort((a, b) => b.mid - a.mid);
  const targets = rows.filter((f) => f.kind === 'target');
  const mix = blend(ws);
  if (!rows.length) return null;
  return (
    <section aria-labelledby="mk-pub">
      <h2 id="mk-pub">What the experts forecast</h2>
      <p>Big fund managers and share analysts publish forecasts. They are shown here with their sources, and with how often forecasts like these have been wrong.</p>

      <ul className="mk-tiles">
        <li>
          <span className="mk-tile-label">Share price targets</span>
          <strong>Hit {Math.round(TRACK.targetsMet * 100)} times in 100</strong>
          <span>After a year, analysts’ price targets were reached only 38% of the time, and missed by 45% on average. <a href={TRACK.targetsUrl} target="_blank" rel="noopener noreferrer">The study<span className="kit-sr-only"> (opens in a new tab)</span></a></span>
        </li>
        <li>
          <span className="mk-tile-label">10-year forecasts</span>
          <strong>Off by about 4% a year</strong>
          <span>Fund managers’ 10-year share forecasts made in 2013 missed by about 4 percentage points a year. No manager was reliably the most accurate. <a href={TRACK.longrunUrl} target="_blank" rel="noopener noreferrer">The study<span className="kit-sr-only"> (opens in a new tab)</span></a></span>
        </li>
      </ul>
      <p>Because no single forecaster has a better record, this uses the middle forecast of many where it can.</p>

      {long.length > 0 && (
        <figure className="cs-figure">
          <h3 className="cs-headline">{mix ? `Fund managers expect your funds to grow about ${pct(mix.mid)} a year over the next 10 years` : 'Fund managers’ 10-year forecasts'}</h3>
          <p className="cs-subtitle">Forecast average growth a year over 10 years, %. The bar runs from the lowest to the highest forecast, and the dot is the middle.{mix && ` Across your funds, forecasts run from ${pct(mix.lo)} to ${pct(mix.hi)} a year.`}</p>
          <RangeRows rows={long.map((f) => ({ key: f.ticker, label: named(f.ticker), f, note: f.stand ? `No forecast for this fund. Shown: ${f.stand}` : undefined }))} />
          <p className="cs-source">Sources: forecasts from 14 fund managers gathered by PortfolioLab (September 2026), and J.P. Morgan (October 2026). In US dollars, before fees. An average over 10 years says nothing about any single year, which can easily be down 20% or up 25%.</p>
          <Table rows={long} named={named} head="A year, over 10 years" />
        </figure>
      )}

      {targets.length > 0 && (
        <figure className="cs-figure">
          <h3 className="cs-headline">Analysts expect {targets.map((f) => `${named(f.ticker)} to ${f.mid >= 0 ? 'rise' : 'fall'} about ${Math.round(Math.abs(f.mid) * 100)}%`).join(' and ')} over the next 12 months</h3>
          <p className="cs-subtitle">Average analyst price target against the price when it was set, %. The bar runs from the lowest to the highest target.</p>
          <RangeRows rows={targets.map((f) => ({ key: f.ticker, label: named(f.ticker), f, note: f.who }))} />
          <p className="cs-source">Sources: {targets.map((f) => `${f.who === '1 analyst' ? 'WallStreetZen' : 'StockAnalysis'}, ${fmtDate(f.date)}`).join('; ')}. In US dollars. Only 38 in 100 targets like these are met after a year.</p>
          <Table rows={targets} named={named} head="Change over 12 months" />
        </figure>
      )}

      <div className="mk-note"><p><strong>Please note: </strong>These are other people’s published forecasts, shown for information. They are not advice, they have often been wrong, and they are checked by hand about twice a year, so they may be out of date.</p></div>
    </section>
  );
}

function Table({ rows, named, head }: { rows: Forecast[]; named: (t: string) => string; head: string }) {
  return (
    <details className="kit-expandable">
      <summary>Show the figures as a table</summary>
      <div className="scroll" tabIndex={0} role="region" aria-label={`${head}: table`}>
        <table>
          <thead><tr><th scope="col">Fund</th><th scope="col" className="num">Lowest</th><th scope="col" className="num">Middle</th><th scope="col" className="num">Highest</th><th scope="col">Source</th></tr></thead>
          <tbody>{rows.map((f) => (
            <tr key={f.ticker}><td>{fundLabel(f.ticker, named(f.ticker))}</td><td className="num">{pc(f.lo)}</td><td className="num">{pc(f.mid)}</td><td className="num">{pc(f.hi)}</td>
              <td><a href={f.url} target="_blank" rel="noopener noreferrer">{f.who}, {fmtDate(f.date)}<span className="kit-sr-only"> (opens in a new tab)</span></a></td></tr>
          ))}</tbody>
        </table>
      </div>
    </details>
  );
}

function RangeRows({ rows }: { rows: { key: string; label: string; f: Forecast; note?: string }[] }) {
  const [box, w] = useWidth();
  const lo = Math.min(0, ...rows.map((x) => x.f.lo)), hi = Math.max(0, ...rows.map((x) => x.f.hi));
  const span = hi - lo || 0.1, step = span > 0.3 ? 0.2 : span > 0.12 ? 0.05 : 0.02;
  const tk: number[] = [];
  for (let v = Math.floor(lo / step) * step; v <= hi + 1e-9; v += step) tk.push(+v.toFixed(4));
  const L = Math.min(lo, tk[0]), H = Math.max(hi, tk[tk.length - 1]);
  const X = (v: number) => 24 + ((v - L) / (H - L || 1)) * (w - 96);
  const shown = w < 520 ? tk.filter((t, i) => t === 0 || i % 2 === tk.indexOf(0) % 2) : tk;
  return (
    <div ref={box} className="mk-chart" aria-hidden="true">
      <svg width={w} height={24}>{shown.map((t) => <text key={t} x={X(t)} y={16} textAnchor="middle" className="cs-axis">{tick(t)}</text>)}</svg>
      {rows.map((x) => (
        <div key={x.key} className="cs-row">
          <p className="cs-rowlabel"><strong>{x.key}</strong> {x.label}{x.note && <><br />{x.note}</>}</p>
          <svg width={w} height={24}>
            {shown.map((t) => <line key={t} x1={X(t)} x2={X(t)} y1={0} y2={24} className={t === 0 ? 'cs-zero' : 'cs-grid'} />)}
            <rect x={X(x.f.lo)} y={6} width={Math.max(4, X(x.f.hi) - X(x.f.lo))} height={12} rx={6} fill="var(--cs-band)" opacity={x.f.stand ? 0.15 : 0.35} />
            <circle cx={X(x.f.mid)} cy={12} r={6} fill={x.f.stand ? 'var(--cs-muted)' : 'var(--cs-highlight)'} stroke="var(--cs-surface)" strokeWidth={2} />
            <text x={Math.max(X(x.f.hi), X(x.f.mid) + 6) + 8} y={17} className="cs-label">{pc(x.f.mid)}</text>
          </svg>
        </div>
      ))}
    </div>
  );
}
