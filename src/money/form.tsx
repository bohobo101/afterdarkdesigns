import { useEffect, useRef, type ReactNode } from 'react';

export function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="kit-field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="kit-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="kit-error" id={`${id}-err`}><span className="kit-sr-only">Error: </span>{error}</p>}
      {children}
    </div>
  );
}
export const describedBy = (id: string, hint: boolean, err?: string) => [hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined;

export type Errs = Record<string, string>;
export function ErrorSummary({ errs }: { errs: Errs }) {
  const ref = useRef<HTMLDivElement>(null);
  const keys = Object.keys(errs);
  useEffect(() => { if (keys.length) ref.current?.focus(); }, [errs]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!keys.length) return null;
  return (
    <div className="kit-error-summary" tabIndex={-1} ref={ref} role="alert">
      <h2>There is a problem</h2>
      <ul>{keys.map((k) => <li key={k}><a href={`#${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(k)?.focus(); }}>{errs[k]}</a></li>)}</ul>
    </div>
  );
}

/** A link that opens a new tab, with a small icon to show it and hidden words to say it (PLAYBOOK 5.2). */
export const ExtLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}
    <svg className="kit-ext-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 3H3v10h10v-3M9 2h5v5M14 2 7 9" /></svg>
    <span className="kit-sr-only"> (opens in a new tab)</span></a>
);
