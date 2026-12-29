import { useState, type FormEvent } from 'react';
import { icopy as c } from './insights-copy';
import { insights, summary, type Area, type Insight } from './insights';
import { CompareRows, SERIES, Swatch } from './Viz';
import { fmt, sumLines, spendAverage, today, type Data, type Prefs } from './money';
import { parseMoney } from './csv';
import { SaveNote, useSave } from './save';
import './insights.css';

const AREAS: Area[] = ['saving', 'spending', 'investing'];

/** Insights page (/money#insights): rule-based insights from the saved figures, each with its numbers and an optional suggestion. */
export function Insights({ data, onPrefs }: { data: Data; onPrefs: (p: Prefs) => Promise<boolean> }) {
  const cards = useSave();
  if (!data.accounts.length) return <p className="lead">{c.empty}</p>;
  const prefs = data.prefs ?? {};
  const hidden = new Set(prefs.hidden ?? []);
  const all = insights(data, today());
  const shown = all.filter((i) => !hidden.has(i.id));
  const nHidden = all.length - shown.length;
  const text = summary(shown);
  const setPrefs = (p: Prefs) => onPrefs(clean({ ...prefs, ...p }));

  return (
    <>
      <p className="lead">{c.lead}</p>
      <p className="in-advice">{c.notAdvice}</p>
      {text && (
        <section className="in-summary" aria-labelledby="in-sum">
          <h2 id="in-sum">{c.summaryTitle}</h2>
          <p>{text}</p>
        </section>
      )}
      {AREAS.map((area) => {
        const list = shown.filter((i) => i.area === area);
        if (!list.length) return null;
        return (
          <section key={area} aria-labelledby={`in-${area}`}>
            <h2 id={`in-${area}`}>{c.areas[area]}</h2>
            {area === 'saving' && <MoneyBar data={data} />}
            <ul className="in-list">
              {list.map((i) => <Card key={i.id} i={i} onHide={() => void cards.run(() => setPrefs({ hidden: [...hidden, i.id] }), c.hideDone(i.title))} />)}
            </ul>
          </section>
        );
      })}
      <SaveNote note={cards.note} />
      {!shown.some((i) => i.tip) && <p>{c.noTips}</p>}
      {nHidden > 0 && (
        <p className="in-hidden">{c.hidden(nHidden)} <button type="button" className="kit-link-btn" onClick={() => void cards.run(() => setPrefs({ hidden: [] }), c.unhideDone)}>{c.unhide}</button></p>
      )}
      <Settings prefs={prefs} onSave={setPrefs} />
    </>
  );
}

/** Drops empty settings, because Firestore will not save undefined values. */
const clean = (p: Prefs): Prefs => {
  const o: Prefs = {};
  if (p.keep?.length) o.keep = p.keep;
  if (p.hidden?.length) o.hidden = p.hidden;
  if (p.cashMonths !== undefined) o.cashMonths = p.cashMonths;
  if (p.isaUsed !== undefined) o.isaUsed = p.isaUsed;
  return o;
};

function Card({ i, onHide }: { i: Insight; onHide: () => void }) {
  return (
    <li className="kit-card in-card">
      <h3>{i.title}</h3>
      <p className="in-head">{i.headline}</p>
      <dl className="in-facts">
        {i.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
      </dl>
      {i.estimate && <p className="in-est"><strong>{c.estimatePrefix}</strong>{i.estimate}</p>}
      {i.tip && <p className="in-tip"><strong>{c.tipPrefix}</strong>{i.tip}</p>}
      <p className="kit-hint">{c.rulePrefix}{i.rule}</p>
      <button type="button" className="kit-link-btn" aria-label={c.hideLabel(i.title)} onClick={onHide}>{c.hide}</button>
    </li>
  );
}

/** Income against where it goes, on one scale: bills, card spending and what is left. */
function MoneyBar({ data }: { data: Data }) {
  const income = sumLines(data.monthly?.income ?? []), bills = sumLines(data.monthly?.bills ?? []);
  const card = data.spending?.length ? spendAverage(data.spending) : 0;
  if (!income) return null;
  const left = Math.max(0, income - bills - card);
  return (
    <div className="panel">
      <CompareRows rows={[
        { label: 'Comes in', parts: [{ key: 'in', label: 'Income', value: income, color: SERIES[0] }] },
        { label: 'Goes out or is left', parts: [
          { key: 'b', label: 'Bills', value: bills, color: SERIES[1] },
          { key: 'c', label: 'Card spending', value: card, color: SERIES[3] },
          { key: 'l', label: 'Left over', value: left, color: SERIES[2] },
        ], note: (
          <ul className="legend in-key">
            {[['Bills', bills, SERIES[1]], ['Card spending', card, SERIES[3]], ['Left over', left, SERIES[2]]].map(([l, v, col]) => (
              <li key={l as string}><Swatch color={col as string} /><span className="legend-name">{l}</span><span className="legend-val">{fmt(v as number)}</span></li>
            ))}
          </ul>
        ) },
      ]} />
    </div>
  );
}

function Settings({ prefs, onSave }: { prefs: Prefs; onSave: (p: Prefs) => Promise<boolean> }) {
  const [errs, setErrs] = useState<Record<string, string>>({});
  const { note, setNote, run } = useSave();
  const list = useSave();
  const keep = prefs.keep ?? [];
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = String(new FormData(e.currentTarget).get('keep') ?? '').trim();
    if (!v) { setErrs({ keep: c.keepErr }); return; }
    setErrs({});
    const form = e.currentTarget;
    if (keep.some((k) => k.toLowerCase() === v.toLowerCase())) { form.reset(); return; }
    void list.run(() => onSave({ keep: [...keep, v] }), c.keepAdded(v)).then((ok) => { if (ok) form.reset(); });
  };
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ms = String(f.get('cashMonths') ?? '').trim(), is = String(f.get('isaUsed') ?? '').trim();
    const months = ms === '' ? undefined : Number(ms), isa = is === '' ? undefined : parseMoney(is);
    const er: Record<string, string> = {};
    if (months !== undefined && !(Number.isFinite(months) && months >= 0 && months <= 240)) er.cashMonths = c.cashMonthsErr;
    if (isa === null) er.isaUsed = c.isaUsedErr;
    setErrs(er);
    if (Object.keys(er).length) { setNote(null); return; }
    void run(() => onSave({ cashMonths: months, isaUsed: isa ?? undefined }), c.saved);
  };
  return (
    <section aria-labelledby="in-set" className="in-settings">
      <h2 id="in-set">{c.settingsTitle}</h2>
      <p>{c.settingsBody}</p>
      <h3>{c.keepTitle}</h3>
      {keep.length ? (
        <ul className="lines">
          {keep.map((k) => (
            <li key={k}><span>{k}</span>
              <button type="button" className="kit-link-btn" aria-label={c.keepRemove(k)} onClick={() => void list.run(() => onSave({ keep: keep.filter((x) => x !== k) }), c.keepRemoved(k))}>Remove</button></li>
          ))}
        </ul>
      ) : <p>{c.keepNone}</p>}
      <SaveNote note={list.note} />
      <form onSubmit={add} noValidate className="kit-row in-keep">
        <div className="kit-field">
          <label htmlFor="keep">{c.keepLabel}</label>
          <p className="kit-hint" id="keep-hint">{c.keepHint}</p>
          {errs.keep && <p className="kit-error" id="keep-err"><span className="kit-sr-only">Error: </span>{errs.keep}</p>}
          <input id="keep" name="keep" autoComplete="off" aria-describedby={errs.keep ? 'keep-hint keep-err' : 'keep-hint'} aria-invalid={!!errs.keep} />
        </div>
        <button type="submit" className="kit-btn kit-quiet">{c.keepAdd}</button>
      </form>

      <form onSubmit={save} noValidate className="kit-card">
        <SaveNote note={note} />
        <div className="kit-field">
          <label htmlFor="cashMonths">{c.cashMonthsLabel}</label>
          <p className="kit-hint" id="cm-hint">{c.cashMonthsHint}</p>
          {errs.cashMonths && <p className="kit-error" id="cm-err"><span className="kit-sr-only">Error: </span>{errs.cashMonths}</p>}
          <input id="cashMonths" name="cashMonths" inputMode="numeric" className="short" defaultValue={prefs.cashMonths ?? ''}
            aria-describedby={errs.cashMonths ? 'cm-hint cm-err' : 'cm-hint'} aria-invalid={!!errs.cashMonths} />
        </div>
        <div className="kit-field">
          <label htmlFor="isaUsed">{c.isaUsedLabel}</label>
          <p className="kit-hint" id="isa-hint">{c.isaUsedHint}</p>
          {errs.isaUsed && <p className="kit-error" id="isa-err"><span className="kit-sr-only">Error: </span>{errs.isaUsed}</p>}
          <input id="isaUsed" name="isaUsed" inputMode="decimal" className="short" defaultValue={prefs.isaUsed !== undefined ? (prefs.isaUsed / 100).toFixed(2) : ''}
            aria-describedby={errs.isaUsed ? 'isa-hint isa-err' : 'isa-hint'} aria-invalid={!!errs.isaUsed} />
        </div>
        <button type="submit" className="kit-btn kit-primary">{c.saveSettings}</button>
      </form>
    </section>
  );
}
