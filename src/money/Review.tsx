import { useState, type ReactNode } from 'react';
import { driveToken } from './firebase';
import { ExtLink } from './form';
import { rcopy } from './review-copy';
import { fetchReview, safeLink, type Review as R, type View } from './review';
import './review.css';

// Kept while the page is open, so going back and forth does not ask again. Never written to the device.
let kept: { uid: string; data: R } | null = null;

const day = (d: string) => {
  const t = new Date(`${d}T00:00:00Z`);
  return Number.isNaN(t.getTime()) ? d : new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(t);
};
const stamp = (d: string) => {
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? d : new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', dateStyle: 'full', timeStyle: 'short' }).format(t);
};

export function Review({ uid }: { uid: string }) {
  const [data, setData] = useState<R | null>(kept?.uid === uid ? kept.data : null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const load = async () => {
    if (busy) return;
    setBusy(true); setProblem('');
    try {
      const d = await fetchReview(await driveToken());
      if (!d) setProblem(rcopy.missing);
      else { kept = { uid, data: d }; setData(d); }
    } catch (e) {
      const code = (e as { code?: string }).code ?? (e as Error).message;
      setProblem(`${rcopy.failed} (${code})`);
    }
    setBusy(false);
  };

  return (
    <>
      {!data && <p>{rcopy.intro}</p>}
      {problem && <div className="kit-message kit-message-error" role="alert"><p><strong>Problem: </strong>{problem}</p></div>}
      <p role="status">{busy ? rcopy.loading : ''}</p>
      <button type="button" className={`kit-btn${data ? '' : ' kit-primary'}`} onClick={() => void load()}>{data ? rcopy.again : rcopy.load}</button>
      {data && <Body data={data} />}
    </>
  );
}

function List<T extends { id: string }>({ rows, children }: { rows: T[]; children: (x: T) => ReactNode }) {
  return <ul className="rv-list">{rows.map((x) => <li key={x.id}>{children(x)}</li>)}</ul>;
}
function Card({ title, note, show, children }: { title: string; note?: string; show: boolean; children: ReactNode }) {
  if (!show) return null;
  return <section className="kit-card"><h2>{title}</h2>{note && <p>{note}</p>}{children}</section>;
}
const Text = ({ text, link }: { text: string; link?: string }) =>
  safeLink(link) ? <ExtLink href={safeLink(link)!}>{text}</ExtLink> : <strong>{text}</strong>;

export function Body({ data }: { data: R }) {
  const [view, setView] = useState<View>('week');
  const b = data.brief, w = data.wellbeing, range = b.ranges[view];
  const items = (type: string, all = false) => (b.items ?? []).filter((x) => x.type === type && (all || x.date >= range.from_)).sort((a, c) => c.date.localeCompare(a.date));
  const todo = (b.priorities ?? []).filter((p) => !p.due || p.due <= range.to).sort((a, c) => a.rank - c.rank);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
  const up = (b.upcoming ?? []).filter((x) => x.date >= today && x.date <= range.to).sort((a, c) => `${a.date}${a.time ?? ''}`.localeCompare(`${c.date}${c.time ?? ''}`));
  const bars = <T extends { id: string; name: string }>(rows: T[], n: (x: T) => number, unit = '') => {
    const max = Math.max(1, ...rows.map(n));
    return <List rows={[...rows].sort((a, c) => n(c) - n(a))}>{(x) => <><span>{x.name}: {n(x)}{unit}</span><span className="rv-track" aria-hidden="true"><i style={{ width: `${(100 * n(x)) / max}%` }} /></span></>}</List>;
  };
  const simple = (title: string, type: string, all = false) => {
    const rows = items(type, all);
    return <Card title={title} show={rows.length > 0}><List rows={rows}>{(x) => <><Text text={x.text} link={x.link} />{x.detail && <span>{x.detail}</span>}<span>{day(x.date)}</span></>}</List></Card>;
  };
  return (
    <div className="rv">
      <p>{rcopy.updated} {stamp(b.refreshedAt)}</p>
      <div className="kit-row" role="group" aria-label="Period">
        {(['week', 'month'] as const).map((v) => <button key={v} type="button" className={`kit-btn${view === v ? ' kit-primary' : ''}`} aria-pressed={view === v} onClick={() => setView(v)}>{v === 'week' ? 'Week' : 'Month'}</button>)}
      </div>
      <p>{b.summary[view]}</p>
      <ul className="rv-kpis">{(b.kpis ?? []).filter((k) => k.view === view).map((k) => <li key={k.id} className="kit-card"><span>{k.label}</span><strong>{k.value.toLocaleString('en-GB')}</strong><span>{k.note}</span></li>)}</ul>
      <Card title="Do first" show={todo.length > 0}><List rows={todo}>{(p) => <><Text text={p.text} link={p.link} /><span>{p.why}</span>{p.due && <span>By {day(p.due)}</span>}</>}</List></Card>
      <Card title="Coming up" show={up.length > 0}><List rows={up}>{(x) => <><strong>{day(x.date)} {x.time}</strong><span>{x.text}</span><span>{x.kind}{x.note && `. ${x.note}`}</span></>}</List></Card>
      {simple('Wins', 'win')}
      {simple('Losses', 'loss')}
      <Card title="Where to put your time, and how to improve" show={!!b.feedback?.length}><List rows={b.feedback ?? []}>{(f) => <><strong>{f.title}</strong><span>{f.text}</span></>}</List></Card>
      {w && <Card title="Wellbeing" note={`Last written ${day(w.updatedOn)}. ${rcopy.notMedical}`} show>
        {w.areas.map((a) => <div key={a.id}>
          <h3>{a.name}</h3><p>{a.summary}</p>
          {!!a.progress?.length && <><h4>Progress</h4><List rows={a.progress}>{(p) => <><strong>{day(p.date)}</strong><span>{p.text}</span></>}</List></>}
          {!!a.advice?.length && <><h4>Advice</h4><List rows={a.advice}>{(p) => <span>{p.text}</span>}</List></>}
        </div>)}
      </Card>}
      <Card title="What you used Claude for" show={!!b.themes?.length}>{bars(b.themes ?? [], (x) => x[view])}</Card>
      <Card title="Job applications by week" show={!!b.weeks?.length}><List rows={b.weeks ?? []}>{(x) => <span>{x.name}: {x.n}</span>}</List></Card>
      {simple('What you’ve done', 'done')}
      {simple('What’s changed', 'changed')}
      {simple('Waiting on other people', 'waiting', true)}
      {simple('Loose ends in Claude', 'loose', true)}
      <Card title="Longer view of your Claude use" note="Approximate, from chat titles and summaries" show={!!b.long?.length}>
        <h3>3 months</h3>{bars(b.long ?? [], (x) => x.m3, '%')}
        <h3>6 months</h3>{bars(b.long ?? [], (x) => x.m6, '%')}
        <List rows={b.longnotes ?? []}>{(x) => <><strong>{x.title}</strong><span>{x.text}</span></>}</List>
      </Card>
      <Card title="Your Projects" show={!!b.projects?.length}><List rows={b.projects ?? []}>{(x) => <><strong>{x.name}</strong><span>{x.text}</span></>}</List></Card>
      <Card title="Money" show={!!b.money?.length}><List rows={b.money ?? []}>{(x) => <><strong>{x.label}: {x.value}</strong><span>{x.asof}. {x.note}</span></>}</List></Card>
      <Card title="Past reviews" show={!!b.history?.length}><List rows={b.history ?? []}>{(x) => <><strong>{day(x.date)}</strong><span>{x.text}</span></>}</List></Card>
    </div>
  );
}
