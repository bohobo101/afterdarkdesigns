import { useEffect, useRef, useState, type ReactNode } from 'react';
import { mcopy } from './market-copy';
import {
  PERIODS, breakdown, isMarket, mixBreakdown, mixMonths, mixTrailing, monthReturns, pct, pctSigned, pctWords, rolling, simulate, stats, ticks,
  trailing, weights, type Bar, type Fan, type Grain, type Instrument, type Market,
} from './market';
import { allHoldings, fmtDate, type Account } from './money';
import { fundLabel, fundName } from './funds';
import { ExtLink } from './form';
import { Forecasts } from './Forecasts';
import { marketFromSheets } from './sheet';
import './chart-style.css';
import './markets.css';

const whole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
/** Pence to whole pounds, for estimates where pence would suggest false precision. */
const pounds = (p: number) => whole.format(Math.round(p / 100));
const compact = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', notation: 'compact', maximumFractionDigits: 1 });
const pctShort = (r: number) => r === 0 ? '0%' : `${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r * 100).toFixed(Math.abs(r) < 0.1 ? 1 : 0)}%`;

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
    const pricesUrl = import.meta.env.VITE_MONEY_PRICES_CSV as string | undefined;
    const newsUrl = import.meta.env.VITE_MONEY_HEADLINES_CSV as string | undefined;
    if (pricesUrl && newsUrl) {
      Promise.all([fetch(pricesUrl, { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : '')),
        fetch(newsUrl, { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : ''))])
        .then(([p, h]) => setM(p ? marketFromSheets(p, h) : null)).catch(() => setM(null));
      return;
    }
    fetch('/money/market.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null)).then((x) => setM(isMarket(x) ? x : null)).catch(() => setM(null));
  }, [initial]);
  return m;
}

/** A chart with its headline (the takeaway), subtitle (what and units), optional controls, table and source line. */
function Figure({ headline, subtitle, source, controls, table, children }: {
  headline: string; subtitle: string; source: string; controls?: ReactNode; table?: ReactNode; children: ReactNode;
}) {
  return (
    <figure className="cs-figure">
      <h3 className="cs-headline">{headline}</h3>
      {subtitle && <p className="cs-subtitle">{subtitle}</p>}
      {controls}
      {children}
      <p className="cs-source">{source}</p>
      {table && (
        <details className="kit-expandable">
          <summary>{mcopy.tableToggle}</summary>
          <div className="scroll" tabIndex={0} role="region" aria-label={`${headline}: table`}>{table}</div>
        </details>
      )}
    </figure>
  );
}

const GRAINS: Grain[] = ['week', 'month', 'year'];
function GrainPicker({ id, g, set }: { id: string; g: Grain; set: (g: Grain) => void }) {
  return (
    <fieldset className="mk-seg">
      <legend>{mcopy.grainLegend}</legend>
      {GRAINS.map((x) => <label key={x}><input type="radio" name={`grain-${id}`} value={x} checked={g === x} onChange={() => set(x)} />{mcopy.grains[x]}</label>)}
    </fieldset>
  );
}

const nameOf = (i: Instrument) => fundName(i.ticker, i.name);

export function Markets({ accounts, market }: { accounts: Account[]; market?: Market }) {
  const m = useMarket(market);
  if (m === undefined) return <p role="status">Loading prices…</p>;
  if (!m || !m.items.length) return <p className="lead">{mcopy.noData}</p>;
  const held = allHoldings(accounts);
  const ws = weights(held.map((h) => ({ ticker: h.ticker, p: h.p })), m);
  const value = held.filter((h) => ws.some((w) => w.ticker === h.ticker)).reduce((s, h) => s + h.p, 0);
  const funds = [...m.items].sort((a, b) => (held.find((h) => h.ticker === b.ticker)?.p ?? 0) - (held.find((h) => h.ticker === a.ticker)?.p ?? 0));
  const source = mcopy.source(fmtDate(m.updated.slice(0, 10)));
  return (
    <>
      <p className="lead">{mcopy.lead}</p>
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
            <ChangeFigure id="mix" subject={mcopy.mixSubject} get={(g) => mixBreakdown(m, ws, g)} source={source} />
          </>
        ) : <p>{mcopy.noMix}</p>}
      </section>

      {ws.length > 0 && <Forecast months={mixMonths(m, ws)} value={value} source={source} />}

      <Forecasts funds={funds} ws={ws} />

      <section aria-labelledby="mk-funds">
        <h2 id="mk-funds">{mcopy.holdingsTitle}</h2>
        <CompareFigure funds={funds} source={source} />
        <RangeFigure funds={funds} source={source} />
        <p>{mcopy.holdingsBody}</p>
        {funds.map((i) => <FundDetail key={i.ticker} i={i} source={source} />)}
      </section>
    </>
  );
}

/** Columns over time for one subject, with a takeaway headline. */
function ChangeFigure({ id, subject, get, source }: { id: string; subject: string; get: (g: Grain) => Bar[]; source: string }) {
  const [g, setG] = useState<Grain>('month');
  const bars = get(g);
  const unit = mcopy.units[g];
  const ups = bars.filter((b) => b.r > 0).length;
  const last = bars[bars.length - 1];
  const avg = bars.length ? bars.reduce((s, b) => s + b.r, 0) / bars.length : 0;
  return (
    <Figure
      headline={bars.length ? mcopy.changeHeadline(subject, ups, bars.length, unit) : subject}
      subtitle={bars.length ? mcopy.changeSubtitle(unit, last.label, pctWords(last.r), pctWords(avg)) : ''}
      source={source}
      controls={<GrainPicker id={id} g={g} set={setG} />}
      table={
        <table>
          <thead><tr><th scope="col">{mcopy.grainHead[g]}</th><th scope="col" className="num">Change</th></tr></thead>
          <tbody>{[...bars].reverse().map((b) => <tr key={b.label}><td>{b.label}</td><td className="num">{pctWords(b.r)}</td></tr>)}</tbody>
        </table>
      }>
      <Columns bars={bars} label={`${subject}, change each ${unit}`} />
    </Figure>
  );
}

/**
 * Columns from a zero line. Every column is the muted colour except the latest, which is the highlight.
 * Gridlines carry the scale; the latest, best and worst columns are labelled directly.
 */
export function Columns({ bars, label }: { bars: Bar[]; label: string }) {
  const [box, w] = useWidth();
  const [tip, setTip] = useState<number | null>(null);
  if (!bars.length) return <p>Not enough history yet.</p>;
  const h = 260, pt = 28, pb = 56;
  const vals = bars.map((b) => b.r);
  const tk = ticks(Math.min(0, ...vals), Math.max(0, ...vals));
  const hi = Math.max(tk[tk.length - 1], ...vals), lo = Math.min(tk[0], ...vals);
  const Y = (v: number) => pt + ((hi - v) / (hi - lo || 1)) * (h - pt - pb);
  const band = w / bars.length, bw = Math.min(24, band * 0.62);
  const every = Math.ceil(bars.length / Math.max(1, Math.floor(w / 72)));
  const n = bars.length - 1;
  const best = vals.indexOf(Math.max(...vals)), worst = vals.indexOf(Math.min(...vals));
  const labelled = [n];
  for (const i of [best, worst]) if (labelled.every((j) => Math.abs(j - i) * band >= 56)) labelled.push(i);
  return (
    <div ref={box} className="mk-chart" onPointerLeave={() => setTip(null)}>
      <svg width={w} height={h} role="img" aria-label={`${label}. Latest ${bars[n].label}, ${pctWords(bars[n].r)}. Best ${bars[best].label}, ${pctWords(bars[best].r)}. Worst ${bars[worst].label}, ${pctWords(bars[worst].r)}. The table has every figure.`}>
        {tk.filter((t) => t !== 0).map((t) => (
          <g key={t}><line x1={0} x2={w} y1={Y(t)} y2={Y(t)} className="cs-grid" /><text x={w} y={Y(t) - 6} textAnchor="end" className="cs-axis">{pctShort(t)}</text></g>
        ))}
        {bars.map((b, i) => {
          const x = band * i + (band - bw) / 2, y0 = Y(0), y1 = Y(b.r), top = Math.min(y0, y1), ht = Math.max(1, Math.abs(y1 - y0));
          const r = Math.min(4, ht, bw / 2), up = b.r >= 0;
          const d = up
            ? `M${x},${y0}V${top + r}Q${x},${top} ${x + r},${top}H${x + bw - r}Q${x + bw},${top} ${x + bw},${top + r}V${y0}Z`
            : `M${x},${y0}V${top + ht - r}Q${x},${top + ht} ${x + r},${top + ht}H${x + bw - r}Q${x + bw},${top + ht} ${x + bw},${top + ht - r}V${y0}Z`;
          return (
            <g key={b.label} onPointerEnter={() => setTip(i)}>
              <rect x={band * i} y={0} width={band} height={h} fill="transparent" />
              <path d={d} fill={i === n ? 'var(--cs-highlight)' : 'var(--cs-muted)'} opacity={tip === null || tip === i ? 1 : 0.5} />
              {labelled.includes(i) && <text x={Math.min(Math.max(x + bw / 2, 24), w - 24)} y={up ? top - 6 : top + ht + 18} textAnchor="middle" className="cs-label cs-halo">{pctShort(b.r)}</text>}
              {(n - i) % every === 0 && <text x={Math.min(Math.max(x + bw / 2, 28), w - 28)} y={h - 8} className="cs-axis" textAnchor="middle">{b.label}</text>}
            </g>
          );
        })}
        <line x1={0} x2={w} y1={Y(0)} y2={Y(0)} className="cs-zero" />
      </svg>
      {tip !== null && (
        <div className="mk-tip" style={{ left: Math.min(Math.max(band * tip + band / 2, 70), w - 70) }} aria-hidden="true">
          <strong>{bars[tip].label}</strong><br />{pctWords(bars[tip].r)}
        </div>
      )}
    </div>
  );
}

/** Horizontal bars, one per fund, sorted, so the best and worst are visible at a glance. */
function CompareFigure({ funds, source }: { funds: Instrument[]; source: string }) {
  const [g, setG] = useState<Grain>('year');
  const per = PERIODS.find((p) => p.id === g)!;
  const rows = funds.map((i) => ({ i, r: trailing(i.daily, per.days) })).filter((x): x is { i: Instrument; r: number } => x.r !== null).sort((a, b) => b.r - a.r);
  if (!rows.length) return null;
  const top = rows[0], bottom = rows[rows.length - 1];
  return (
    <Figure
      headline={mcopy.compareHeadline(nameOf(top.i), pctWords(top.r), mcopy.units[g])}
      subtitle={mcopy.compareSubtitle(mcopy.units[g], nameOf(bottom.i), pctWords(bottom.r))}
      source={source}
      controls={<GrainPicker id="compare" g={g} set={setG} />}
      table={
        <table>
          <thead><tr><th scope="col">Fund</th><th scope="col" className="num">{per.label}</th></tr></thead>
          <tbody>{rows.map(({ i, r }) => <tr key={i.ticker}><td>{fundLabel(i.ticker, i.name)}</td><td className="num">{pctWords(r)}</td></tr>)}</tbody>
        </table>
      }>
      <HBars rows={rows.map(({ i, r }) => ({ key: i.ticker, label: nameOf(i), r }))} highlight={top.i.ticker} />
    </Figure>
  );
}

/** Rows with the fund name as wrapping text above each bar, so long names fit on a phone. */
function HBars({ rows, highlight }: { rows: { key: string; label: string; r: number }[]; highlight: string }) {
  const [box, w] = useWidth();
  const vals = rows.map((x) => x.r), lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
  const pad = 64, X = (v: number) => (lo < 0 ? pad : 0) + ((v - lo) / (hi - lo || 1)) * (w - pad - (lo < 0 ? pad : 0));
  return (
    <div ref={box} className="mk-chart" aria-hidden="true">
      {rows.map((x) => {
        const x0 = X(0), x1 = X(x.r), up = x.r >= 0;
        return (
          <div key={x.key} className="cs-row">
            <p className="cs-rowlabel"><strong>{x.key}</strong> {x.label}</p>
            <svg width={w} height={24}>
              <line x1={x0} x2={x0} y1={0} y2={24} className="cs-zero" />
              <rect x={Math.min(x0, x1)} y={5} width={Math.max(2, Math.abs(x1 - x0))} height={14} rx={2} fill={x.key === highlight ? 'var(--cs-highlight)' : 'var(--cs-muted)'} />
              <text x={up ? x1 + 6 : x1 - 6} y={17} textAnchor={up ? 'start' : 'end'} className="cs-label">{pctShort(x.r)}</text>
            </svg>
          </div>
        );
      })}
    </div>
  );
}

/** One row per fund: the band holds 8 in 10 possible next years, the darker part the middle half, the dot the middle. */
function RangeFigure({ funds, source }: { funds: Instrument[]; source: string }) {
  const rows = funds.map((i) => {
    const months = [...monthReturns(i.monthly).values()];
    return months.length >= 24 ? { i, f: simulate(months)[12] } : null;
  }).filter((x): x is { i: Instrument; f: Fan[number] } => !!x).sort((a, b) => (a.f.p90 - a.f.p10) - (b.f.p90 - b.f.p10));
  if (rows.length < 2) return null;
  const narrow = rows[0], wide = rows[rows.length - 1];
  return (
    <Figure
      headline={mcopy.rangeHeadline(nameOf(wide.i), nameOf(narrow.i))}
      subtitle={mcopy.rangeSubtitle}
      source={`${source} ${mcopy.rangeSource}`}
      table={
        <table>
          <thead><tr><th scope="col">Fund</th><th scope="col" className="num">1 in 10 below</th><th scope="col" className="num">Middle</th><th scope="col" className="num">1 in 10 above</th></tr></thead>
          <tbody>{rows.map(({ i, f }) => <tr key={i.ticker}><td>{fundLabel(i.ticker, i.name)}</td><td className="num">{pctSigned(f.p10 - 1)}</td><td className="num">{pctSigned(f.p50 - 1)}</td><td className="num">{pctSigned(f.p90 - 1)}</td></tr>)}</tbody>
        </table>
      }>
      <Ranges rows={rows.map(({ i, f }) => ({ key: i.ticker, label: nameOf(i), f }))} />
    </Figure>
  );
}

function Ranges({ rows }: { rows: { key: string; label: string; f: Fan[number] }[] }) {
  const [box, w] = useWidth();
  const lo = Math.min(0, ...rows.map((x) => x.f.p10 - 1)), hi = Math.max(0, ...rows.map((x) => x.f.p90 - 1));
  const tk = ticks(lo, hi, w < 520 ? 3 : 5);
  const L = Math.min(lo, tk[0]), H = Math.max(hi, tk[tk.length - 1]);
  const X = (v: number) => 24 + ((v - L) / (H - L || 1)) * (w - 48);
  const grid = (h: number) => tk.map((t) => <line key={t} x1={X(t)} x2={X(t)} y1={0} y2={h} className={t === 0 ? 'cs-zero' : 'cs-grid'} />);
  return (
    <div ref={box} className="mk-chart" aria-hidden="true">
      <svg width={w} height={24}>{tk.map((t) => <text key={t} x={X(t)} y={16} textAnchor="middle" className="cs-axis">{pctShort(t)}</text>)}</svg>
      {rows.map((x) => (
        <div key={x.key} className="cs-row">
          <p className="cs-rowlabel"><strong>{x.key}</strong> {x.label}</p>
          <svg width={w} height={24}>
            {grid(24)}
            <rect x={X(x.f.p10 - 1)} y={6} width={X(x.f.p90 - 1) - X(x.f.p10 - 1)} height={12} rx={6} fill="var(--cs-band)" opacity={0.25} />
            <rect x={X(x.f.p25 - 1)} y={6} width={X(x.f.p75 - 1) - X(x.f.p25 - 1)} height={12} rx={6} fill="var(--cs-band)" opacity={0.6} />
            <circle cx={X(x.f.p50 - 1)} cy={12} r={6} fill="var(--cs-ink)" stroke="var(--cs-surface)" strokeWidth={2} />
          </svg>
        </div>
      ))}
    </div>
  );
}

function FundDetail({ i, source }: { i: Instrument; source: string }) {
  const months = [...monthReturns(i.monthly).values()];
  const st = stats(months);
  const end = months.length >= 24 ? simulate(months)[12] : null;
  return (
    <details className="kit-expandable mk-fund">
      <summary><span>{nameOf(i)} <span className="ticker">{i.ticker}</span></span></summary>
      <p>{mcopy.currency(i.currency)}</p>
      <ChangeFigure id={i.ticker} subject={fundLabel(i.ticker, i.name)} get={(g) => breakdown(i, g)} source={source} />
      <h3>{mcopy.newsTitle}</h3>
      <p>{mcopy.newsBody}</p>
      {i.news.length ? (
        <ul className="mk-news">
          {i.news.map((n) => (
            <li key={n.url}>
              <ExtLink href={n.url}>{n.title}</ExtLink>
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

function Forecast({ months, value, source }: { months: number[]; value: number; source: string }) {
  if (months.length < 24) return null;
  const fan = simulate(months), past = rolling(months), end = fan[12];
  const money = (g: number) => pounds(value * g);
  return (
    <section aria-labelledby="mk-fc">
      <h2 id="mk-fc">{mcopy.forecastTitle}</h2>
      <p>{mcopy.forecastBody}</p>
      <Figure
        headline={mcopy.fanHalf(money(end.p25), money(end.p75))}
        subtitle={mcopy.fanSubtitle(money(1))}
        source={`${source} ${mcopy.fanSource(months.length)}`}
        table={
          <table>
            <thead><tr><th scope="col">Months ahead</th><th scope="col" className="num">1 in 10 below</th><th scope="col" className="num">Middle</th><th scope="col" className="num">1 in 10 above</th></tr></thead>
            <tbody>{fan.filter((f) => f.month % 3 === 0 && f.month > 0).map((f) => <tr key={f.month}><td>{f.month}</td><td className="num">{money(f.p10)}</td><td className="num">{money(f.p50)}</td><td className="num">{money(f.p90)}</td></tr>)}</tbody>
          </table>
        }>
        <FanChart fan={fan} value={value} />
        <p>{mcopy.fanTails(money(end.p10), money(end.p90))} {mcopy.forecastHow}</p>
      </Figure>
      {past && (
        <div className="panel">
          <h3>{mcopy.pastTitle}</h3>
          <p>{mcopy.past(past.n, pctWords(past.worst), pctWords(past.median), pctWords(past.best))} {mcopy.pastDown(pct(past.down))}</p>
        </div>
      )}
      <details className="kit-expandable">
        <summary>{mcopy.assumptionsTitle}</summary>
        <ul>{mcopy.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
      </details>
    </section>
  );
}

/** Fan chart: muted bands for the ranges, the middle path as the one highlight, labels at the right-hand end. */
export function FanChart({ fan, value }: { fan: Fan; value: number }) {
  const [box, w] = useWidth();
  const [tip, setTip] = useState<number | null>(null);
  const narrow = w < 520;
  const h = 280, pt = 24, pb = 32, pr = narrow ? 88 : 170;
  const gs = fan.flatMap((f) => [f.p10, f.p90]).map((g) => (value * g) / 100);
  const tk = ticks(Math.min(...gs), Math.max(...gs), 4);
  const lo = Math.min(tk[0], ...gs), hi = Math.max(tk[tk.length - 1], ...gs);
  const X = (m: number) => (m / 12) * (w - pr);
  const Y = (gbp: number) => pt + ((hi - gbp) / (hi - lo || 1)) * (h - pt - pb);
  const G = (g: number) => Y((value * g) / 100);
  const area = (a: 'p10' | 'p25', b: 'p75' | 'p90') =>
    `${fan.map((f, i) => `${i ? 'L' : 'M'}${X(f.month).toFixed(1)},${G(f[b]).toFixed(1)}`).join('')}${[...fan].reverse().map((f) => `L${X(f.month).toFixed(1)},${G(f[a]).toFixed(1)}`).join('')}Z`;
  const mid = fan.map((f, i) => `${i ? 'L' : 'M'}${X(f.month).toFixed(1)},${G(f.p50).toFixed(1)}`).join('');
  const end = fan[12];
  const money = (g: number) => pounds(value * g);
  const ends = [
    { y: G(end.p90), t: narrow ? money(end.p90) : `1 in 10 above ${money(end.p90)}`, strong: false },
    { y: G(end.p50), t: narrow ? money(end.p50) : `Middle ${money(end.p50)}`, strong: true },
    { y: G(end.p10), t: narrow ? money(end.p10) : `1 in 10 below ${money(end.p10)}`, strong: false },
  ];
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 20) ends[i].y = ends[i - 1].y + 20;
  return (
    <div ref={box} className="mk-chart" onPointerLeave={() => setTip(null)}
      onPointerMove={(e) => { const x = e.clientX - e.currentTarget.getBoundingClientRect().left; setTip(Math.max(0, Math.min(12, Math.round((x / (w - pr)) * 12)))); }}>
      <svg width={w} height={h} role="img" aria-label={`Possible value of your mix over the next 12 months. Middle ${money(end.p50)}, 8 in 10 between ${money(end.p10)} and ${money(end.p90)}. The table has the figures.`}>
        {tk.map((t) => <g key={t}><line x1={0} x2={X(12)} y1={Y(t)} y2={Y(t)} className="cs-grid" /><text x={0} y={Y(t) - 6} className="cs-axis">{compact.format(t)}</text></g>)}
        <path d={area('p10', 'p90')} fill="var(--cs-band)" opacity={0.14} />
        <path d={area('p25', 'p75')} fill="var(--cs-band)" opacity={0.3} />
        <path d={mid} fill="none" stroke="var(--cs-highlight)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={X(0) + 5} cy={G(1)} r={5} fill="var(--cs-ink)" stroke="var(--cs-surface)" strokeWidth={2} />
        {ends.map((e) => <text key={e.t} x={X(12) + 8} y={e.y + 5} className={e.strong ? 'cs-label' : 'cs-axis'}>{e.t}</text>)}
        <text x={0} y={h - 8} className="cs-axis">Today</text>
        <text x={X(12)} y={h - 8} className="cs-axis" textAnchor="end">In 12 months</text>
        {tip !== null && <line x1={X(tip)} x2={X(tip)} y1={pt} y2={h - pb} stroke="var(--cs-ink)" strokeWidth={1} />}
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
