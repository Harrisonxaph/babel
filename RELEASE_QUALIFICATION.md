# M13 release qualification

**Status · Engineering release candidate.** Physical-device and screen-reader sign-off remains open. No public deployment or release tag was created.

## Scientific and educational review

| Area | Evidence reviewed | Interpretation boundary |
| --- | --- | --- |
| M1 · Word Laboratory | CPython traces and parity cases cover printed values, immutability, whitespace and Unicode. The lesson explains that Python counts code points. | A visible character can use several code points. Edited previews use browser operations. |
| M2 · Text Disassembly | CPython examples cover indexing, slicing and joining. Token evidence round-trips to original source offsets. | Whitespace and English word segmentation can disagree. |
| M3 · Word Intelligence | The trace follows loop iterations, conditions, dictionary updates and exit. Browser counts agree with Python on the fixtures and ties. | Word counts depend on the chosen splitting and case rules. |
| M4 · Cleaning Laboratory | CPython records calls and returns. Browser previews expose what stripping punctuation or stop words removes. | The rules can remove meaningful text, including negation. |
| M5 · Pattern Detective | CPython span checks and browser cases cover absent and ambiguous findings, punctuation and bounded input. | Shape and nearby cues are evidence for review. A pattern match alone cannot establish a fact. |
| M6 · Language Mathematics | Compare manual counts, products, norms and smoothed TF-IDF with reference values. Zero-length vectors have undefined cosine. | Term weighting depends on the document set. Count vectors lose order. |
| M7 · Document Classifier | Regenerate the fitted pipelines. Check source-family and duplicate isolation, vocabulary fit on training data, browser score parity and confusion counts. | Small fictional corpus. A model probability has no demonstrated calibration. Choosing a model using held-out results requires fresh data for a final estimate. |
| M8 · Entity Explorer | Reproduce spaCy annotations. Check exact coordinates, relations and discrepancies with the authored references. | Recorded outputs illustrate possible errors and do not measure general recognition accuracy. |
| M9 · Meaning Laboratory | Regenerate the pinned MiniLM vectors and compare similarity, ranking and negation examples. | Edited queries use word counts. A high cosine can pair sentences with conflicting claims. |
| M10 · Transformer Explorer | Regenerate the pinned BERT outputs, check offsets and probability mass, and reproduce a head intervention on a fixed prompt. | A weight shows mixing within a head. Attention alone cannot identify which input caused an answer. One intervention explains only the tested configuration. |
| M11 · Document Intelligence | Confirm explicit pay and location cues, Unicode offsets, source evidence, safe table export and missing fields. | Rules can miss variations and match ambiguous wording. No ranking or hiring decisions. |
| M12 · Independent Engineering | Real CPython checks test two tracks with extra cases. Compare alternate answers, partial passes and retained help or retry history. | Cases can be inspected in the app assets. Course evidence describes the checked task and does not constitute a credential. |

The beginner review followed a prediction, a manual step, a repair and an independent exercise. Labels distinguish recorded execution, live browser transformations and live optional CPython. The learner controls when to reveal help and when to move on.

## Production build and performance

A clean `npm ci` followed by the production build passed. The 19 core precache files total 326,120 bytes (318.5 KiB) when measured with gzip, within the 330 KiB budget. The main JavaScript accounts for 177,700 of those bytes. The five optional Python assets total 13,848,106 bytes before compression and sit outside the core precache.

The timing run uses a 390 × 844 CSS-pixel viewport, a fresh browser process and context per run, and a loopback preview server without throttling. Linux process-tree RSS samples include browser infrastructure and may count shared pages more than once. They measure this test environment's process memory. Device memory and network conditions require separate measurements. [Reproduce the measurements](TESTING.md)

Medians of three runs per engine on Debian 13 x86-64 with a two-CPU container quota.

| Engine | First screen | Core ready for offline use | Offline reopen | Python startup online | Python startup offline | Browser RSS before Python and sampled peak |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chromium 156.0.8078.79 | 2.07 s | 2.18 s | 0.64 s | 10.58 s | 6.21 s | 592 → 741 MiB |
| WebKit 27.2 | 0.56 s | 0.84 s | 0.69 s | 9.00 s | 6.15 s | 362 → 544 MiB |

The online measurement includes the runtime download over loopback and worker startup. The offline copy removes network access from that operation and still takes about six seconds to initialise in these tests.

## Verification results

- All 24 CPython tests passed, including regeneration of the two pinned model recordings. TypeScript and the production build passed.
- The 86-case full browser run passed 85 cases. The WebKit Academy scenario hit the overall test timeout during its second Python startup. All 12 focused cases passed on the final build, including that scenario with a longer overall test allowance and the existing application startup limit.
- Chromium and WebKit both upgraded a real M12 build from main commit `5a8fddf` after a deliberately interrupted precache. A separate Chromium run confirmed the update-ready message on a staged update between two builds with the M13 Settings view.
- Checked seven CSS viewport widths and scoped axe scans. The keyboard checks covered skip navigation, dialog boundaries, Escape and focus restoration, resize and the live execution message. The Chromium native accessibility tree exposed the named dialog and suppressed the main region while it was open. Physical screen-reader walkthroughs remain open.

## Privacy and licences

The application has no login, analytics or document upload endpoint. Browser checks compare network activity with the app origin and verify that typed code and pasted documents stay out of requests and progress backups. The workspace saves authorised originals separately in IndexedDB. The Academy sends editor text to a local worker and keeps drafts in memory. The worker's bounded exercise mode permits only supported grammar and calls. A progress export carries exercise metadata and historical assessment records. Keep both types of backup private.

The production build includes Babel's MIT text and generated text for the bundled React, React DOM and Scheduler MIT licences and Lucide ISC and Feather notices. The optional Pyodide distribution is pinned to 0.27.7 and ships alongside its MPL-2.0 and CPython licence texts. The Python authoring libraries are outside browser delivery. The browser redistribution for the model lessons consists of fixture data and exported small fitted coefficients. The spaCy pipeline is MIT and the pinned MiniLM and BERT checkpoints are Apache-2.0. Checkpoint weights stay in the authoring environment. [Technology and model register](TECHNOLOGY_REGISTER.md)

`npm audit` reported zero advisory matches in the JavaScript dependency lockfile at the time of review.

## Offline updates and recovery

| Situation | Recovery |
| --- | --- |
| Settings reports that an update is ready | Save any open document, finish or copy editor work, and close all Babel tabs and installed windows. Reopen Babel. Core progress and saved documents are read from local storage. |
| Update check fails or the connection drops | Keep using the installed build. Reconnect and retry from Settings. The candidate cache is installed before it can replace the active one. |
| The new app opens but offline files are missing | Open the production site while connected and wait for the offline status in Settings. Keep the same scheme, host and port for access to its saved records. |
| Optional Python is unavailable | Reconnect and enable Python from Challenges. Save the offline copy again if needed. Recorded lessons remain available through the core shell. |
| Progress cannot be read | Import a known good version 1 or version 2 progress export in Settings. Document Workspace originals are restored using its separate JSON import. |
| Storage is evicted or must be cleared | Export progress and workspace documents first if they are still accessible. Restore from those backups after reopening. Clearing site data can remove records and downloaded files. |

For an operator rollback, serve the prior build's complete static directory on the same origin. Keep a copy of that directory. Treat rollback as another service-worker update and verify local data before clearing any cache. Older builds may require an older backup format.

## Physical-device and assistive technology gate

| Pending check | Pass condition |
| --- | --- |
| iPhone Safari and Home Screen | Install the production build on an HTTPS test origin. Rotate at large text size, enter and repair Python, and verify keyboard and viewport clipping. Start and cancel optional Python. Measure three cold and cached launches and peak browser memory. Repeat after sleep or tab eviction and reopen offline. |
| iPad Pro Safari and Home Screen | Repeat in portrait, landscape and Split View. Verify the workspace evidence highlight, step controls, file picker, export and restart with the hardware keyboard. |
| VoiceOver on iPhone and iPad | Navigate by headings and landmarks. Confirm that the compact menu traps focus and returns it on close. Read a step announcement, use the variable history, edit Python and hear the result. Confirm the focus and status sequence without looking at the screen. |
| Windows Edge or Chrome with NVDA | Repeat the keyboard flow and check headings, code offsets, table navigation and download controls at standard and 200% zoom. |

Record device model, OS and browser version, dimensions and settings, measured startup and memory, any clipped controls, announcement order and recovery outcomes. Attach evidence before a production sign-off.
