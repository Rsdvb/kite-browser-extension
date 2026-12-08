# Privacy Policy — Kite Browser Connector

Kite Browser Connector communicates **only** with the Kite desktop app installed on your own
computer, through Chrome/Edge Native Messaging (`io.github.rsdvb.kite`) and a local connection only
your user can open.

- **No cloud relay, telemetry or update server**: the extension never sends URLs, page contents,
  screenshots, cookies or browsing history to any remote server, and checks no server for updates.
- **No broad host permissions**: the extension does not request `<all_urls>` or background page
  reading permissions.
- **Tab isolation by default**: agents see only tabs in the Kite tab group and tabs you share.
- **Local storage only**: `chrome.storage.local` holds only a random profile UUID and your optional
  profile display label.
