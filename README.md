# Mind Over Mood — Local CBT Worksheet Studio

A **100% local, completely offline** web application built from *Mind Over Mood, Second Edition: Change How You Feel by Changing the Way You Think* (Dennis Greenberger & Christine A. Padesky, 2016), optimized for Desktop, iPhone, and iPad.

## Key Capabilities

- **15 Authentic *Mind Over Mood* Worksheets:** 7-Column Thought Record (9.2), Five-Part Model (2.1), Action Plan (10.2), Acceptance (10.3), Goals & Pros/Cons Matrix (5.1–5.3), Behavioral Experiments (11.1–11.2), Downward Arrow Technique (12.2–12.5), Strengthening Core Beliefs (12.9), Fear Ladder (14.4–14.5), Responsibility Pie (15.7), Forgiveness Letter (15.4), Self-Forgiveness (15.9), Relapse Prevention Plan (16.1–16.2), Depression Inventory (13.1), and Anxiety Inventory (14.1).
- **Guided Situation Prompts → Live Auto-Filled Worksheet:** Step-by-step prompts directly from the textbook (dynamic mood-matched thought prompts, all 12 p. 75 counter-evidence Helpful Hints, p. 100 "AND" Balanced Thought Builder) with live preview.
- **Native Offline `.DOCX` & `.PDF` Export:** Zero-dependency binary generators run 100% in-browser (Landscape for wide tables, Portrait for structured sheets, vector Responsibility Pie charts, Fear Ladder & Mood Shift bars). On iOS, exports use the **Native Share Sheet** to save directly to Apple Files, iCloud Drive, Pages, Word, Books, or AirDrop.
- **iPhone & iPad Optimization:**
  - Installable Offline-First PWA (`manifest.webmanifest`, Service Worker `sw.js`, antialiased PNG `apple-touch-icon`).
  - Dual on-device storage (`localStorage` + IndexedDB mirror + `navigator.storage.persist()`) with synchronous `pagehide` autosave flush.
  - `16px` touch inputs (no Safari auto-zoom), `viewport-fit=cover` safe areas, 44pt touch targets, quick-tap rating presets (`−5`, `0–100%`, `+5`), auto-growing Voice-Dictation-friendly textareas, bottom navigation bar (auto-hides when iOS keyboard opens), stacked mobile worksheet cards with tap-to-edit, and swipe step navigation.
- **Privacy & Progress Tracking:** Optional **App-Switcher Privacy Curtain** + local **4-digit Passcode Lock** (salted hash stored only on-device), JSON local backup/import, and **Local Progress & Score Trends** charts (Worksheets 13.2 & 14.2).

## Running Locally

### Desktop (Zero Server Required)
Open `dist/mind-over-mood-worksheets.html` directly in Chrome, Safari, Edge, or Firefox—completely offline.

### iPhone & iPad (Recommended Offline Setup)
Because opening a raw `.html` file inside the iOS **Files** app uses Apple's sandboxed Quick Look viewer (which disables JavaScript and local storage), install the offline PWA once via Safari:
1. Serve `dist/` once on your local Wi-Fi (`npm run serve:dist`) or any static host and open it in Safari on your iPhone/iPad.
2. Tap Safari's **Share** icon (`□↑`) → **Add to Home Screen**.
3. The Service Worker caches the entire app on-device—from then on, launch it from your Home Screen **100% offline**, full-screen, and exempt from Safari's 7-day storage cleanup.

### Rebuilding from Source
```bash
npm run build
```
