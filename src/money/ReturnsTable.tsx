import { useMarket } from './Markets';
import { pct, pctSigned, type Market } from './market';
import { fmtDate, type Account } from './money';
import { returns, type Change } from './returns';
import { rtcopy } from './returns-copy';
import { Source, Takeaway } from './Viz';
import { fmt0 } from './vizTokens';
import './returns.css';

const signed = (p: number) => `${p >= 50 ? '+' : p <= -50 ? '−' : ''}${fmt0(Math.abs(p))}`;

function Cell({ c }: { c: Change | null }) {
  if (!c) return <td className="num">{rtcopy.none}</td>;
  return <td className={`num${c.p <= -50 ? ' rt-down' : ''}`}><span className="rt-p">{signed(c.p)}</span><span className="rt-r">{pctSigned(c.r)}</span></td>;
}

/** Change in value for the last week, 1 to 12 months and since the beginning, in total and for each investment account. */
export function ReturnsTable({ accounts, market }: { accounts: Account[]; market?: Market }) {
  const m = useMarket(market);
  if (!accounts.some((a) => a.kind === 'invest' && a.holdings?.items.length)) return null;
  const t = m ? returns(accounts, m) : null;
  const top = t && [...t.rows].reverse().find((r) => typeof r.span === 'number' && r.total);
  return (
    <section aria-labelledby="returns">
      <h2 id="returns">{rtcopy.title}</h2>
      {m === undefined && <p role="status">Loading prices…</p>}
      {m === null && <p>{rtcopy.noData}</p>}
      {t && (
        <div className="panel">
          <Takeaway title={top ? rtcopy.headline(top.span as number, top.total!.p >= 0, fmt0(Math.abs(top.total!.p)), pct(Math.abs(top.total!.r))) : rtcopy.headlinePlain}
            sub={rtcopy.subtitle(fmtDate(t.from), fmtDate(t.to))} />
          <p>{rtcopy.assumes}</p>
          <p>{rtcopy.beginning}</p>
          <p className="rt-swipe">{rtcopy.swipe}</p>
          <div className="scroll rt-scroll" tabIndex={0} role="region" aria-label={rtcopy.title}>
            <table className="rt">
              <thead><tr><th scope="col">{rtcopy.period}</th><th scope="col" className="num">{rtcopy.total}</th>{t.accounts.map((a) => <th key={a.id} scope="col" className="num">{a.name}</th>)}</tr></thead>
              <tbody>
                {t.rows.map((r) => (
                  <tr key={r.span} className={r.span === 'start' ? 'rt-start' : undefined}>
                    <th scope="row">{r.span === 'start' ? rtcopy.start : r.span === 'week' ? rtcopy.week : rtcopy.months(r.span)}</th>
                    <Cell c={r.total} />
                    {r.accounts.map((c, i) => <Cell key={t.accounts[i].id} c={c} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {t.noPrice.length > 0 && <p className="gap">{rtcopy.noPrice(t.noPrice)}</p>}
          {t.leftOut.length > 0 && <p className="gap">{rtcopy.leftOut(t.leftOut)}</p>}
          <Source>{rtcopy.source}</Source>
        </div>
      )}
    </section>
  );
}
