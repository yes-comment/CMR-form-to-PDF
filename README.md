# CMR form to PDF

CMR international consignment note form that runs fully offline in your browser. Fill in the
form (UI in English, German or Hungarian), then generate a 4-page PDF (sender, consignee,
carrier + extra copy) ready for printing.

## Usage

1. Open `cmr.htm` in any modern browser — no internet connection or server needed.
2. Pick the UI language (English / Deutsch / Magyar) from the dropdown at the top right.
3. Fill in the CMR fields (1–24). Dates use the ISO format `yyyy-mm-dd`.
4. Click **Generate PDF**. The PDF contains four copies — for the sender, consignee,
   carrier, and one extra — each labelled trilingually (English / German / Hungarian).
   If a CMR number is entered, the file is named e.g. `CMR_AB123456.pdf`.

## Files

- `cmr.htm` — the form page (HTML/CSS; loads the scripts below)
- `cmr_files/ui.js` — UI logic: language selector (en/de/hu) and the Generate PDF button
- `cmr_files/jspdf.umd.min.js` — local jsPDF library used for PDF generation
- `cmr_files/basic.js` — draws the 24 CMR fields onto the four PDF pages
- `cmr_files/font.js` — embedded DejaVu Sans font subset so diacritics render correctly in the PDF
- `test/` — headless regression tests (`npm test`): layout audit of the generated PDF + UI smoke test
- `tsconfig.json` / `types.d.ts` — `npm run typecheck` runs `tsc --noEmit` over the app scripts

## Development

- `npm test` — runs the layout and UI tests (Node 18+, no dependencies)
- `npm run typecheck` — type-checks `cmr_files/*.js` (needs `npm install --no-save typescript`)
- CI (`.github/workflows/layout-test.yml`) runs both on pushes to `main` and pull requests

## Notes

- Everything is local: no CDN, no external requests, works with the browser offline.
- The HTML form is responsive and works on mobile, tablet and desktop.
