# Build 03 review

M0 and M1 implemented. Next proposed gate is M2 Text Disassembly. No public deployment or advanced NLP runtime.

## Engineering correctness

CPython 3.12.14 regenerated the recorded examples. An initial replacement test allowed a reversed mapping to look like an unchanged copy. Added a source containing bot to distinguish the forms. Predictions and fixed assignments now originate from Python. Confirmed preserved source, literal replacement, empty input, Unicode, output and local backups. Corrected JSON module imports and resume on an empty history.

## Beginner suitability

Added a comparison of print(text) and print("text") with the edited sentence. The recording is explicitly separate. Workshop opens with a blank assignment. Challenges opens on a spacecraft transfer prompt. Assisted answers are separate and independent mastery is unavailable. A fixed form may reject other correct Python. Guided completion records reaching the last line, not comprehension. User text is ephemeral and switching lessons resets the sample.

## Mobile interaction

Inspected Chromium captures at [375](docs/375.png), [820](docs/820.png) and [1440](docs/1440.png). Stacked panels keep code legible on phones. The lesson strip scrolls to the current selection. Added a banner landmark after the first axe scan. Menu includes a dismissal control and Escape handling.

## Recorded verification

* npm test passed. Two Python tests and eight Playwright project tests across Chromium and WebKit on Linux. Temporary Debian shared libraries supported the local WebKit runner.
* All seven CSS viewport widths passed the overflow check in both engines. Axe reported no violations on the first laboratory view at 375 and 1440. Touch controls, pause/restart, replay, attempts, restore and offline reload passed.
* TypeScript and Vite production build passed. Main JS 79.24 kB gzip and CSS 2.38 kB gzip. Vite reports client directive warnings from Lucide modules in this client-only build.
* No physical iOS device, Safari installation, screen reader, field performance, user study, model benchmark or full accessibility audit. See TESTING.md for remaining release checks.

## M2 · Text Disassembly

* Engineering review covered all six new traces, CPython output formatting, half-open code point spans, punctuation, repeated text, offline resume and preservation of the first seven lesson IDs. Version 1 storage remains local.
* Teaching review separated list construction, reading from either end, slicing, joining and token rules. Printed predictions now come from captured Python output to preserve punctuation and quoting. Empty indexing explains the failure while empty slicing returns a list.
* Mobile review included touch interactions and Chromium screenshots at [375](docs/m2-375.png), [820](docs/m2-820.png) and [1440](docs/m2-1440.png). No physical device or screen reader tests.
* npm test passed with three Python tests, typecheck, production build and twelve Playwright project cases across Chromium and WebKit. The limited axe scans passed. Lucide client directive warnings remain.
* The language-aware comparison uses browser English rules and can vary by engine. No unrestricted code execution. Next proposed milestone is M3 Word Intelligence.
