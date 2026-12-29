import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { App } from './App';
import { copy } from './copy';
import { saveData, signIn, signOutNow, watchData, watchUser } from './firebase';
import type { LoadError } from './firebase';
import type { Data } from './money';
import './kit.css';
import './styles.css';

type State = { s: 'loading' } | { s: 'out' } | { s: LoadError } | { s: 'ready'; data: Data };

/** Sign-in gate for the money page. Only the owner's Google account can read the figures (firestore.rules). */
export default function Gate() {
  const [user, setUser] = useState<User | null>(null);
  const [st, setSt] = useState<State>({ s: 'loading' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let off: (() => void) | undefined;
    const timer = setTimeout(() => setSt((x) => (x.s === 'loading' ? { s: 'failed' } : x)), 10000);
    watchUser((u) => { setUser(u); if (!u) { clearTimeout(timer); setSt({ s: 'out' }); } })
      .then((f) => { off = f; }).catch(() => { clearTimeout(timer); setSt({ s: 'failed' }); });
    return () => { off?.(); clearTimeout(timer); };
  }, []);

  useEffect(() => {
    if (!user) return;
    let off: (() => void) | undefined, gone = false;
    setSt({ s: 'loading' });
    watchData(user.uid, (d, e) => setSt(d ? { s: 'ready', data: d } : { s: e ?? 'failed' })).then((f) => { if (gone) f(); else off = f; }).catch(() => setSt({ s: 'failed' }));
    return () => { gone = true; off?.(); };
  }, [user]);

  const go = async () => {
    if (busy) return;
    setBusy(true); setErr('');
    try { await signIn(); } catch { setErr('Sign-in did not finish. Try again'); }
    setBusy(false);
  };

  if (st.s === 'ready' && user) {
    return <App data={st.data} who={user.email ?? ''} uid={user.uid} onSignOut={() => void signOutNow()}
      onSave={async (d) => { setSt({ s: 'ready', data: d }); return saveData(user.uid, d); }} />;
  }
  return (
    <>
      <header className="top"><span className="brand">{copy.appName}</span></header>
      <main id="main">
        {st.s === 'loading' && <p role="status">Loading</p>}
        {st.s === 'out' && (
          <section className="kit-card empty">
            <h1>{copy.signInTitle}</h1>
            <p>{copy.signInBody}</p>
            {err && <div className="kit-message kit-message-error" role="alert"><p><strong>Problem: </strong>{err}</p></div>}
            <button type="button" className="kit-btn kit-primary" onClick={() => void go()}>Sign in with Google</button>
          </section>
        )}
        {st.s === 'denied' && (
          <section className="kit-card empty">
            <h1>This page is private</h1>
            <p>{copy.notAllowed}</p>
            <button type="button" className="kit-btn kit-primary" onClick={() => void signOutNow()}>Sign out</button>
          </section>
        )}
        {(st.s === 'failed' || st.s === 'offline' || st.s === 'unreadable') && (
          <section className="kit-card empty" role="alert">
            <h1>{st.s === 'offline' ? copy.offlineTitle : copy.loadFailedTitle}</h1>
            <p>{st.s === 'offline' ? copy.offlineBody : st.s === 'unreadable' ? copy.unreadable : copy.loadFailed}</p>
            <button type="button" className="kit-btn kit-primary" onClick={() => location.reload()}>Try again</button>
          </section>
        )}
      </main>
    </>
  );
}
