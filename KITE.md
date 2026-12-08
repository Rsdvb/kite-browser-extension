# Kite Browser Connector (纸鸢浏览器连接器)

This repository is Kettu's browser extension (<https://github.com/KettuAI/browser-extension>,
AGPL-3.0-only) rebuilt as **Kite's**, for Kite's desktop (`Rsdvb/huli`). Kettu's copyright and
license notices stay as they are. Kite's changes are copyright (C) 2026 Rsdvb, under the same
license. The repository and its releases are public, which also meets the AGPL's source offer.

| | Kettu | Kite |
| --- | --- | --- |
| Native Messaging host | `sh.kettu.browser` | `io.github.rsdvb.kite` |
| Extension ID | `icabonnjfbldjdjdlidaagfclkhgakhe` | `mbbblhjfgcijakchiflmbiehekacgogl` |
| Tab group | orange `Kettu` | orange `Kite` |
| Archives | `kettu-browser-connector-*` | `kite-browser-connector-*` |

Both can be installed in one browser, and both desktops registered on one computer: each has its
own host name, registry keys, manifest files and host folder.

## What differs from Kettu

Kettu's sources under `src/` and `public/` are **not edited**. Kite's build swaps what it needs
while it bundles, so an upstream merge rarely conflicts.

| Where | What |
| --- | --- |
| `kite/brand.mjs` | **Everything Kite in one file**: the host name, the public key and the ID it gives, the version (`version()`, `KITE_REVISION`), the archive names; the copy swap (Kettu to Kite, 纸鸢 in Chinese lines, 智能体 to Agent); the exact code swaps (`CODE`); and the bundle check that fails a build still naming `sh.kettu.browser` or opening `kettu://`. |
| `kite/icons/` | Kite's toolbar and store icons (16, 32, 48, 128), rendered from `huli/tools/huli/brand/assets/desktop/build/icon.png` with rounded corners. |
| `kite/crx.mjs` | Packs a zip into a signed CRX3 with Kite's private key (standard library only). |
| `.github/workflows/kite-release.yml` | On a tag `v<upstream>-kite.<n>`: test, build, pack, publish the GitHub release. |
| `README*.md`, `PRIVACY.md`, `KITE.md` | Kite's. On a merge, keep Kite's and carry over anything upstream added that still holds. |

Hooks into Kettu's files (expect these as the only merge conflicts):

- `scripts/build.mjs`: the `kite` import; `DEV_PUBLIC_KEY = kite.PUBLIC_KEY`; `kiteVersion` in the
  manifest (`version`, `version_name`) and the `__KETTU_EXT_VERSION__` define; Kite's icons and
  branded `_locales` copied over `public/`; `plugins: [kite.brandPlugin(root)]`; the branded
  `popup.html`; `kite.checkBundle(...)`; `kite.ARCHIVE_PREFIX` in the zip names.
- `.github/workflows/ci.yml`: the archive names `kite-browser-connector-*`.

What `CODE` in `kite/brand.mjs` swaps in Kettu's sources (a build fails with `no longer holds …`
when upstream changes one; add the new spelling there):

- `src/shared/protocol.ts`: `NATIVE_HOST_NAME` to `io.github.rsdvb.kite`.
- `src/popup/popup.ts`: the offline state's Open Kettu Desktop button (`kettu://open`) is left out;
  Kite registers no URL scheme, and the link would start an installed Kettu.
- `src/background/service-worker.ts`: the placeholder endpoint `~/.huli/browser.sock`.

Nothing in the extension calls a remote server (no telemetry, no `update_url`); keep it so. Check
after a merge: `grep -rnE "https?://" src` should find only the SVG namespace and URL checks.

## The key and the ID

`PUBLIC_KEY` in `kite/brand.mjs` is the public half of an RSA-2048 key pair; Chrome derives the
extension ID from it, so every build (unpacked, zip, crx) has ID `mbbblhjfgcijakchiflmbiehekacgogl`.
The private key is never in this repository. It is kept in:

- the owner's `Kite\Kite证书\kite-browser-extension.pem` (PKCS#8 PEM), backed up with his other keys;
- the repository secret `CRX_PRIVATE_KEY`, which the release run uses to sign the `.crx`.

Without the secret the release publishes the zips only. Losing the private key does not change the
ID (that comes from the public key); it only stops new signed `.crx` files.

Kite's desktop allows this ID and registers this host name in
`huli/src/shared/browser-host.ts`; change both together.

## Releasing

1. Set `KITE_REVISION` in `kite/brand.mjs` (1 after a merge brings a new upstream version, +1 for a
   Kite-only change) and commit.
2. `pnpm build:dev` locally and load `dist/` once if the change is visible.
3. Tag and push: `git tag v<upstream version>-kite.<revision>` (the version is `package.json`'s), e.g.
   `v0.1.2-kite.1`, then `git push origin main --tags`.
4. `kite-release.yml` checks the tag against the built `version_name`, builds
   `kite-browser-connector-<name>-chrome.zip`, `-edge.zip`, the `.crx` and `SHA256SUMS.txt`, and
   publishes the release. Kite links to `releases/latest`.

## Merging Kettu

```bash
git fetch upstream
git merge upstream/main
```

1. Resolve conflicts in the hooks above: keep Kite's line and take upstream's change around it.
   README, PRIVACY: keep Kite's text.
2. `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build:dev`. A
   `kite: … no longer holds …` error means upstream changed a spelling `CODE` swaps: update `CODE`.
   `kite: the bundle still names sh.kettu.browser` means upstream added a new place for the host
   name: add a swap.
3. `grep -rn "Kettu" dist/*.js dist/popup.html` should find only identifiers (`inKettuGroup`,
   `focusKettu`, …), never copy a person reads.
4. If upstream changed the Native Messaging protocol (`src/shared/protocol.ts`), check Kite's
   desktop speaks it (`huli/src/main/browser/extension-server.ts`) before releasing.
5. Reset `KITE_REVISION` to 1 if `package.json`'s version changed, and release.

pnpm: the lockfile is pnpm 11+'s format and `packageManager` names upstream's pnpm; run
`npx pnpm@<that version>` locally if your pnpm is older.
