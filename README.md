# YouTube Shorts Auto-Scroll

A Chrome/Edge extension that automatically scrolls to the next YouTube Short when the current one ends — including when you drag/scrub the video near the end.

![Version](https://img.shields.io/badge/version-1.4.0-ff3333?style=flat-square)
![Manifest](https://img.shields.io/badge/manifest-v3-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## Features

- **Auto-scroll** — moves to the next Short automatically when the video ends
- **Scrub detection** — also triggers if you drag the progress bar near the end
- **Daily counter** — tracks how many Shorts you've scrolled through today
- **7-day bar chart** — visual history of your last 7 days
- **All-time counter** — total Shorts scrolled since install
- **Scroll delay** — set a 0–5 second wait before auto-scrolling
- **Toggle on/off** — disable without uninstalling
- **No data collection** — everything stays on your device

---

## Preview

> ![alt text](<Screenshot 2026-06-03 100747-1.png>)
---

## Installation

### From Edge Add-ons Store
> _Link will be added once published_

### Manual (Developer Mode)

1. Download or clone this repo
   ```
   git clone https://github.com/Khatriprakhar1/YT-Shorts-Tracker-Scroller.git
   ```
2. Open Chrome/Edge and go to `chrome://extensions/` or `edge://extensions/`
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked**
5. Select the cloned/downloaded folder
6. Open any YouTube Short — it will auto-scroll when the video ends ✅

---

## How It Works

The extension uses two content scripts:

| File | World | Role |
|---|---|---|
| `main.js` | MAIN | Hooks into video elements directly, detects `ended`, `timeupdate`, and `seeked` events |
| `content.js` | ISOLATED | Bridges settings from `chrome.storage` to `main.js` via `postMessage`, increments scroll counter |

**Scroll strategies (in order):**
1. Clicks the native YouTube "Next video" button
2. Scrolls the `#shorts-inner-container` element
3. Dispatches an `ArrowDown` keyboard event as fallback

---

## File Structure

```
yt-shorts-autoscroll/
├── manifest.json       # Extension config (Manifest V3)
├── main.js             # MAIN world script — video detection & scroll logic
├── content.js          # ISOLATED world script — storage bridge & counter
├── popup.html          # Extension popup UI
├── popup.js            # Popup logic — stats, settings, chart
└── icons/
    ├── icon16.png
    ├── icon48.png
    ├── icon128.png
    └── icon300.png     # Edge store icon
```

---

## Permissions

| Permission | Why |
|---|---|
| `activeTab` | Detect if the current tab is a YouTube Shorts page |
| `storage` | Save user preferences and scroll count locally |
| `https://www.youtube.com/*` | Inject scripts on YouTube pages only |

No personal data is collected. No external servers are contacted.

---

## Privacy Policy

This extension does not collect, transmit, or share any user data. All stored data (preferences and scroll count) lives entirely on your device. See [PRIVACY.md](PRIVACY.md).

---

## Contributing

Pull requests are welcome! If YouTube updates their DOM and the extension breaks, feel free to open an issue or PR.

---

## License

MIT © [Prakhar Khatri](https://www.linkedin.com/in/prakharkhatri/)
