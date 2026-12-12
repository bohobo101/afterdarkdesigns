import { useState, type ReactNode } from 'react';
import { fmt } from './money';

import { HIGHLIGHT, LOSS as LOSS_T, MUTED, SERIES } from './vizTokens';
export { SERIES };
export const OTHER = MUTED;
export type Part = { key: string; label: string; value: number; color: string };

/** Gives each key a fixed colour from its position in a stable list, folding a 9th and later into Other. */
export function colourParts(stable: string[], items: { key: string; label: string; value: number }[]): Part[] {
  const out: Part[] = [];
  let other = 0;
  for (const it of items) {
    const i = stable.indexOf(it.key);
    if (i >= 0 && i < SERIES.length) out.push({ ...it, color: SERIES[i] });
    else other += it.value;
  }
  if (other > 0) out.push({ key: '_other', label: 'Other', value: other, color: OTHER });
  return out;
}

const pct = (v: number, t: number) => `${Math.round((v / (t || 1)) * 100)}%`;

/**
 * A tall segmented bar: one whole split into parts, with a legend that names every part with its amount and share.
 * The legend is the text alternative; hovering a block shows the same figures.
 */
export function SegBar({ parts, label, scale, legend = true }: { parts: Part[]; label: string; scale?: number; legend?: boolean }) {
  const [tip, setTip] = useState<{ p: Part; x: number } | null>(null);
  const shown = parts.filter((p) => p.value > 0);
  const total = shown.reduce((s, p) => s + p.value, 0);
  const width = scale ? (total / scale) * 100 : 100;
  return (
    <div className="seg">
      <div className="seg-track" role="img" aria-label={`${label}: ${shown.map((p) => `${p.label} ${fmt(p.value)}, ${pct(p.value, total)}`).join('; ')}`}
        onPointerLeave={() => setTip(null)}>
        <div className="seg-bar" style={{ width: `${width}%` }}>
          {shown.map((p) => (
            <span key={p.key} className="seg-part" style={{ flexGrow: p.value, background: p.color }}
              onPointerMove={(e) => setTip({ p, x: e.clientX - e.currentTarget.parentElement!.parentElement!.getBoundingClientRect().left })} />
          ))}
        </div>
        {tip && (
          <div className="seg-tip" style={{ left: tip.x }} aria-hidden="true">
            <strong>{tip.p.label}</strong><br />{fmt(tip.p.value)} ({pct(tip.p.value, total)})
          </div>
        )}
      </div>
      {legend && (
        <ul className="legend">
          {shown.map((p) => (
            <li key={p.key}><Swatch color={p.color} /><span className="legend-name">{p.label}</span>
              <span className="legend-val">{fmt(p.value)} <span className="legend-pct">{pct(p.value, total)}</span></span></li>
          ))}
        </ul>
      )}
    </div>
  );
}

export const Swatch = ({ color }: { color: string }) => <span className="swatch" style={{ background: color }} aria-hidden="true" />;

/** Rows on one shared scale, for comparing totals such as money in against bills. */
export function CompareRows({ rows }: { rows: { label: string; parts: Part[]; note?: ReactNode }[] }) {
  const max = Math.max(...rows.map((r) => r.parts.reduce((s, p) => s + p.value, 0)), 1);
  return (
    <div className="compare">
      {rows.map((r) => (
        <div key={r.label} className="compare-row">
          <span className="compare-label">{r.label}</span>
          <span className="compare-val">{fmt(r.parts.reduce((s, p) => s + p.value, 0))}</span>
          <div className="compare-bar"><SegBar parts={r.parts} label={r.label} scale={max} legend={false} /></div>
          {r.note}
        </div>
      ))}
    </div>
  );
}

/** Diverging pair (dataviz reference: blue for gains, red for losses, grey zero line). Words carry the sign too. */
export const GAIN = HIGHLIGHT, LOSS = LOSS_T;

/**
 * Gain or loss per fund as bars either side of a zero line, largest first.
 * Each row says "up" or "down" in words, so colour is never the only cue.
 */
export function Gains({ rows, label }: { rows: { key: string; label: string; sub?: string; value: number }[]; label: string }) {
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  const maxUp = Math.max(0, ...sorted.map((r) => r.value)), maxDown = Math.max(0, ...sorted.map((r) => -r.value));
  const span = maxUp + maxDown || 1;
  const zero = (maxDown / span) * 100;
  return (
    <ul className="gainbars" aria-label={label}>
      {sorted.map((r) => {
        const wpc = (Math.abs(r.value) / span) * 100;
        const up = r.value >= 0;
        return (
          <li key={r.key}>
            <span className="gb-name">{r.label}{r.sub && <span className="gb-sub">{r.sub}</span>}</span>
            <span className="gb-val">{up ? 'Up' : 'Down'} {fmt(Math.abs(r.value))}</span>
            <span className="gb-track" aria-hidden="true">
              <span className="gb-zero" style={{ left: `${zero}%` }} />
              <span className="gb-bar" style={{ left: up ? `${zero}%` : `${zero - wpc}%`, width: `${Math.max(wpc, 0.6)}%`, background: up ? GAIN : LOSS }} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Editorial chart header: the takeaway as a sentence, then what is measured and in what units. */
export function Takeaway({ title, sub }: { title: string; sub?: string }) {
  return (<><p className="cs-headline">{title}</p>{sub && <p className="cs-subtitle">{sub}</p>}</>);
}
/** Quiet source line under a chart. */
export const Source = ({ children }: { children: ReactNode }) => <p className="cs-source">{children}</p>;
