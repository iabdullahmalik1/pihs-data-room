# PIHS data room

Static data room for the PIHS board sittings of 26 and 28 November 2026. Prepared by DAO PropTech Consultants.

## What it shows
- Hero with the PIHS and DAO PropTech Consultants marks, and a side filter (both sides, PIHS, management side).
- Horizontal timeline: PIHS documents above the line, management side below, the two board sittings at the end.
- Documents: every document as a card, filtered by side, topic or text (titles and full text).
- Meetings: formal notes of 23 Nov (with the PIHS side) and 24 Nov (management working session).
- Grievances: every grievance from both meetings, grouped by the side that raised it, linked to evidence.
- Document page (`#/v/<id>`): a visual summary, the document's structure (files, sections, sheets, pages) and search inside it.
- Original viewer (`#/d/<id>`): PDF and sheet viewers with find, zoom and download.

## Build
1. `python3 build/meetings.py` writes `data/meetings.json` (notes content).
2. `python3 build/notes_pdf.py` renders the two notes as A4 board papers into the import folder.
3. `python3 build/visuals.py` writes `data/visuals.json` (visual summary per document).
4. `python3 build/build.py` imports files (spreadsheets are sanitised), converts, OCRs and writes `data/manifest.json` and `data/search.json`.

To add a document: add it to `NEW_DOCS` and `MEETING_SET` in `build/catalog.py`, add its visual in `build/visuals.py`, rebuild.

## Privacy
Spreadsheets have IBAN, CNIC, phone and account numbers masked to the last four. Employment contracts, CVs, admission letters, incorporation and tax certificates are not in the room. GitHub Pages on a private repository is still public to anyone with the link.
