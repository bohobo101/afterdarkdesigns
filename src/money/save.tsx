import { useEffect, useRef, useState, type ReactNode } from 'react';
import { copy } from './copy';

export type Notice = { kind: 'error' | 'success' | 'waiting'; text: string; undo?: () => void };
/** How long a save may take before the page says it is still waiting. Offline, Firestore never answers. */
const SLOW = 4000;

export function Msg({ kind, children }: { kind: Notice['kind']; children: ReactNode }) {
  return (
    <div className={`kit-message kit-message-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <div><p><strong>{kind === 'error' ? 'Problem: ' : kind === 'success' ? 'Done: ' : 'Not saved yet: '}</strong>{children}</p></div>
    </div>
  );
}

/**
 * Runs a save and says what really happened: "Done" only once the save is confirmed, "Problem" if it was refused,
 * and "Not saved yet" while it waits for a connection. Extra taps while a save is running are ignored.
 */
export function useSave() {
  const [note, setNote] = useState<Notice | null>(null);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = async (save: () => Promise<boolean>, done: string): Promise<boolean> => {
    if (busy.current) return false;
    busy.current = true;
    setNote(null);
    timer.current = setTimeout(() => setNote({ kind: 'waiting', text: copy.saveWaiting }), SLOW);
    const ok = await save().catch(() => false);
    clearTimeout(timer.current);
    busy.current = false;
    setNote(ok ? { kind: 'success', text: done } : { kind: 'error', text: copy.saveFailed });
    return ok;
  };
  return { note, setNote, run };
}

/** The result of the last save. It scrolls into view, because the button that was tapped can be a long way from it. */
export function SaveNote({ note }: { note: Notice | null }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (note) box.current?.scrollIntoView({ block: 'nearest' }); }, [note]);
  return note && <div ref={box}><Msg kind={note.kind}>{note.text}</Msg></div>;
}
