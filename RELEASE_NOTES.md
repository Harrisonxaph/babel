# Babel release candidate

Build 03 · Catalogue 17 · M13 Final Qualification

Babel is a local-first Python and language engineering lab. The course starts with a single sentence, then moves through tokens, counts, patterns, vectors, classification, entities and model recordings. Document Workspace analyses authorised text on the device. Independent Engineering Academy checks short Python functions on examples and additional cases.

## M13 changes

- Added keyboard skip navigation, focus containment and restoration in the compact menu, and a shorter screen-reader status for the recorded Python stepper.
- Added offline status and update checking to Settings. A prepared update waits while an older Babel tab is open. Closing all Babel tabs and windows lets the next launch use the new build.
- Added application icons for installation and made bundled browser and Python licence notices available in Settings.
- Verified upgrade and failure recovery, version 1 and version 2 progress portability, local document retention, offline Python restart and network privacy.

## A first three-minute session

1. Open **Start Here → Open Word Laboratory**. Change Indie's name and look for the matching change in the edited text.
2. Step through the recorded Python. Before the last step, predict what Python will print. Try the prediction field or write the assignment in **Python Workshop**.
3. Open **Settings → Offline app** and check whether the core lessons are ready. Use **Export progress** to save your records. The Document Workspace has its own JSON export for original documents.

## Static hosting

Use Node 24, run `npm ci` and `npm run build`, and serve the complete `dist` directory at the root of one HTTPS origin. Serve `sw.js` with revalidation and preserve the files' content types, including `application/wasm` for optional Python. Missing assets should return an error so an incomplete cache cannot replace a working copy. A localhost preview supports browser verification without publishing the site. [Verification](TESTING.md)

For [Babel on GitHub Pages](https://harrisonxaph.github.io/babel/), run `npm run build:pages`. Publish the contents of `dist-pages` at the root of the `gh-pages` branch. GitHub serves that branch under `/babel/`, with the service worker and optional Python cache scoped to that path. The publication branch contains generated files, and changes to `main` need a new build and publication. To bring data from the private preview, export progress in Settings and documents in Document Workspace, then import both on the Pages site.

## Release boundaries

The regular lessons work without Python or model downloads. The optional Academy runtime uses about 13.2 MiB of local files and runs a defined Python subset. Model labs replay recorded inference or score text with exported classical model coefficients. Document findings follow fixed rules and can miss varied wording. PDF and DOCX remain outside the supported formats.

The release candidate has been tested in Chromium and WebKit on Linux. Physical iPhone and iPad Safari, Windows accessibility and full screen-reader walkthroughs are pending. The qualification record identifies the evidence for each release check. [Release qualification](RELEASE_QUALIFICATION.md)
