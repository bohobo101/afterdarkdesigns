/**
 * Firebase for the money page. The config comes from Firebase Hosting's own /__/firebase/init.json,
 * so nothing is kept in the repo. Figures are saved in one Firestore document: users/{uid}/finance/data.
 * firestore.rules lets only the owner's Google account read or write it.
 */
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getFirestore, onSnapshot, setDoc } from 'firebase/firestore';
import { readSaved, type Data } from './money';

let app: Promise<FirebaseApp> | null = null;
const getApp = () => (app ??= fetch('/__/firebase/init.json').then((r) => {
  if (!r.ok) throw new Error('config');
  return r.json();
}).then((cfg) => initializeApp(cfg)));

export async function watchUser(cb: (u: User | null) => void) {
  return onAuthStateChanged(getAuth(await getApp()), cb);
}
export async function signIn() { await signInWithPopup(getAuth(await getApp()), new GoogleAuthProvider()); }
/** Asks Google for read-only Drive access, for the Review page. The token is not stored. */
export async function driveToken(): Promise<string> {
  const user = getAuth(await getApp()).currentUser;
  if (!user) throw new Error('signed-out');
  const provider = new GoogleAuthProvider();
  provider.addScope('https://www.googleapis.com/auth/drive.readonly');
  provider.setCustomParameters({ login_hint: user.email ?? '' });
  const token = GoogleAuthProvider.credentialFromResult(await reauthenticateWithPopup(user, provider))?.accessToken;
  if (!token) throw new Error('no-token');
  return token;
}
export async function signOutNow() { await signOut(getAuth(await getApp())); }

const ref = async (uid: string) => doc(getFirestore(await getApp()), 'users', uid, 'finance', 'data');

export type LoadError = 'denied' | 'failed' | 'offline' | 'unreadable';
/**
 * Calls back with the saved figures, or with an error code. It only reports an empty page when the server has confirmed
 * that nothing is saved: offline, Firestore answers "no document" from its own cache, and saving on top of that would
 * replace the real figures.
 */
export async function watchData(uid: string, cb: (d: Data | null, err?: LoadError) => void) {
  let seen = false; // true once the server has answered, so a later drop in connection leaves the page as it is
  return onSnapshot(await ref(uid), { includeMetadataChanges: true }, (s) => {
    if (!s.metadata.fromCache) seen = true;
    const r = readSaved(s.exists() ? s.data() : undefined, seen);
    cb(r.data, r.err);
  }, (e) => cb(null, (e as { code?: string }).code === 'permission-denied' ? 'denied' : 'failed'));
}
export async function saveData(uid: string, d: Data): Promise<boolean> {
  try { await setDoc(await ref(uid), d); return true; } catch { return false; }
}
