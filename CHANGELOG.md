# Changelog

## Pages 3, 4 and 5 locked (2026-12-17)

- `3.html`, `4.html`, `5.html`: all Presentation Studio content removed. Each page is now the same locked "Coming soon" page as `6.html`, with its own page number and active menu item.
- `index.html`: the three Presentation Studio items (3, 4, 5) now show as locked in the page menu and on the home grid, with a lock icon and "Coming soon". The footer and meta description now say pages 3 to 20 are locked.
- `README.md`: page list updated to match.
- The earlier Presentation Studio code stays in git history before commit `0662a2c`.

## 5.html — Presentation Studio TESTING (2026-12-14)

Added `5.html`: the TESTING version of THE COLOURS OF ASEAN – PRESENTATION STUDIO.
`1.html`, `3.html` and `4.html` were not changed.

New files:
- `5.html` — studio (12 slides per country, with Economy) plus a testing panel below the studio.
- `assets/data/presentation-test.js` — copy of the 4.html data, `demo:false, testing:true`.
- `assets/js/presentation-test.js`, `presentation-editor-test.js` — copies with storage keys `sea-atlas-deck-test:v3:` so TESTING edits do not overwrite 3.html or 4.html data.
- `assets/js/presentation-export-test.js` — PDF + Markdown + talking-script TXT/DOCX (one page per slide, bold gerund sentences, Calibri runs, `word/styles.xml`).
- `assets/js/presentation-testing.js` — dashboard, rubric estimate, language checks, Q&A, team table, Now I Can, vocabulary/grammar/pronunciation cards, all-country audit, TXT report download.
- `assets/css/presentation-test.css` — panel styles, status colours, responsive grid.

What the panel checks (statuses PASS / WARNING / FAIL / NOT TESTED / BLOCKED):
- Content: General Information, Geography, Holidays (2+), People, Economy (value+unit+year+source), References (https links, named organisations).
- Language: gerund sentences counted by role (subject/object), not by "-ing" alone; present continuous and adjective -ing excluded; duplicates removed. Shown as `Gerund sentences: X/5` and `ASEAN Vocabulary: X/8`.
- Rubric /10: Content 3, Language 2, Product 2, Presentation 2 (provisional — live delivery is not measured), Cooperation 1 (from the team table). System estimate and teacher adjustment are stored separately.
- Slides: word count per slide, images, smallest text size. Speaker script length is an estimate at ~130 wpm.
- Exports: "Test exports" builds real TXT and DOCX files and parses them (ZIP, `word/document.xml`, page breaks, bold runs). PDF stays WARNING until a human opens the print dialog output.

Tested in a real browser (2026-12-14):
- Vietnam deck loads, dashboard shows 21 modules, rubric estimate computed, 6 Q&A items built, vocabulary 24 rows, pronunciation 5 cards, grammar 16 topics.
- Export test: TXT PASS (12 script pages, UTF-8 clean), DOCX PASS (15,095 bytes, 12 page breaks). A downloaded DOCX opened in LibreOffice 26.2.7 and converted to a 13-page PDF with no repair prompt.
- Responsive: no horizontal overflow at 360, 390, 430, 768, 1024, 1280, 1440, 1920 px.
- Regression: `1.html`, `3.html`, `4.html` still load with no recorded JS error.
- Gerund logic unit check: 8/8 sample sentences classified correctly (5 valid, 3 excluded).

Still BLOCKED / human-only:
- Real speaking time and live pronunciation (the page cannot hear the group; pronunciation is self-assessment only).
- PDF print-dialog output (page breaks, fonts) needs a human opening the printed PDF.
- Slide overflow inside the canvas needs a check in Present mode.
- Grammar correctness of every sentence and unverified sources need teacher review.

## 5.html — PDF test + all-14 audit fixes (2026-12-14)

PDF (Vietnam, real file `out/vietnam-5-print.pdf`, 12,048,461 bytes):
- Produced by the TESTING exporter `printPDF('deck')` (stubbed `window.print`) and Chromium print-to-PDF emulation (`page.pdf`, preferCSSPageSize). This is an emulated print-to-PDF, not a human interaction with the print dialog.
- Parsed with PyMuPDF: 12 pages, every page 960x540 pt (13.333x7.5 in at @page size), 272-1402 chars per page, no blank pages. Page 12 is "Sources and references".
- Embedded font subsets include BeVietnamPro and Menlo; raw bytes contain the Fraunces/Archivo names. No span font name contains "Bold" in the slide PDF.
- Bold gerunds belong to the DOCX talking script, not the slide PDF: DOCX has 25 bold runs and 12 page breaks. The slide PDF itself was not changed.
- Pages 1, 3 and 12 were rendered to PNG and viewed: cover, Geography (with 331,338 km2 area) and References are complete on one page each.

All-14 audit fixes (TESTING data only; `1.html`, `3.html`, `4.html` untouched):
- Geography: added the sourced land-area figure with km2 unit and year to the Geography slide of every country (was only on "At a glance"). Figures copied from each deck's own At a glance slide.
- Gerunds and ASEAN vocabulary: added one "Speaking notes" box to the Field notes slide of every deck, with 5 valid gerund sentences (subject/object; continuous forms still excluded) and the missing ASEAN terms, using each deck's own capital, language, food and festival names. No new numbers were invented.
- Russia References: `ru-gov` URL changed from http to https (same official government.ru site).
- Flag-colour meanings: left as WARNING where no sourced source exists in the deck (spec requires meanings only "if source exists"); no unsourced meanings were added. Indonesia and Malaysia decks already mention the flag word.

- Gerund detector tightening: words that merely end in "ing" (king, manufacturing, banking) are no longer counted. Only known action verbs count, as subject or after enjoy/like verbs or a preposition. Sample check: Visiting/Learning/enjoy celebrating/Eating count; present continuous, "king" and adjective "interesting" do not. All 14 decks still show 5-6 valid gerunds.

Fixed `SeaTest` export in `assets/js/presentation-testing.js` (`analyzeCountry` pointed at the wrong function; external callers got a TypeError).

Re-test after fixes (real `analyzeCountry` in a Node harness, English text): every country now has gerunds 5-6/5, ASEAN vocabulary 8-10/8, km2 + year on Geography, and zero FAIL issues. Remaining WARNINGs are by design or human-only: 12 slides instead of 8-10 (Economy included), wordy slides, small body text, unverified sources, slide overflow (Present mode), real speaking time and pronunciation (BLOCKED).

- Vietnam PDF regenerated from current TESTING data (out/vietnam-5-print-current.pdf, 12 pages, no blanks, References on page 12). First pass found the Speaking notes box on Field notes clipped its last line; fixed by size 12 and box y592 h72 (bottom 664, above footer 668) for all 14 decks. Retest: full last sentence visible, exports TXT/DOCX still PASS.

## Earlier

See git history (`git log --oneline`) for the 3.html DOCX font fixes (`447af72`, `de31519`) and the 4.html DEMO build.
