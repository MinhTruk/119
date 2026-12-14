# Changelog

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

## Earlier

See git history (`git log --oneline`) for the 3.html DOCX font fixes (`447af72`, `de31519`) and the 4.html DEMO build.
