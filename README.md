# FocusLLM

A lightweight Manifest V3 browser extension that hides selected subscription/upgrade prompts on ChatGPT, Claude, Gemini, Perplexity, and Grok.

## Features

- Global enable/disable control
- Per-site enable/disable controls
- Platform-specific phrase and URL detection
- Custom phrase rules (import/export)
- Reversible hiding when filtering is disabled
- Local aggregate statistics
- Popup dashboard and options page
- No analytics, remote requests, or account access

## Install (manual)

### Chrome / Edge
1. Open `chrome://extensions` (or `edge://extensions`)
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder

### Firefox (temporary)
1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on**
3. Select `manifest.json`

## Development notes

- Site rules live in `src/shared/constants.js` (`HLUP_SITE_RULES` / `HLUP_SITES`).
- Settings are stored locally in `chrome.storage.local` as split keys (`hlup_enabled`, `hlup_sites`, `hlup_customPhrases`, `hlup_stats`) with migration from legacy `settings`.
- Detection is intentionally conservative to avoid hiding normal UI/content.

## Privacy

See [`PRIVACY.md`](./PRIVACY.md). FocusLLM stores settings/statistics locally and does not send data anywhere.

## License

MIT
