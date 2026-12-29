import { useState, type FormEvent, type ReactNode } from 'react';
import { pcopy as c, TIPS } from './plan-copy';
import { daysBetween, houseSums, moves, todo, upcoming } from './plan';
import { CompareRows, SERIES, Source, Takeaway } from './Viz';
import { parseMoney } from './csv';
import { fmt, fmtDate, latest, newId, today, type Account, type Change, type Data, type House, type Plan as PlanData, type PlanLine, type Task } from './money';
import { SaveNote, useSave } from './save';
import './plan.css';

/** Plans page (/money#plan): a home purchase, dates in the next three months, ideas for moving money, and general tips. */
export function Plan({ data, onPlan }: { data: Data; onPlan: Change<PlanData> }) {
  if (!data.accounts.length) return <p className="lead">{c.empty}</p>;
  const now = today();
  const plan = data.plan ?? {};
  const ideas = moves(data, now);
  return (
    <>
      <p className="lead">{c.lead}</p>
      <p className="in-advice">{c.notAdvice}</p>
      <Todo tasks={plan.tasks ?? []} now={now} onTasks={(f) => onPlan((p) => clean({ ...p, tasks: f(p.tasks ?? []) }))} />
      <HouseSection h={plan.house} accounts={data.accounts} now={now} onChange={(f) => onPlan((p) => clean({ ...p, house: f(p.house) }))} />
      <Dates data={data} now={now} />
      <section aria-labelledby="pl-moves">
        <h2 id="pl-moves">{c.movesTitle}</h2>
        <p>{c.movesBody}</p>
        {ideas.length ? <ul className="pl-moves">{ideas.map((m) => <li key={m} className="in-tip">{m}</li>)}</ul> : <p>{c.movesNone}</p>}
      </section>
      {plan.tips?.length ? (
        <section aria-labelledby="pl-mine">
          <h2 id="pl-mine">{c.myTipsTitle}</h2>
          <p>{c.myTipsBody}</p>
          <ol className="in-list pl-mine">
            {plan.tips.map((t) => <li key={t.id} className="kit-card in-card"><h3>{t.title}</h3><p>{t.body}</p></li>)}
          </ol>
        </section>
      ) : null}
      {!plan.tips?.length && <section aria-labelledby="pl-tips">
        <h2 id="pl-tips">{c.tipsTitle}</h2>
        <p className="kit-hint">{c.tipsChecked}</p>
        <ul className="in-list">
          {TIPS.map((t) => (
            <li key={t.title} className="kit-card in-card">
              <h3>{t.title}</h3>
              <p>{t.body}</p>
              <p><a href={t.url} target="_blank" rel="noopener noreferrer">{c.tipSource} <span className="kit-sr-only">about {t.title.toLowerCase()} </span>{c.newTab}</a></p>
            </li>
          ))}
        </ul>
      </section>}
    </>
  );
}

/** Drops empty parts, because Firestore will not save undefined values. */
const clean = (p: PlanData): PlanData => {
  const o: PlanData = {};
  if (p.house) o.house = JSON.parse(JSON.stringify(p.house)) as House;
  if (p.tasks?.length) o.tasks = p.tasks;
  if (p.tips?.length) o.tips = p.tips;
  if (p.dates?.length) o.dates = p.dates;
  return o;
};

function Fld({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="kit-field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="kit-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="kit-error" id={`${id}-err`}><span className="kit-sr-only">Error: </span>{error}</p>}
      {children}
    </div>
  );
}
const desc = (id: string, hint: boolean, err?: string) => [hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined;
const pounds = (s: FormDataEntryValue | null) => { const v = String(s ?? '').trim(); return v === '' ? undefined : parseMoney(v); };
const dateOk = (s: string) => s === '' || /^\d{4}-\d{2}-\d{2}$/.test(s);

function HouseSection({ h, accounts, now, onChange }: { h?: House; accounts: Account[]; now: string; onChange: Change<House | undefined> }) {
  const [editing, setEditing] = useState(false);
  const { note, run } = useSave();
  if (!h && !editing) {
    return (
      <section aria-labelledby="pl-house">
        <h2 id="pl-house">{c.houseTitle}</h2>
        <p>{c.houseEmpty}</p>
        <SaveNote note={note} />
        <button type="button" className="kit-btn kit-primary" onClick={() => setEditing(true)}>{c.houseStart}</button>
      </section>
    );
  }
  const house: House = h ?? { price: 0, costs: [], from: [] };
  const s = houseSums(house);
  const byId = new Map(accounts.map((a) => [a.id, a]));
  const days = house.buyBy ? daysBetween(now, house.buyBy) : undefined;
  return (
    <section aria-labelledby="pl-house">
      <h2 id="pl-house">{c.houseTitle}</h2>
      <SaveNote note={note} />
      {h && h.price > 0 && (
        <div className="panel">
          <Takeaway title={s.gap > 0 ? c.short(fmt(s.gap)) : c.covered(fmt(-s.gap))} sub={c.houseSub} />
          <CompareRows rows={[
            { label: c.needed, parts: [{ key: 'p', label: c.price, value: house.price, color: SERIES[1] }, { key: 'c', label: c.costs, value: s.costs, color: SERIES[3] }] },
            { label: c.from, parts: [{ key: 'f', label: c.from, value: s.from, color: SERIES[2] }] },
          ]} />
          {days !== undefined && <p>{c.buyBy(fmtDate(house.buyBy!), days)}</p>}
          <dl className="in-facts">
            <div><dt>{c.price}</dt><dd>{fmt(house.price)}</dd></div>
            {house.costs.map((l) => <div key={l.id}><dt>{l.name}</dt><dd>{fmt(l.p)}</dd></div>)}
            <div className="pl-total"><dt>{c.needed}</dt><dd>{fmt(s.needed)}</dd></div>
            {house.from.map((l) => {
              const a = l.acc ? byId.get(l.acc) : undefined, bal = a ? latest(a)?.p ?? 0 : undefined;
              return (
                <div key={l.id}><dt>{l.name}{l.loan && ` (${c.loanTag})`}{a && bal! < l.p && <span className="pl-warn">{` ${a.name} ${c.hasOnly(fmt(bal!))}`}</span>}</dt><dd>{fmt(l.p)}</dd></div>
              );
            })}
            <div className="pl-total"><dt>{c.from}</dt><dd>{fmt(s.from)}</dd></div>
            <div className="pl-total"><dt>{s.gap > 0 ? c.gap : c.spare}</dt><dd>{fmt(Math.abs(s.gap))}</dd></div>
          </dl>
          {house.sell && (
            <>
              <h3 className="pl-sale">{c.saleTitle}</h3>
              <p>{c.saleBody(fmt(house.sell.p), fmt(s.loans), fmt(s.back))}{house.sell.by && ` ${c.saleBy(fmtDate(house.sell.by))}`}</p>
            </>
          )}
          <Source>{c.houseSource}</Source>
        </div>
      )}
      <details className="pl-edit" open={editing || !h || h.price === 0}>
        <summary>{c.editTitle}</summary>
        <HouseForm h={house} onSave={(x) => onChange((cur) => ({ ...x, costs: cur?.costs ?? [], from: cur?.from ?? [] }))} />
        <Lines title={c.costsTitle} hint={c.costsHint} id="cost" lines={house.costs} accounts={[]} onChange={(f) => onChange((cur) => { const x = cur ?? house; return { ...x, costs: f(x.costs) }; })} />
        <Lines title={c.fromTitle} hint={c.fromHint} id="from" lines={house.from} accounts={accounts} onChange={(f) => onChange((cur) => { const x = cur ?? house; return { ...x, from: f(x.from) }; })} />
        {h && <button type="button" className="kit-link-btn" onClick={() => void run(() => onChange(() => undefined), c.planDeleted, () => onChange(() => h)).then((ok) => { if (ok) setEditing(false); })}>{c.deletePlan}</button>}
      </details>
    </section>
  );
}

function HouseForm({ h, onSave }: { h: House; onSave: (h: House) => Promise<boolean> }) {
  const [errs, setErrs] = useState<Record<string, string>>({});
  const { note, setNote, run } = useSave();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const price = pounds(f.get('price')), sale = pounds(f.get('sale'));
    const buyBy = String(f.get('buyBy') ?? ''), saleBy = String(f.get('saleBy') ?? '');
    const er: Record<string, string> = {};
    if (price == null || price <= 0) er.price = c.priceErr;
    if (!dateOk(buyBy)) er.buyBy = c.dateErr;
    if (sale === null || (sale !== undefined && sale < 0)) er.sale = c.priceErr;
    if (!dateOk(saleBy)) er.saleBy = c.dateErr;
    setErrs(er); setNote(null);
    if (Object.keys(er).length) return;
    const out: House = { price: price!, costs: h.costs, from: h.from };
    if (buyBy) out.buyBy = buyBy;
    if (sale) out.sell = saleBy ? { p: sale, by: saleBy } : { p: sale };
    void run(() => onSave(out), c.saved);
  };
  const fld = (id: string, label: string, type: 'text' | 'date', val: string, hint?: string) => (
    <Fld id={`pl-${id}`} label={label} hint={hint} error={errs[id]}>
      <input id={`pl-${id}`} name={id} type={type} inputMode={type === 'text' ? 'decimal' : undefined} defaultValue={val}
        aria-invalid={!!errs[id] || undefined} aria-describedby={desc(`pl-${id}`, !!hint, errs[id])} />
    </Fld>
  );
  return (
    <form onSubmit={submit} noValidate>
      {fld('price', c.priceLabel, 'text', h.price ? String(h.price / 100) : '')}
      {fld('buyBy', c.buyByLabel, 'date', h.buyBy ?? '', c.buyByHint)}
      {fld('sale', c.saleLabel, 'text', h.sell ? String(h.sell.p / 100) : '', c.saleHint)}
      {fld('saleBy', c.saleByLabel, 'date', h.sell?.by ?? '')}
      <button type="submit" className="kit-btn">{c.savePlan}</button>
      <SaveNote note={note} />
    </form>
  );
}

function Lines({ title, hint, id, lines, accounts, onChange }: { title: string; hint: string; id: string; lines: PlanLine[]; accounts: Account[]; onChange: Change<PlanLine[]> }) {
  const { note, setNote, run } = useSave();
  const [errs, setErrs] = useState<Record<string, string>>({});
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const name = String(f.get('name') ?? '').trim(), p = pounds(f.get('amount')), acc = String(f.get('acc') ?? '');
    const er: Record<string, string> = {};
    if (!name) er.name = c.lineNameErr;
    if (p == null || p <= 0) er.amount = c.lineAmountErr;
    setErrs(er); setNote(null);
    if (Object.keys(er).length) return;
    const line: PlanLine = { id: newId(), name, p: p! };
    if (acc) line.acc = acc;
    if (f.get('loan')) line.loan = true;
    void run(() => onChange((cur) => [...cur.filter((x) => x.id !== line.id), line]), c.lineAdded(name)).then((ok) => { if (ok) form.reset(); });
  };
  return (
    <fieldset className="pl-lines">
      <legend>{title}</legend>
      <p className="kit-hint">{hint}</p>
      <SaveNote note={note} />
      {lines.length > 0 && (
        <ul>
          {lines.map((l) => (
            <li key={l.id}><span>{l.name}: {fmt(l.p)}</span>
              <button type="button" className="kit-link-btn" aria-label={c.lineRemove(l.name)} onClick={() => void run(() => onChange((cur) => cur.filter((x) => x.id !== l.id)), c.lineRemoved(l.name), () => onChange((cur) => [...cur, l]))}>{c.remove}</button></li>
          ))}
        </ul>
      )}
      <form onSubmit={add} noValidate>
        <Fld id={`${id}-name`} label={c.lineName} error={errs.name}>
          <input id={`${id}-name`} name="name" aria-invalid={!!errs.name || undefined} aria-describedby={desc(`${id}-name`, false, errs.name)} />
        </Fld>
        <Fld id={`${id}-amount`} label={c.lineAmount} error={errs.amount}>
          <input id={`${id}-amount`} name="amount" inputMode="decimal" aria-invalid={!!errs.amount || undefined} aria-describedby={desc(`${id}-amount`, false, errs.amount)} />
        </Fld>
        {accounts.length > 0 && (
          <>
            <Fld id={`${id}-acc`} label={c.lineAcc}>
              <select id={`${id}-acc`} name="acc" defaultValue="">
                <option value="">{c.lineAccNone}</option>
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </Fld>
            <div className="kit-field pl-check"><input id={`${id}-loan`} name="loan" type="checkbox" /><label htmlFor={`${id}-loan`}>{c.lineLoan}</label></div>
          </>
        )}
        <button type="submit" className="kit-btn">{c.lineAdd}</button>
      </form>
    </fieldset>
  );
}

function Dates({ data, now }: { data: Data; now: string }) {
  const list = upcoming(data, now);
  return (
    <section aria-labelledby="pl-dates">
      <h2 id="pl-dates">{c.tasksTitle}</h2>
      <p>{c.tasksBody}</p>
      {list.length ? (
        <ul className="pl-tasks">
          {list.map((t) => (
            <li key={t.id} className="kit-card"><span className="pl-when"><strong>{fmtDate(t.d)}</strong> {when(now, t.d)}</span><span>{t.text}</span></li>
          ))}
        </ul>
      ) : <p>{c.tasksNone}</p>}
    </section>
  );
}

const when = (now: string, d: string) => { const n = daysBetween(now, d); return n < 0 ? c.overdue : n === 0 ? c.today : c.inDays(n); };

const byDate = (l: Task[]) => [...l].sort((a, b) => a.d.localeCompare(b.d));
const mark = (id: string, done: boolean) => (l: Task[]) => l.map((x) => (x.id === id ? { ...x, done } : x));

function Todo({ tasks, now, onTasks }: { tasks: Task[]; now: string; onTasks: Change<Task[]> }) {
  const { note, setNote, run } = useSave();
  const [err, setErr] = useState<Record<string, string>>({});
  const list = todo(tasks);
  const nDone = tasks.length - list.length;
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const text = String(f.get('text') ?? '').trim(), d = String(f.get('d') ?? ''), pri = Number(f.get('pri') ?? 3) as 1 | 2 | 3;
    const er: Record<string, string> = {};
    if (!text) er.text = c.taskTextErr;
    if (!d || !dateOk(d)) er.d = c.dateErr;
    setErr(er); setNote(null);
    if (Object.keys(er).length) return;
    const t: Task = { id: newId(), d, text, pri };
    void run(() => onTasks((cur) => byDate([...cur, t])), c.taskAdded).then((ok) => { if (ok) form.reset(); });
  };
  return (
    <section aria-labelledby="pl-todo">
      <h2 id="pl-todo">{c.todoTitle}</h2>
      <p>{c.todoBody}</p>
      <SaveNote note={note} />
      {list.length ? (
        <ol className="pl-tasks">
          {list.map((t) => (
            <li key={t.id} className={`kit-card pl-pri${t.pri ?? 3}${t.d < now ? ' pl-overdue' : ''}`}>
              <span className="pl-when"><strong>{c.pri[t.pri ?? 3]}</strong> {fmtDate(t.d)}, {when(now, t.d).toLowerCase()}</span>
              <span className="pl-check"><input type="checkbox" id={`t-${t.id}`}
                checked={false} onChange={() => void run(() => onTasks(mark(t.id, true)), c.taskDone(t.text), () => onTasks(mark(t.id, false)))} /><label htmlFor={`t-${t.id}`}><span className="kit-sr-only">{c.doneLabel} </span>{t.text}</label></span>
            </li>
          ))}
        </ol>
      ) : <p>{c.todoNone}</p>}
      {nDone > 0 && <p>{c.doneCount(nDone)} <button type="button" className="kit-link-btn" onClick={() => { const gone = tasks.filter((t) => t.done); void run(() => onTasks((cur) => cur.filter((t) => !t.done)), c.cleared, () => onTasks((cur) => byDate([...cur, ...gone]))); }}>{c.clearDone}</button></p>}
      <details className="pl-edit">
        <summary>{c.addTaskTitle}</summary>
        <form onSubmit={add} noValidate className="pl-add">
          <Fld id="task-text" label={c.taskText} hint={c.taskTextHint} error={err.text}>
            <input id="task-text" name="text" aria-invalid={!!err.text || undefined} aria-describedby={desc('task-text', true, err.text)} />
          </Fld>
          <Fld id="task-d" label={c.taskDate} error={err.d}>
            <input id="task-d" name="d" type="date" aria-invalid={!!err.d || undefined} aria-describedby={desc('task-d', false, err.d)} />
          </Fld>
          <Fld id="task-pri" label={c.taskPri}>
            <select id="task-pri" name="pri" defaultValue="2">
              {([1, 2, 3] as const).map((n) => <option key={n} value={n}>{c.pri[n]}</option>)}
            </select>
          </Fld>
          <button type="submit" className="kit-btn">{c.taskAdd}</button>
        </form>
      </details>
    </section>
  );
}
