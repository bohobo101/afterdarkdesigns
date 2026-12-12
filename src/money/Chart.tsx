import { useEffect, useRef, useState } from 'react';
import { fmt, fmtDate, type Point } from './money';

/** Line chart of net worth. The figures are also in a table below it, so nothing relies on the picture. */
export function Chart({ points, label }: { points: Point[]; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (points.length < 2) return null;
  const h = 240, pl = 8, pr = 8, pt = 16, pb = 40;
  const t = points.map((x) => { const [y, m, d] = x.d.split('-').map(Number); return Date.UTC(y, m - 1, d); });
  const vals = points.map((x) => x.p);
  const lo = Math.min(0, ...vals), hi = Math.max(...vals) || 1;
  const X = (i: number) => pl + ((t[i] - t[0]) / (t[t.length - 1] - t[0] || 1)) * (w - pl - pr);
  const Y = (v: number) => pt + (1 - (v - lo) / (hi - lo || 1)) * (h - pt - pb);
  const line = points.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x.p).toFixed(1)}`).join('');
  const area = `${line}L${X(points.length - 1).toFixed(1)},${Y(lo)}L${X(0).toFixed(1)},${Y(lo)}Z`;
  const first = points[0], last = points[points.length - 1];
  return (
    <div ref={box} className="chart">
      <svg width={w} height={h} role="img" aria-label={`${label}: ${fmt(first.p)} on ${fmtDate(first.d)}, ${fmt(last.p)} on ${fmtDate(last.d)}`}>
        <line x1={pl} x2={w - pr} y1={Y(hi)} y2={Y(hi)} className="grid" />
        <line x1={pl} x2={w - pr} y1={Y(lo)} y2={Y(lo)} className="grid" />
        <path d={area} className="area" />
        <path d={line} className="line" />
        <circle cx={X(points.length - 1)} cy={Y(last.p)} r={5} className="dot" />
        <text x={pl} y={h - 12} className="axis">{fmtDate(first.d)}</text>
        <text x={w - pr} y={h - 12} className="axis" textAnchor="end">{fmtDate(last.d)}</text>
      </svg>
    </div>
  );
}
