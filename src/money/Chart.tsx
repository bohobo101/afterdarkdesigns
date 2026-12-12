import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { fmt, fmtDate, type Point } from './money';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Three or four round values (in pence) that cover lo to hi, for the value axis. */
function ticks(lo: number, hi: number): number[] {
  const span = hi - lo || Math.abs(hi) || 100;
  const raw = span / 3;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const out: number[] = [];
  for (let v = Math.floor(lo / step) * step; v <= hi + step * 0.001; v += step) out.push(v);
  if (out[out.length - 1] < hi) out.push(out[out.length - 1] + step);
  return out;
}

/** Short money for axis labels: £120k, £1.2m, £950. */
const short = (p: number) => {
  const v = p / 100, a = Math.abs(v), s = v < 0 ? '-' : '';
  if (a >= 1e6) return `${s}£${+(a / 1e6).toFixed(a >= 1e7 ? 0 : 1)}m`;
  if (a >= 1e3) return `${s}£${+(a / 1e3).toFixed(a >= 1e4 ? 0 : 1)}k`;
  return `${s}£${Math.round(a)}`;
};

/**
 * Line chart of a balance over time, with a value axis, date labels and a crosshair readout.
 * Pointer, touch and arrow keys all move the readout. The figures are also in a table beside it.
 */
export function Chart({ points, label }: { points: Point[]; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (points.length < 2) return null;

  const t = points.map((x) => { const [y, m, d] = x.d.split('-').map(Number); return Date.UTC(y, m - 1, d); });
  const vals = points.map((x) => x.p);
  const tk = ticks(Math.min(...vals) > 0 ? Math.min(...vals) * 0.9 : Math.min(0, ...vals), Math.max(...vals));
  const lo = tk[0], hi = tk[tk.length - 1];
  const labelW = Math.max(...tk.map((v) => short(v).length)) * 10 + 12;
  const h = 260, pl = labelW, pr = 12, pt = 16, pb = 40;
  const X = (i: number) => pl + ((t[i] - t[0]) / (t[t.length - 1] - t[0] || 1)) * (w - pl - pr);
  const Y = (v: number) => pt + (1 - (v - lo) / (hi - lo || 1)) * (h - pt - pb);
  const line = points.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x.p).toFixed(1)}`).join('');
  const area = `${line}L${X(points.length - 1).toFixed(1)},${Y(lo)}L${X(0).toFixed(1)},${Y(lo)}Z`;
  const first = points[0], last = points[points.length - 1];

  // Date labels: first and last always, plus month starts when there is room.
  const span = t[t.length - 1] - t[0];
  const monthTicks: { x: number; text: string }[] = [];
  if (span > 40 * 864e5) {
    const d0 = new Date(t[0]);
    const step = Math.max(1, Math.ceil((span / (30 * 864e5)) / Math.max(1, Math.floor((w - pl - pr) / 100))));
    for (let d = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 1)); d.getTime() < t[t.length - 1]; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + step, 1))) {
      const x = pl + ((d.getTime() - t[0]) / span) * (w - pl - pr);
      if (x > pl + 110 && x < w - pr - 110) monthTicks.push({ x, text: d.getUTCMonth() === 0 ? String(d.getUTCFullYear()) : MONTHS[d.getUTCMonth()] });
    }
  }

  const nearest = (px: number) => {
    let best = 0;
    for (let i = 1; i < points.length; i++) if (Math.abs(X(i) - px) < Math.abs(X(best) - px)) best = i;
    return best;
  };
  const onMove = (e: PointerEvent<SVGRectElement>) => setAt(nearest(e.clientX - e.currentTarget.ownerSVGElement!.getBoundingClientRect().left));
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const i = at ?? points.length - 1;
    if (e.key === 'ArrowLeft') { setAt(Math.max(0, i - 1)); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { setAt(Math.min(points.length - 1, i + 1)); e.preventDefault(); }
    else if (e.key === 'Home') { setAt(0); e.preventDefault(); }
    else if (e.key === 'End') { setAt(points.length - 1); e.preventDefault(); }
    else if (e.key === 'Escape') setAt(null);
  };
  const cur = at === null ? null : points[at];
  const tipLeft = at === null ? 0 : Math.min(Math.max(X(at), 90), w - 90);

  return (
    <div ref={box} className="chart">
      <svg width={w} height={h} role="img" tabIndex={0} onKeyDown={onKey} onBlur={() => setAt(null)}
        aria-label={`${label}: ${fmt(first.p)} on ${fmtDate(first.d)}, ${fmt(last.p)} on ${fmtDate(last.d)}. Use the left and right arrow keys to read each date.`}>
        {tk.map((v) => (
          <g key={v}>
            <line x1={pl} x2={w - pr} y1={Y(v)} y2={Y(v)} className={v === lo ? 'baseline' : 'grid'} />
            <text x={pl - 8} y={Y(v)} dy="0.35em" textAnchor="end" className="axis">{short(v)}</text>
          </g>
        ))}
        <path d={area} className="area" />
        <path d={line} className="line" />
        {monthTicks.map((m) => <text key={m.x} x={m.x} y={h - 12} textAnchor="middle" className="axis">{m.text}</text>)}
        <text x={pl} y={h - 12} className="axis">{fmtDate(first.d)}</text>
        <text x={w - pr} y={h - 12} className="axis" textAnchor="end">{fmtDate(last.d)}</text>
        {cur ? (
          <>
            <line x1={X(at!)} x2={X(at!)} y1={pt} y2={h - pb} className="cross" />
            <circle cx={X(at!)} cy={Y(cur.p)} r={6} className="dot" />
          </>
        ) : <circle cx={X(points.length - 1)} cy={Y(last.p)} r={6} className="dot" />}
        <rect x={pl} y={0} width={Math.max(0, w - pl - pr)} height={h - pb} fill="transparent"
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setAt(null)} />
      </svg>
      {cur && (
        <div className="chart-tip" style={{ left: tipLeft }} aria-hidden="true">
          <strong>{fmt(cur.p)}</strong><br />{fmtDate(cur.d)}
        </div>
      )}
      <p className="kit-sr-only" aria-live="polite">{cur ? `${fmtDate(cur.d)}: ${fmt(cur.p)}` : ''}</p>
    </div>
  );
}
