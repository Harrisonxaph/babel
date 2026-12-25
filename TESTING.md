# Verification

Use Node 24 and CPython 3.12 from the repository root.

```sh
npm ci
npx playwright install --with-deps chromium webkit
npm test
```

On Windows install Playwright browsers without the Linux dependency switch. Optional CHROME and WEBKIT environment variables select compatible executables. Set SHOTS=1 to refresh Chromium evidence in docs. Stop unrelated servers on port 4173 before testing. Tests run locally with no paid CI.

* Run python generate.py after reviewing author-owned scripts. Run python -m unittest to compare the entire generated fixture with the committed file, verify stdout, snapshots, unchanged inputs and edge cases.
* npm test also typechecks application sources, builds production assets, generates the offline worker and serves dist to Playwright. Use a fresh browser context to avoid a stale worker.
* Check both engines at 375, 390, 430, 768, 820, 1024 and 1440 CSS pixels for page overflow. Axe scans the first lab at 375 and 1440. Inspect screenshots for legibility, clipping and hierarchy. Exercise phone controls with touch, typed predictions, retries, repair, playback, reset, import, export and offline navigation.
* Manual release checks include keyboard order, VoiceOver, reduced motion, input zoom, virtual keyboard, orientation changes, small and large text, cold start, storage pressure, iOS installation and cache upgrades. Automated checks cannot establish physical-device performance or full accessibility conformance.

M2 adds a comparison against CPython for all six samples, code point offsets after emoji, repeated words, empty lists, punctuation, separators, selection across lessons, constrained implementation, offline resume and an axe check of the mobile Tokens lesson. SHOTS=1 also captures the new Split view at phone, tablet and desktop sizes.
