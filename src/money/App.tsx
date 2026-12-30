import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Msg, SaveNote, useSave } from './save';
import { copy } from './copy';
import { Markets } from './Markets';
import { ReturnsTable } from './ReturnsTable';
import { mcopy } from './market-copy';
import { Insights } from './Insights';
import { icopy } from './insights-copy';
import { Plan } from './Plan';
import { pcopy } from './plan-copy';
import { fundLabel, fundName } from './funds';
import { Review } from './Review';
import { rcopy } from './review-copy';
import { Chart } from './Chart';
import { CompareRows, GAIN, Gains, LOSS, OTHER, SegBar, Source, Swatch, Takeaway, colourParts } from './Viz';
import { fmt0 } from './vizTokens';
import { guess, parseMoney, readRows, type Guess } from './csv';
import { ErrorSummary, Field, describedBy, type Errs } from './form';
import { Spending } from './Spending';
import {
  KINDS, allHoldings, sumLines, byKind, change30, setHolding, fmt, fmtDate, isData, kindLabel, latest, mergeBackup, mergePoints, newId, series,
  lastChanged, today, total, touch, fmtDay, paidIn, spendAverage, type Account, type Change, type Data, type Holding, type Holdings, type Kind, type Line, type Monthly, type Spend, profits
} from './money';

type Route = { view: 'home' } | { view: 'add' } | { view: 'account' | 'import'; id: string } | { view: 'backup' } | { view: 'markets' } | { view: 'insights' } | { view: 'review' } | { view: 'plan' } | { view: 'profit' } | { view: 'spending' };
const parse = (h: string): Route => {
  const m = h.replace(/^#/, '').match(/^(account|import)-(.+)$/);
  if (m) return { view: m[1] as 'account' | 'import', id: m[2] };
  if (h === '#add') return { view: 'add' };
  if (h === '#backup') return { view: 'backup' };
  if (h === '#markets') return { view: 'markets' };
  if (h === '#insights') return { view: 'insights' };
  if (h === '#plan') return { view: 'plan' };
  if (h === '#profit') return { view: 'profit' };
  if (h === '#spending') return { view: 'spending' };
  if (h === '#review') return { view: 'review' };
  return { view: 'home' };
};
const go = (h: string) => { location.hash = h; };
const updatedText = (d?: string) => (d ? `${copy.lastUpdated} ${fmtDate(d)}` : copy.notRecorded);

export function App({ data, onSave, who, uid, onSignOut }: { uid: string; data: Data; onSave: (d: Data) => Promise<boolean>; who: string; onSignOut: () => void }) {
  const [route, setRoute] = useState<Route>(() => parse(location.hash));
  const pending = useRef(0);
  const del = useSave();
  const h1 = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const on = () => { const r = parse(location.hash); setRoute(r); if (r.view !== 'home') del.setNote(null); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    h1.current?.focus();
    scrollTo(0, 0);
  }, [route]);

  // Closing the page would lose a save that is still waiting for a connection, so the browser asks first.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (pending.current) e.preventDefault(); };
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, []);
  const update = async (d: Data) => { pending.current++; try { return await onSave(d); } finally { pending.current--; } };
  // Changes are worked out from the newest figures, so an Undo pressed later never brings back other old figures.
  const now = useRef(data);
  now.current = data;
  const change = (f: (d: Data) => Data) => update(f(now.current));
  const setAccount = (id: string): Change<Account> => (f) => change((d) => ({ ...d, accounts: d.accounts.map((x) => (x.id === id ? touch(f(x)) : x)) }));
  const acc = 'id' in route ? data.accounts.find((a) => a.id === route.id) : undefined;

  let title = copy.overviewTitle, body: ReactNode;
  if (route.view === 'add') { title = 'Add an account'; body = <AddAccount onAdd={(a) => update({ ...data, accounts: [...data.accounts, a] })} />; }
  else if (route.view === 'markets') { title = mcopy.title; body = <Markets accounts={data.accounts} />; }
  else if (route.view === 'insights') { title = icopy.title; body = <Insights data={data} onPrefs={(p) => update({ ...data, prefs: p })} />; }
  else if (route.view === 'plan') { title = pcopy.title; body = <Plan data={data} onPlan={(f) => change((d) => ({ ...d, plan: f(d.plan ?? {}) }))} />; }
  else if (route.view === 'profit') { title = copy.profitLink; body = <><ProfitPanel accounts={data.accounts} /><ReturnsTable accounts={data.accounts} /><Funds accounts={data.accounts} /></>; }
  else if (route.view === 'spending') { title = copy.spendLink; body = <Spending sp={data.spending ?? []} onChange={(f) => change((d) => ({ ...d, spending: f(d.spending ?? []) }))} />; }
  else if (route.view === 'review') { title = rcopy.title; body = <Review uid={uid} />; }
  else if (route.view === 'backup') { title = copy.backupTitle; body = <Backup data={data} onRestore={(d) => update(mergeBackup(data, d))} />; }
  else if (acc && route.view === 'account') { title = acc.name; body = <AccountView a={acc} key={acc.id} onChange={setAccount(acc.id)} onDelete={() => void del.run(() => update({ ...data, accounts: data.accounts.filter((x) => x.id !== acc.id) }), `${acc.name} deleted`).then((ok) => { if (ok) go(''); })} />; }
  else if (acc && route.view === 'import') { title = copy.importTitle; body = <Import a={acc} onImport={(pts) => setAccount(acc.id)((x) => ({ ...x, points: mergePoints(x.points, pts) }))} />; }
  else body = <Overview accounts={data.accounts} monthly={data.monthly} spending={data.spending ?? []} onMonthly={(f) => change((d) => ({ ...d, monthly: { ...f(d.monthly ?? { income: [], bills: [] }), updatedAt: today() } }))} />;

  useEffect(() => { document.title = route.view === 'home' ? copy.appName : `${title}: ${copy.appName}`; }, [title, route.view]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); h1.current?.focus(); }}>Skip to main content</a>
      <header className="top">
        <a href="#" className="brand">{copy.appName}</a>
        <span className="who">Signed in as {who} <button type="button" className="kit-link-btn signout" onClick={onSignOut}>Sign out</button></span>
      </header>
      <main id="main">
        {route.view !== 'home' && <p><a href={acc && route.view === 'import' ? `#account-${acc.id}` : '#'} className="back tap">Back</a></p>}
        <h1 ref={h1} tabIndex={-1}>{title}</h1>
        <SaveNote note={del.note} />
        {body}
      </main>
      <footer className="kit-footer">
        <p>{copy.privacy}</p>
        <p><a href="#backup">{copy.backupTitle}</a></p>
        <p><a href="/privacy">Privacy</a></p>
      </footer>
    </>
  );
}

function Overview({ accounts, monthly, spending, onMonthly }: { accounts: Account[]; monthly?: Monthly; spending: Spend[]; onMonthly: Change<Monthly> }) {
  if (!accounts.length) {
    return (
      <section className="kit-card empty">
        <h2>{copy.emptyTitle}</h2>
        <p>{copy.emptyBody}</p>
        <a className="kit-btn kit-primary" href="#backup">{copy.emptyAction}</a>
        <p><a className="tap" href="#add">{copy.emptyAlt}</a></p>
      </section>
    );
  }
  const s = series(accounts), net = total(accounts), ch = change30(accounts), split = byKind(accounts);
  const added = accounts.filter((a) => a.points.length > 0 && a.points[0].d > s[0].d).map((a) => a.name);
  const made = profits(accounts), gain = made.reduce((x, r) => x + r.profit, 0);
  const more = [
    ...(made.length || allHoldings(accounts).length ? [{ href: '#profit', link: copy.profitLink, hint: made.length ? copy.profitHeadline(fmt0(Math.abs(gain)), gain >= 0) : copy.fundsHint }] : []),
    ...(accounts.some((a) => a.kind === 'invest') ? [{ href: '#markets', link: mcopy.link, hint: mcopy.linkHint }] : []),
    { href: '#spending', link: copy.spendLink, hint: copy.spendLinkHint },
    { href: '#plan', link: pcopy.link, hint: pcopy.linkHint },
    { href: '#insights', link: icopy.link, hint: icopy.linkHint },
    { href: '#review', link: rcopy.link, hint: rcopy.linkHint },
  ];
  const pos = split.reduce((x, k) => x + Math.max(0, k.p), 0) || 1;
  return (
    <>
      <section className="hero" aria-labelledby="nw">
        <h2 id="nw" className="label">{copy.netWorth}</h2>
        <p className="big">{fmt(net)}</p>
        <p>{ch === null ? copy.noChange : `${copy.change30}: ${ch.p === 0 ? 'no change' : `${ch.p > 0 ? 'up' : 'down'} ${fmt(Math.abs(ch.p))}`}`}{ch && ch.leftOut.length > 0 && `. ${copy.changeLeftOut(ch.leftOut)}`}</p>
        <Chart points={s} label={copy.chartTitle} />
        {s.length > 1 && added.length > 0 && <p>{copy.chartAdded(added)}</p>}
        {s.length > 1 && (
          <details className="kit-expandable">
            <summary>{copy.chartTable}</summary>
            <div className="scroll" tabIndex={0} role="region" aria-label="Net worth by date">
              <table>
                <thead><tr><th scope="col" className="num">Date</th><th scope="col" className="num">Net worth</th></tr></thead>
                <tbody>{[...s].reverse().map((x) => <tr key={x.d}><td className="num">{fmtDate(x.d)}</td><td className="num">{fmt(x.p)}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        )}
      </section>

      <section aria-labelledby="accs">
        <h2 id="accs">{copy.accountsTitle}</h2>
        <ul className="accounts">
          {[...accounts].sort((a, b) => (latest(b)?.p ?? 0) - (latest(a)?.p ?? 0)).map((a) => (
            <li key={a.id}>
              <a href={`#account-${a.id}`} className="acc-name">{a.name}</a>
              <span className="acc-val">{fmt(latest(a)?.p ?? 0)}</span>
              <span className="updated">{kindLabel(a.kind)}. {updatedText(lastChanged(a))}</span>
            </li>
          ))}
        </ul>
        <a className="kit-btn kit-primary" href="#add">Add account</a>
        <details className="kit-expandable">
          <summary>{copy.splitTitle}</summary>
          <div className="panel">
            {(() => {
              const top = [...accounts].sort((a, b) => (latest(b)?.p ?? 0) - (latest(a)?.p ?? 0))[0];
              const tot = accounts.reduce((x, a) => x + Math.max(0, latest(a)?.p ?? 0), 0) || 1;
              return <Takeaway title={`${top.name} holds ${Math.round(((latest(top)?.p ?? 0) / tot) * 100)}% of everything you have`} sub="Share of your net worth by account, £" />;
            })()}
            <SegBar label="Net worth by account" parts={colourParts(accounts.map((a) => a.id), accounts.map((a) => ({ key: a.id, label: a.name, value: Math.max(0, latest(a)?.p ?? 0) })).sort((a, b) => b.value - a.value))} />
            <p className="kinds">{split.map((k) => `${k.label} ${fmt(k.p)} (${Math.round((k.p / pos) * 100)}%)`).join(', ')}</p>
          </div>
        </details>
      </section>

      <MonthlyPanel m={monthly ?? { income: [], bills: [] }} card={spendAverage(spending)} onChange={onMonthly} />

      <section aria-labelledby="more">
        <h2 id="more">{copy.moreTitle}</h2>
        <ul className="more">
          {more.map((x) => <li key={x.href}><a href={x.href} className="acc-name">{x.link}</a><span>{x.hint}</span></li>)}
        </ul>
      </section>
    </>
  );
}

function AddAccount({ onAdd }: { onAdd: (a: Account) => Promise<boolean> }) {
  const { note, run } = useSave();
  const [errs, setErrs] = useState<Errs>({});
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') ?? '').trim(), kind = f.get('kind') as Kind | null;
    const p = parseMoney(String(f.get('balance') ?? '')), d = String(f.get('date') || today());
    const er: Errs = {};
    if (!name) er.name = 'Enter a name for the account';
    if (!kind) er['kind-invest'] = 'Choose the type of account';
    if (p === null) er.balance = 'Enter the balance in pounds, like 1250.50';
    setErrs(er);
    if (Object.keys(er).length) return;
    const a: Account = { id: newId(), name, kind: kind!, provider: String(f.get('provider') ?? '').trim(), points: [{ d, p: p! }], updatedAt: today() };
    void run(() => onAdd(a), `${name} added`).then((ok) => { if (ok) go(''); });
  };
  return (
    <form onSubmit={submit} noValidate>
      <ErrorSummary errs={errs} />
      <p className="lead">{copy.addHint}</p>
      <Field id="name" label="Account name" hint="For example Stocks and shares ISA" error={errs.name}>
        <input id="name" name="name" autoComplete="off" aria-describedby={describedBy('name', true, errs.name)} aria-invalid={!!errs.name} />
      </Field>
      <fieldset className="kit-field" aria-describedby={errs['kind-invest'] ? 'kind-err' : undefined}>
        <legend>Type of account</legend>
        {errs['kind-invest'] && <p className="kit-error" id="kind-err"><span className="kit-sr-only">Error: </span>{errs['kind-invest']}</p>}
        {KINDS.map((k) => (
          <label key={k.id} className="kit-radio"><input type="radio" name="kind" value={k.id} id={`kind-${k.id}`} /> {k.label}</label>
        ))}
      </fieldset>
      <Field id="provider" label="Provider (optional)" hint={copy.providerHint}>
        <input id="provider" name="provider" list="providers" autoComplete="off" aria-describedby="provider-hint" />
        <datalist id="providers"><option value="InvestEngine" /><option value="Trading 212" /></datalist>
      </Field>
      <Field id="balance" label="Balance today, in pounds" hint={copy.balanceHint} error={errs.balance}>
        <input id="balance" name="balance" inputMode="decimal" className="short" aria-describedby={describedBy('balance', true, errs.balance)} aria-invalid={!!errs.balance} />
      </Field>
      <input type="hidden" name="date" value={today()} />
      <div className="kit-row">
        <button className="kit-btn kit-primary" type="submit">Add account</button>
        <a className="kit-link-btn cancel" href="#">Cancel</a>
      </div>
      <div className="gap"><SaveNote note={note} /></div>
    </form>
  );
}

function AccountView({ a, onChange, onDelete }: { a: Account; onChange: Change<Account>; onDelete: () => void }) {
  const [err, setErr] = useState('');
  const [dateErr, setDateErr] = useState('');
  const { note, setNote, run } = useSave();
  const past = useSave();
  const [confirm, setConfirm] = useState('');
  const [delErr, setDelErr] = useState('');
  const cur = latest(a);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = parseMoney(String(f.get('value') ?? '')), d = String(f.get('when') || today());
    const late = d > today() ? copy.futureDate : '';
    setDateErr(late);
    setErr(p === null ? 'Enter the balance in pounds, like 1250.50' : '');
    if (p === null || late) { setNote(null); document.getElementById(p === null ? 'value' : 'when')?.focus(); return; }
    const form = e.currentTarget;
    void run(() => onChange((x) => ({ ...x, points: mergePoints(x.points, [{ d, p }]) })), `Balance of ${fmt(p)} saved for ${fmtDate(d)}`).then((ok) => { if (ok) form.reset(); });
  };
  return (
    <>
      <p className="lead">{kindLabel(a.kind)}{a.provider && `, ${a.provider}`}</p>
      <p className="big">{fmt(cur?.p ?? 0)}</p>
      <p className="updated">{cur && <>{copy.balanceFrom} {fmtDate(cur.d)}. </>}{updatedText(lastChanged(a))}</p>
      <form onSubmit={submit} noValidate className="kit-card">
        <h2>Update balance</h2>
        <Field id="value" label="New balance, in pounds" hint={copy.balanceHint} error={err}>
          <input id="value" name="value" inputMode="decimal" className="short" aria-describedby={describedBy('value', true, err)} aria-invalid={!!err} />
        </Field>
        <Field id="when" label="Date of this balance" hint="Leave as today unless it is an older figure" error={dateErr}>
          <input id="when" name="when" type="date" defaultValue={today()} max={today()} className="short" aria-describedby={describedBy('when', true, dateErr)} aria-invalid={!!dateErr} />
        </Field>
        <button className="kit-btn kit-primary" type="submit">Save balance</button>
        <div className="gap"><SaveNote note={note} /></div>
        <p className="gap"><a className="tap" href={`#import-${a.id}`}>Import balances from a file</a></p>
      </form>

      {(a.kind === 'invest' || a.holdings) && <HoldingsPanel a={a} onChange={onChange} />}

      {a.points.length > 1 && <Chart points={a.points} label={`${a.name} over time`} />}
      <details className="kit-expandable">
        <summary>All balances ({a.points.length})</summary>
        <p>{copy.balancesHint}</p>
        <SaveNote note={past.note} />
        <div className="scroll" tabIndex={0} role="region" aria-label="Balances by date">
          <table>
            <thead><tr><th scope="col" className="num">Date</th><th scope="col" className="num">Balance</th>{a.points.length > 1 && <th scope="col"><span className="kit-sr-only">Action</span></th>}</tr></thead>
            <tbody>{[...a.points].reverse().map((x) => (
              <tr key={x.d}><td className="num">{fmtDate(x.d)}</td><td className="num">{fmt(x.p)}</td>
                {a.points.length > 1 && <td><button type="button" className="kit-link-btn" onClick={() => void past.run(
                  () => onChange((y) => ({ ...y, points: y.points.filter((z) => z.d !== x.d) })), `Balance for ${fmtDate(x.d)} removed`,
                  () => onChange((y) => ({ ...y, points: mergePoints([x], y.points) })))}>Remove<span className="kit-sr-only"> balance for {fmtDate(x.d)}</span></button></td>}
              </tr>
            ))}</tbody>
          </table>
        </div>
      </details>

      <EditDetails a={a} onChange={onChange} />

      <details className="kit-expandable">
        <summary>Delete this account</summary>
        <div className="kit-warning">
          <p>{copy.deleteWarn}</p>
          <div className="kit-field">
            <label htmlFor="confirm">Type delete to confirm</label>
            {delErr && <p className="kit-error" id="confirm-err"><span className="kit-sr-only">Error: </span>{delErr}</p>}
            <input id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" className="short" aria-describedby={delErr ? 'confirm-err' : undefined} aria-invalid={!!delErr} />
          </div>
          <button type="button" className="kit-btn kit-danger" onClick={() => (confirm.trim().toLowerCase() === 'delete' ? onDelete() : setDelErr('Type the word delete to confirm'))}>Delete account</button>
        </div>
      </details>
    </>
  );
}

/** Name, type, provider and, for investments, the amount paid in. */
function EditDetails({ a, onChange }: { a: Account; onChange: Change<Account> }) {
  const [errs, setErrs] = useState<Errs>({});
  const { note, setNote, run } = useSave();
  const paid = paidIn(a);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('ename') ?? '').trim(), kind = f.get('ekind') as Kind, provider = String(f.get('eprovider') ?? '').trim();
    const ps = String(f.get('epaid') ?? '').trim(), pi = ps ? parseMoney(ps) : undefined;
    const er: Errs = {};
    if (!name) er.ename = 'Enter a name for the account';
    if (pi === null || (pi !== undefined && pi < 0)) er.epaid = 'Enter the amount in pounds, like 5000, or leave it empty';
    setErrs(er);
    if (Object.keys(er).length) { setNote(null); return; }
    void run(() => onChange((x) => {
      const y: Account = { ...x, name, kind, provider, detailsAt: today() };
      if (a.kind !== 'invest') return y;
      delete y.paidIn;
      if (pi !== undefined && pi !== null) y.paidIn = pi;
      else if (y.holdings) { y.holdings = { ...y.holdings }; delete y.holdings.contributions; }
      return y;
    }), 'Account details saved');
  };
  return (
    <details className="kit-expandable">
      <summary>{copy.editTitle}</summary>
      <form onSubmit={submit} noValidate>
        <ErrorSummary errs={errs} />
        <Field id="ename" label="Account name" error={errs.ename}>
          <input id="ename" name="ename" defaultValue={a.name} autoComplete="off" aria-describedby={describedBy('ename', false, errs.ename)} aria-invalid={!!errs.ename} />
        </Field>
        <Field id="ekind" label="Type of account">
          <select id="ekind" name="ekind" defaultValue={a.kind}>{KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</select>
        </Field>
        <Field id="eprovider" label="Provider (optional)">
          <input id="eprovider" name="eprovider" defaultValue={a.provider} autoComplete="off" />
        </Field>
        {a.kind === 'invest' && (
          <Field id="epaid" label="Total you have paid in, in pounds (optional)" hint={copy.paidHint} error={errs.epaid}>
            <input id="epaid" name="epaid" inputMode="decimal" className="short" defaultValue={paid === undefined ? '' : (paid / 100).toFixed(2)} aria-describedby={describedBy('epaid', true, errs.epaid)} aria-invalid={!!errs.epaid} />
          </Field>
        )}
        <button className="kit-btn" type="submit">Save details</button>
        <div className="gap"><SaveNote note={note} /></div>
      </form>
    </details>
  );
}

function Import({ a, onImport }: { a: Account; onImport: (p: { d: string; p: number }[]) => Promise<boolean> }) {
  const { note, run } = useSave();
  const [g, setG] = useState<Guess | null>(null);
  const [cols, setCols] = useState<[number, number]>([-1, -1]);
  const [err, setErr] = useState('');
  const pick = async (file?: File) => {
    if (!file) return;
    const r = guess(await file.text());
    if (!r) { setG(null); setErr(copy.importNone); return; }
    setErr(''); setG(r); setCols([r.dateCol, r.valueCol]);
  };
  const { points: pts, skipped } = g && cols[0] >= 0 && cols[1] >= 0 ? readRows(g, cols[0], cols[1], today()) : { points: [], skipped: 0 };
  const chosen = cols[0] >= 0 && cols[1] >= 0;
  const sel = (i: 0 | 1, label: string) => g && (
    <Field id={`col${i}`} label={label}>
      <select id={`col${i}`} value={cols[i]} onChange={(e) => setCols((c) => (i ? [c[0], +e.target.value] : [+e.target.value, c[1]]))}>
        <option value={-1}>Choose a column</option>
        {g.header.map((h, j) => <option key={j} value={j}>{h || `Column ${j + 1}`}</option>)}
      </select>
    </Field>
  );
  return (
    <>
      <p className="lead">{copy.importBody}</p>
      <p>Adding to <strong>{a.name}</strong>. Balances on the same date are replaced.</p>
      <Field id="file" label="CSV file" error={err}>
        <input id="file" type="file" accept=".csv,text/csv" onChange={(e) => void pick(e.target.files?.[0])} onClick={(e) => { e.currentTarget.value = ''; }} aria-describedby={err ? 'file-err' : undefined} />
      </Field>
      {g && !chosen && <p><strong>{copy.importPick}</strong></p>}
      {sel(0, 'Column with the date')}
      {sel(1, 'Column with the balance')}
      {g && cols[1] >= 0 && looksLikeAmounts(g.header[cols[1]]) && <p className="kit-warning">{copy.importAmounts}</p>}
      {g && chosen && (pts.length
        ? <>
            <p>Found {pts.length} {pts.length === 1 ? 'balance' : 'balances'}, from {fmtDate(pts[0].d)} to {fmtDate(pts[pts.length - 1].d)}.{skipped > 0 && ` ${copy.importSkipped(skipped)}`} {copy.importCheck}</p>
            <table className="gap">
              <thead><tr><th scope="col" className="num">Date</th><th scope="col" className="num">Balance</th></tr></thead>
              <tbody>{[...pts].reverse().slice(0, 5).map((x) => <tr key={x.d}><td className="num">{fmtDate(x.d)}</td><td className="num">{fmt(x.p)}</td></tr>)}</tbody>
            </table>
            <button className="kit-btn kit-primary gap" type="button" onClick={() => void run(() => onImport(pts), 'Balances saved').then((ok) => { if (ok) go(`account-${a.id}`); })}>Import {pts.length} {pts.length === 1 ? 'balance' : 'balances'}</button>
            <div className="gap"><SaveNote note={note} /></div>
          </>
        : <Msg kind="error">{copy.importNone}</Msg>)}
    </>
  );
}

function Backup({ data, onRestore }: { data: Data; onRestore: (d: Data) => Promise<boolean> }) {
  const { note: msg, setNote: setMsg, run } = useSave();
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url; link.download = `finance-backup-${today()}.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const restore = async (file?: File) => {
    if (!file) return;
    let d: unknown;
    try { d = JSON.parse(await file.text()); } catch { d = null; }
    if (!isData(d)) { setMsg({ kind: 'error', text: copy.restoreBad }); return; }
    const good = d;
    await run(() => onRestore(good), copy.restoreDone);
  };
  return (
    <>
      <p className="lead">{data.accounts.length ? copy.backupBody : copy.loadBody}</p>
      {msg && <Msg kind={msg.kind}>{msg.text}</Msg>}
      {msg?.kind === 'success' && <p><a className="kit-btn kit-primary" href="#">{copy.seeFigures}</a></p>}
      {data.accounts.length > 0 && msg?.kind !== 'success' && <button className="kit-btn kit-primary" type="button" onClick={download}>Download backup</button>}
      <h2>{data.accounts.length ? 'Restore' : copy.loadTitle}</h2>
      <p>{data.accounts.length ? copy.restoreHint : copy.loadHint}</p>
      <Field id="restore" label="Backup file">
        <input id="restore" type="file" accept=".json,application/json" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} />
      </Field>
    </>
  );
}

/** True when a column heading sounds like payments going in and out, not the balance afterwards. */
const looksLikeAmounts = (h = '') => /amount|paid|debit|credit|money (in|out)/i.test(h) && !/balance/i.test(h);

const gainText = (g?: number) => (g === undefined ? '' : `${g >= 0 ? 'up' : 'down'} ${fmt(Math.abs(g))}`);

const pctText = (n: number, d: number) => `${n >= 0 ? 'up' : 'down'} ${(Math.abs(n) / (d || 1) * 100).toFixed(1)}%`;

/** Total profit per investment account and combined: value now against net money paid in. Includes funds already sold. */
function ProfitPanel({ accounts }: { accounts: Account[] }) {
  const rows = profits(accounts);
  if (!rows.length) return null;
  const paid = rows.reduce((s, r) => s + r.paid, 0), value = rows.reduce((s, r) => s + r.value, 0), profit = value - paid;
  const scale = Math.max(...rows.map((r) => Math.max(r.paid, r.value)), 1);
  const anyLoss = rows.some((r) => r.profit < 0);
  return (
    <section aria-labelledby="profit">
      <h2 id="profit">{copy.profitTitle}</h2>
      <div className="panel">
        <Takeaway title={profit >= 0 ? `Your investments have made ${fmt0(profit)}, ${pctText(profit, paid)} on what you paid in` : `Your investments are down ${fmt0(-profit)} on what you paid in`}
          sub="What each account is worth now against the money you paid in, £" />
        <p className="profit-big">{fmt(Math.abs(profit))} <span className="profit-label">{profit >= 0 ? copy.profitTotal.toLowerCase() : copy.lossTotal.toLowerCase()}</span></p>
        <p>{fmt(paid)} paid in, worth {fmt(value)} now. {copy.profitHint}</p>
        <ul className="legend legend-inline">
          <li><Swatch color={OTHER} /><span className="legend-name">{anyLoss ? 'Paid in, or worth now if lower' : 'Paid in'}</span></li>
          <li><Swatch color={GAIN} /><span className="legend-name">Profit</span></li>
          {anyLoss && <li><Swatch color={LOSS} /><span className="legend-name">Loss</span></li>}
        </ul>
        <ul className="profit-rows">
          {rows.map((r) => (
            <li key={r.id}>
              <span className="pr-name">{r.name}</span>
              <span className="pr-val">{r.profit >= 0 ? 'Profit' : 'Loss'} {fmt(Math.abs(r.profit))} <span className="pr-pct">({pctText(r.profit, r.paid)})</span></span>
              <div className="pr-bar">
                <SegBar label={`${r.name}: paid in ${fmt(r.paid)}, worth ${fmt(r.value)}`} legend={false} scale={scale}
                  parts={r.profit >= 0
                    ? [{ key: 'paid', label: 'Paid in', value: r.paid, color: OTHER }, { key: 'profit', label: 'Profit', value: r.profit, color: GAIN }]
                    : [{ key: 'paid', label: 'Worth now', value: r.value, color: OTHER }, { key: 'loss', label: 'Loss', value: -r.profit, color: LOSS }]} />
              </div>
              <span className="pr-sub">Paid in {fmt(r.paid)}, worth {fmt(r.value)}</span>
            </li>
          ))}
        </ul>
        <Source>{copy.profitSource}</Source>
      </div>
    </section>
  );
}

function Funds({ accounts }: { accounts: Account[] }) {
  const all = allHoldings(accounts);
  if (!all.length) return null;
  const parts = colourParts(all.map((i) => i.ticker).sort(), all.map((i) => ({ key: i.ticker, label: fundLabel(i.ticker, i.name), value: i.p })));
  return (
    <section aria-labelledby="funds">
      <h2 id="funds">{copy.fundsTitle}</h2>
      <div className="panel">
        {(() => { const tot = all.reduce((x, i) => x + i.p, 0) || 1; return (
          <Takeaway title={`${fundName(all[0].ticker, all[0].name)} is ${Math.round((all[0].p / tot) * 100)}% of your funds`}
            sub={`${copy.fundsBody} ${accounts.filter((a) => a.holdings?.items.length).map((a) => a.name).join(' and ')}. Value now, £`} />
        ); })()}
        <SegBar label="Funds across your accounts" parts={parts} />
        {all.some((i) => i.gain !== undefined) && (
          <>
            <h3 className="sub-h">{copy.gainsTitle}</h3>
            {(() => { const g = all.filter((i) => i.gain !== undefined).sort((a, b) => b.gain! - a.gain!)[0]; return g && g.gain! > 0
              ? <p className="cs-subtitle"><strong>{fundName(g.ticker, g.name)}</strong> has gained the most, up {fmt0(g.gain!)}.</p> : null; })()}
            <p className="kit-hint">{copy.gainsHint}</p>
            <Gains label={copy.gainsTitle} rows={all.filter((i) => i.gain !== undefined).map((i) => ({ key: i.ticker, label: fundLabel(i.ticker, i.name), sub: `In ${i.accounts.join(', ')}`, value: i.gain! }))} />
          </>
        )}
      </div>
    </section>
  );
}

function HoldingsPanel({ a, onChange }: { a: Account; onChange: Change<Account> }) {
  const h = a.holdings;
  const [errs, setErrs] = useState<Errs>({});
  const { note, setNote, run } = useSave();
  const save = (f: (h: Holdings | undefined) => Holdings) => onChange((x) => ({ ...x, holdings: f(x.holdings) }));
  const without = (h: Holdings | undefined, t: string): Holdings => ({ d: today(), cash: 0, ...h, items: (h?.items ?? []).filter((x) => x.ticker !== t) });
  const remove = (i: Holding) => void run(() => save((h) => without(h, i.ticker)), `${fundLabel(i.ticker, i.name)} removed`, () => save((h) => setHolding(h, i, h?.d ?? today())));
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ticker = String(f.get('ticker') ?? '').trim().toUpperCase(), name = String(f.get('fund') ?? '').trim();
    const p = parseMoney(String(f.get('fvalue') ?? '')), gs = String(f.get('fgain') ?? '').trim(), gain = gs ? parseMoney(gs) : undefined;
    const er: Errs = {};
    if (!ticker) er.ticker = 'Enter the fund code, like XMWX';
    if (p === null) er.fvalue = 'Enter the value in pounds, like 1250.50';
    if (gain === null) er.fgain = 'Enter the gain in pounds, like 120 or -45.50, or leave it empty';
    setErrs(er);
    if (Object.keys(er).length) { setNote(null); return; }
    const form = e.currentTarget;
    void run(() => save((h) => setHolding(h, { ticker, name: name || ticker, p: p!, ...(gain !== undefined ? { gain: gain! } : {}), updatedAt: today() }, today())), `${name || ticker} saved at ${fmt(p!)}`).then((ok) => { if (ok) form.reset(); });
  };
  const sum = (h?.items ?? []).reduce((x, i) => x + i.p, 0) + (h?.cash ?? 0);
  const order = (h?.items ?? []).map((i) => i.ticker).sort();
  const hparts = [...colourParts(order, (h?.items ?? []).map((i) => ({ key: i.ticker, label: fundLabel(i.ticker, i.name), value: i.p }))), ...(h?.cash ? [{ key: '_cash', label: 'Cash', value: h.cash, color: '#6b7280' }] : [])];
  const colour = (t: string) => hparts.find((x) => x.key === t)?.color ?? '#6b7280';
  return (
    <section aria-labelledby="hold" className="holdings">
      <h2 id="hold">{copy.holdingsTitle}</h2>
      {h && h.items.length > 0 ? (
        <>
          <p>As of {fmtDate(h.d)}. Funds and cash add up to {fmt(sum)}.</p>
          <p className="kit-hint">{copy.updatedHint}</p>
          <div className="panel"><SegBar label={`${a.name} holdings`} legend={false} parts={hparts} /></div>
          <div className="holdings-wrap">
            <table className="stack">
              <thead><tr><th scope="col">Fund</th><th scope="col" className="num">Value</th><th scope="col" className="num">Gain</th><th scope="col" className="num">Share</th><th scope="col">{copy.updatedCol}</th><th scope="col"><span className="kit-sr-only">Action</span></th></tr></thead>
              <tbody>
                {h.items.map((i) => (
                  <tr key={i.ticker}>
                    <td data-l="Fund" className="fund"><Swatch color={colour(i.ticker)} />{fundName(i.ticker, i.name) !== i.ticker && <>{fundName(i.ticker, i.name)} </>}<span className="ticker">({i.ticker})</span></td>
                    <td data-l="Value" className="num">{fmt(i.p)}</td>
                    <td data-l="Gain" className="num">{gainText(i.gain)}</td>
                    <td data-l="Share" className="num">{Math.round((i.p / (sum || 1)) * 100)}%</td>
                    <td data-l={copy.updatedCol} className="when"><span>{fmtDate(i.updatedAt ?? h.d)}{i.priceAt && <span className="close">{copy.marketClose} {fmtDay(i.priceAt)}</span>}</span></td>
                    <td data-l=""><button type="button" className="kit-link-btn" onClick={() => remove(i)}>Remove<span className="kit-sr-only"> {fundLabel(i.ticker, i.name)}</span></button></td>
                  </tr>
                ))}
                <tr><td data-l="Fund" className="fund">{h.cash > 0 && <Swatch color="#6b7280" />}Cash</td><td data-l="Value" className="num">{fmt(h.cash)}</td><td /><td data-l="Share" className="num">{Math.round((h.cash / (sum || 1)) * 100)}%</td><td /><td /></tr>
              </tbody>
            </table>
          </div>
          {paidIn(a) !== undefined && <p>Paid in: {fmt(paidIn(a)!)}</p>}
        </>
      ) : <p>{copy.holdingsEmpty}</p>}
      <SaveNote note={note} />
      <details className="kit-expandable">
        <summary>Add or update a fund</summary>
        <form onSubmit={submit} noValidate>
          <ErrorSummary errs={errs} />
          <p>{copy.fundReplace}</p>
          <Field id="ticker" label="Fund code" hint={copy.fundCodeHint} error={errs.ticker}>
            <input id="ticker" name="ticker" autoComplete="off" className="short" aria-describedby={describedBy('ticker', true, errs.ticker)} aria-invalid={!!errs.ticker} />
          </Field>
          <Field id="fund" label="Fund name (optional)">
            <input id="fund" name="fund" autoComplete="off" />
          </Field>
          <Field id="fvalue" label="Value, in pounds" error={errs.fvalue}>
            <input id="fvalue" name="fvalue" inputMode="decimal" className="short" aria-describedby={describedBy('fvalue', false, errs.fvalue)} aria-invalid={!!errs.fvalue} />
          </Field>
          <Field id="fgain" label="Gain, in pounds (optional)" hint="Use a minus sign for a loss" error={errs.fgain}>
            <input id="fgain" name="fgain" inputMode="decimal" className="short" aria-describedby={describedBy('fgain', true, errs.fgain)} aria-invalid={!!errs.fgain} />
          </Field>
          <button className="kit-btn" type="submit">Save fund</button>
        </form>
      </details>
    </section>
  );
}

function MonthlyPanel({ m, card, onChange }: { m: Monthly; card: number; onChange: Change<Monthly> }) {
  const [errs, setErrs] = useState<Errs>({});
  const { note, setNote, run } = useSave();
  const inc = sumLines(m.income), out = sumLines(m.bills), left = inc - out - card;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const type = f.get('ltype') as 'income' | 'bills' | null, name = String(f.get('lname') ?? '').trim(), p = parseMoney(String(f.get('lamount') ?? ''));
    const er: Errs = {};
    if (!type) er['ltype-income'] = 'Choose money in or a bill';
    if (!name) er.lname = 'Enter a name, like Rent or Bills';
    if (p === null || p < 0) er.lamount = 'Enter the amount each month in pounds, like 600';
    setErrs(er);
    if (Object.keys(er).length) { setNote(null); return; }
    const form = e.currentTarget;
    void run(() => onChange((m) => ({ ...m, [type!]: [...m[type!], { id: newId(), name, p: p! }] })), `${name} saved at ${fmt(p!)} a month`).then((ok) => { if (ok) form.reset(); });
  };
  const remove = (type: 'income' | 'bills', l: Line) => {
    const at = m[type].findIndex((x) => x.id === l.id);
    void run(() => onChange((m) => ({ ...m, [type]: m[type].filter((x) => x.id !== l.id) })), `${l.name} removed`,
      () => onChange((m) => ({ ...m, [type]: [...m[type].slice(0, at), l, ...m[type].slice(at)] })));
  };
  const list = (type: 'income' | 'bills', title: string) => m[type].length > 0 && (
    <div>
      <h3>{title}</h3>
      <ul className="lines">
        {m[type].map((l) => (
          <li key={l.id}><span>{l.name}</span><span className="num">{fmt(l.p)}</span>
            <button type="button" className="kit-link-btn" onClick={() => remove(type, l)}>Remove<span className="kit-sr-only"> {l.name}</span></button></li>
        ))}
      </ul>
    </div>
  );
  const has = m.income.length + m.bills.length > 0;
  return (
    <section aria-labelledby="month">
      <h2 id="month">{copy.monthlyTitle}</h2>
      {has ? (
        <ul className="month-figs">
          <li><span>Money in</span><strong>{fmt(inc)}</strong></li>
          <li><span>Bills</span><strong>{fmt(out)}</strong></li>
          {card > 0 && <li><span>{copy.spendAverage}</span><strong>{fmt(card)}</strong><span className="kit-hint">{copy.spendAverageHint}</span></li>}
          <li><span>Left over</span><strong>{left < 0 ? `minus ${fmt(-left)}` : fmt(left)}</strong></li>
        </ul>
      ) : <p>{copy.monthlyEmpty}</p>}
      {has && (
        <details className="kit-expandable"><summary>{copy.monthlyChart}</summary>
        <div className="panel">
          <Takeaway title={left >= 0 ? `You keep ${fmt0(left)} a month, ${Math.round((left / (inc || 1)) * 100)}p of every £1 that comes in` : `Bills and card spending are ${fmt0(-left)} a month more than comes in`}
            sub="Money in against bills and average card spending, £ a month" />
          <CompareRows rows={(() => {
            const ids = [...m.income, ...m.bills].map((l) => l.id);
            return [
              { label: 'Money in', parts: colourParts(ids, m.income.map((l) => ({ key: l.id, label: l.name, value: l.p }))) },
              { label: 'Bills', parts: colourParts(ids, m.bills.map((l) => ({ key: l.id, label: l.name, value: l.p }))) },
              ...(card > 0 ? [{ label: 'Card', parts: [{ key: '_card', label: copy.spendAverage, value: card, color: OTHER }] }] : []),
            ];
          })()} />
          <ul className="legend">
            {colourParts([...m.income, ...m.bills].map((l) => l.id), [...m.income, ...m.bills].map((l) => ({ key: l.id, label: l.name, value: l.p }))).map((p) => (
              <li key={p.key}><Swatch color={p.color} /><span className="legend-name">{p.label}</span><span className="legend-val">{fmt(p.value)}</span></li>
            ))}
            {card > 0 && <li><Swatch color={OTHER} /><span className="legend-name">{copy.spendAverage}</span><span className="legend-val">{fmt(card)}</span></li>}
          </ul>
        </div>
        </details>
      )}
      <SaveNote note={note} />
      <details className="kit-expandable">
        <summary>{has ? 'Change monthly figures' : 'Add monthly figures'}</summary>
        <div className="month-lists">{list('income', 'Money in')}{list('bills', 'Bills')}</div>
        <form onSubmit={submit} noValidate>
          <ErrorSummary errs={errs} />
          <fieldset className="kit-field" aria-describedby={errs['ltype-income'] ? 'ltype-err' : undefined}>
            <legend>Type</legend>
            {errs['ltype-income'] && <p className="kit-error" id="ltype-err"><span className="kit-sr-only">Error: </span>{errs['ltype-income']}</p>}
            <label className="kit-radio"><input type="radio" name="ltype" value="income" id="ltype-income" /> Money in</label>
            <label className="kit-radio"><input type="radio" name="ltype" value="bills" id="ltype-bills" /> Bill</label>
          </fieldset>
          <Field id="lname" label="Name" hint="For example Rent or Phone" error={errs.lname}>
            <input id="lname" name="lname" autoComplete="off" aria-describedby={describedBy('lname', true, errs.lname)} aria-invalid={!!errs.lname} />
          </Field>
          <Field id="lamount" label="Amount each month, in pounds" error={errs.lamount}>
            <input id="lamount" name="lamount" inputMode="decimal" className="short" aria-describedby={describedBy('lamount', false, errs.lamount)} aria-invalid={!!errs.lamount} />
          </Field>
          <button className="kit-btn" type="submit">Save figure</button>
        </form>
      </details>
    </section>
  );
}
