import { useState, type FormEvent } from 'react';
import { copy } from './copy';
import { parseMoney } from './csv';
import { ErrorSummary, Field, describedBy, type Errs } from './form';
import { SaveNote, useSave } from './save';
import { CompareRows, Swatch, Takeaway, colourParts } from './Viz';
import { fmt0 } from './vizTokens';
import { addSpend, countsAs, fmt, fmtDate, fmtMonth, replaceSpend, setCountsAs, spendByMonth, spendCats, today, type Change, type CountsAs, type Spend } from './money';

const COUNTS: CountsAs[] = ['everyday', 'oneOff', 'yearly'];

/** Card spending page (/money#spending): the monthly picture, a form to add a payment, and a list to correct them. */
export function Spending({ sp, onChange }: { sp: Spend[]; onChange: Change<Spend[]> }) {
  return (
    <>
      {sp.length ? <SpendingPanel sp={sp} /> : <p className="lead">{copy.spendEmpty}</p>}
      <AddPayment cats={spendCats(sp)} onAdd={(x) => onChange((l) => addSpend(l, x))} />
      {sp.length > 0 && <Payments sp={sp} onChange={onChange} />}
    </>
  );
}

function AddPayment({ cats, onAdd }: { cats: string[]; onAdd: (x: Spend) => Promise<boolean> }) {
  const [errs, setErrs] = useState<Errs>({});
  const { note, setNote, run } = useSave();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const name = String(f.get('pname') ?? '').trim(), cat = String(f.get('pcat') ?? '').trim(), d = String(f.get('pdate') || today());
    const p = parseMoney(String(f.get('pamount') ?? ''));
    const er: Errs = {};
    if (!name) er.pname = 'Enter who you paid, like Tesco';
    if (p === null) er.pamount = 'Enter the amount in pounds, like 12.50';
    if (!cat) er.pcat = 'Enter a type of spending, like Groceries';
    if (d > today()) er.pdate = copy.futureDate;
    setErrs(er);
    if (Object.keys(er).length) { setNote(null); return; }
    const known = cats.find((c) => c.toLowerCase() === cat.toLowerCase()) ?? cat;
    void run(() => onAdd(setCountsAs({ d, name, p: p!, cat: known }, f.get('pcounts') as CountsAs)), `${name} saved at ${fmt(p!)}`).then((ok) => { if (ok) form.reset(); });
  };
  return (
    <details className="kit-expandable">
      <summary>{copy.payAddTitle}</summary>
      <form onSubmit={submit} noValidate>
        <ErrorSummary errs={errs} />
        <Field id="pname" label="Who you paid" error={errs.pname}>
          <input id="pname" name="pname" autoComplete="off" aria-describedby={describedBy('pname', false, errs.pname)} aria-invalid={!!errs.pname} />
        </Field>
        <Field id="pamount" label="Amount, in pounds" hint="Use a minus sign for a refund" error={errs.pamount}>
          <input id="pamount" name="pamount" inputMode="text" autoComplete="off" className="short" aria-describedby={describedBy('pamount', true, errs.pamount)} aria-invalid={!!errs.pamount} />
        </Field>
        <Field id="pcat" label="Type of spending" hint="For example Groceries or Travel" error={errs.pcat}>
          <input id="pcat" name="pcat" list="pcats" autoComplete="off" aria-describedby={describedBy('pcat', true, errs.pcat)} aria-invalid={!!errs.pcat} />
          <datalist id="pcats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field id="pdate" label="Date you paid" error={errs.pdate}>
          <input id="pdate" name="pdate" type="date" defaultValue={today()} max={today()} className="short" aria-describedby={describedBy('pdate', false, errs.pdate)} aria-invalid={!!errs.pdate} />
        </Field>
        <fieldset className="kit-field">
          <legend>{copy.countsLabel}</legend>
          {COUNTS.map((k) => <label key={k} className="kit-radio"><input type="radio" name="pcounts" value={k} defaultChecked={k === 'everyday'} /> {copy.counts[k]}</label>)}
        </fieldset>
        <button className="kit-btn kit-primary" type="submit">Save payment</button>
        <div className="gap"><SaveNote note={note} /></div>
      </form>
    </details>
  );
}

/** One month of payments at a time, newest first, so a long list stays short on a phone. */
function Payments({ sp, onChange }: { sp: Spend[]; onChange: Change<Spend[]> }) {
  const months = [...new Set(sp.map((x) => x.d.slice(0, 7)))].sort().reverse();
  const [pick, setPick] = useState(months[0]);
  const m = months.includes(pick) ? pick : months[0];
  const { note, run } = useSave();
  const rows = sp.filter((x) => x.d.startsWith(m)).sort((a, b) => b.d.localeCompare(a.d));
  return (
    <section aria-labelledby="pays">
      <h2 id="pays">{copy.payListTitle}</h2>
      <p>{copy.payListHint}</p>
      <Field id="pmonth" label="Month">
        <select id="pmonth" value={m} onChange={(e) => setPick(e.target.value)}>{months.map((x) => <option key={x} value={x}>{fmtMonth(x)}</option>)}</select>
      </Field>
      <SaveNote note={note} />
      <ul className="pays">
        {rows.map((x, i) => (
          <li key={`${x.d}|${x.name}|${x.p}|${i}`}>
            <span className="pay-name">{x.name}</span><span className="acc-val">{x.p < 0 ? `${fmt(-x.p)} refund` : fmt(x.p)}</span>
            <span className="updated">{fmtDate(x.d)}. {x.cat}</span>
            <div className="pay-act">
              <div className="kit-field">
                <label htmlFor={`counts-${i}`}>{copy.countsLabel}<span className="kit-sr-only"> for {x.name}, {fmtDate(x.d)}</span></label>
                <select id={`counts-${i}`} value={countsAs(x)} onChange={(e) => { const k = e.target.value as CountsAs; void run(() => onChange((l) => replaceSpend(l, x, setCountsAs(x, k))), `${x.name} now counts as ${copy.counts[k].toLowerCase()}`); }}>
                  {COUNTS.map((k) => <option key={k} value={k}>{copy.counts[k]}</option>)}
                </select>
              </div>
              <button type="button" className="kit-link-btn" onClick={() => void run(() => onChange((l) => replaceSpend(l, x, null)), `${x.name} removed`, () => onChange((l) => addSpend(l, x)))}>Remove<span className="kit-sr-only"> {x.name}, {fmtDate(x.d)}</span></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Card spending as one bar per month on a shared scale, split by category with fixed colours. */
function SpendingPanel({ sp }: { sp: Spend[] }) {
  const cats = spendCats(sp), months = spendByMonth(sp);
  const totals = cats.map((cat) => ({ key: cat, label: cat, value: Math.max(0, sp.filter((x) => x.cat === cat).reduce((s, x) => s + x.p, 0)) }));
  return (
    <section aria-labelledby="spend">
      <h2 id="spend">{copy.spendTitle}</h2>
      <div className="panel">
        {(() => { const t = [...totals].sort((a, b) => b.value - a.value)[0]; return t
          ? <Takeaway title={`${t.label} is your biggest card spend, ${fmt0(t.value)} so far`} sub={copy.spendBody} /> : null; })()}
        <CompareRows rows={months.map((mo) => ({ label: fmtMonth(mo.m), parts: colourParts(cats, mo.cats.map((c) => ({ key: c.cat, label: c.cat, value: c.p }))) }))} />
        <ul className="legend">
          {colourParts(cats, totals).map((p) => (
            <li key={p.key}><Swatch color={p.color} /><span className="legend-name">{p.label}</span><span className="legend-val">{fmt(p.value)}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
