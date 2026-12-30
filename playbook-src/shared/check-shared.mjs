// Fails when a file shared from the kit was changed inside this app (PLAYBOOK section 7.10).
// Run from the app's root: node <shared folder>/check-shared.mjs
// Copied here by the kit's scripts/sync.mjs. Do not edit it in an app.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const hash = (data) => createHash('sha256').update(data).digest('hex');

/** Lists every shared file that is missing or differs from the lock. */
export function problems(folder) {
  const lock = JSON.parse(readFileSync(join(folder, 'shared.lock.json'), 'utf8'));
  return Object.entries(lock.files).flatMap(([name, want]) => {
    const file = join(folder, name);
    if (!existsSync(file)) return [`missing: ${name}`];
    return hash(readFileSync(file)) === want ? [] : [`changed in this app: ${name}`];
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const found = problems(dirname(process.argv[1]));
  if (found.length) {
    console.error(`${found.join('\n')}\n\nThese files are shared by every app. Make the change in bohobo101/add-pwa-kit, then copy it here with the kit's scripts/sync.mjs.`);
    process.exit(1);
  }
  console.log('Shared files match the kit copy.');
}
