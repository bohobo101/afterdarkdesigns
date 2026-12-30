# Claude instructions

## Read the PWA playbook first

Before changing anything in this app, read `PLAYBOOK.md` in the private repo [bohobo101/add-pwa-kit](https://github.com/bohobo101/add-pwa-kit/blob/main/PLAYBOOK.md).

- The playbook wins over existing app code. If this app differs from it, follow the playbook and say so in the pull request.
- Every pull request that changes the UI includes phone and desktop screenshots.
- B3x writes all app copy. Ask B3x for wording; do not invent it.
- UK English, no em dashes.
- One branch and one draft pull request per change. Merge only when B3x says "merge". Never publish or deploy without asking.

- Exceptions for this app: no Ko-fi, its own fonts, and no rawpixel images (the repo is public).

- `playbook-src/shared/` is copied from the kit (the playbook and its CSS). Never edit it here: change it in `bohobo101/add-pwa-kit`, run the kit's `scripts/sync.mjs`, then `python3 scripts/build-playbook-page.py` (PLAYBOOK section 7.10).
