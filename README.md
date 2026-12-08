# Kite Browser Connector

**English** · [简体中文](./README.zh-CN.md)

The Manifest V3 browser extension for Chrome, Microsoft Edge, Brave, Arc, Vivaldi and Chromium that
connects your desktop browser to the Kite (纸鸢) desktop app on the same computer over Native
Messaging (`io.github.rsdvb.kite`). It is Kettu's browser extension
([KettuAI/browser-extension](https://github.com/KettuAI/browser-extension)) rebuilt as Kite's, with
its own extension ID and host name, so it and Kettu's can be installed side by side.

- Extension ID: `mbbblhjfgcijakchiflmbiehekacgogl` (fixed by the public key in every build)
- Native Messaging host: `io.github.rsdvb.kite`

## Install

1. Download `kite-browser-connector-<version>-chrome.zip` (or `-edge.zip`) from the
   [latest release](https://github.com/Rsdvb/kite-browser-extension/releases/latest) and unzip it
   into a folder you keep.
2. Open `chrome://extensions` (or `edge://extensions`), turn on **Developer mode**, choose
   **Load unpacked** and pick that folder.
3. In Kite, open Settings › Browser, choose **Desktop extension** and **Register host**, which writes
   Kite's Native Messaging host (`io.github.rsdvb.kite`) for your browsers. It never touches Kettu's.

Updating: unzip the new release over the same folder and click the extension's reload button on the
extensions page. The release also carries a signed `.crx` with the same ID, for browsers and
policies that install one; Chrome and Edge on Windows and macOS install extensions from outside
their stores only unpacked.

## What it does

- **No host permissions (`<all_urls>` not requested)**: only `debugger`, `tabs`, `tabGroups`,
  `nativeMessaging`, `storage` and `alarms`.
- **Orange `Kite` tab groups**: tabs Kite's agents open are put in an orange `Kite` tab group.
- **Per-session tab isolation**: your other tabs stay hidden from agents unless you share one from
  the extension's popup or Kite's side panel.
- **Instant takeover**: clicking or typing in a controlled tab pauses the agent and hands control
  back to you.
- **768 KiB message chunking** across Chrome's 1 MiB Native Messaging frame cap.
- **Nothing leaves your computer**: no telemetry, no update server; see [PRIVACY.md](./PRIVACY.md).

## Development

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm build:dev      # dist/, with Kite's public key
pnpm build:release  # dist-release/*.zip
```

How Kite's build differs from Kettu's and how to merge upstream: [KITE.md](./KITE.md).

## License

AGPL-3.0-only ([LICENSE](./LICENSE)). Based on Kettu's browser extension, copyright its authors;
Kite's changes copyright (C) 2026 Rsdvb, under the same license.
