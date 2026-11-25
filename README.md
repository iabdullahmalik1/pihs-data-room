# PIHS Board Room

Static board room for the PIHS sittings of 26 and 28 November 2026. Prepared by DAO PropTech Consultants.

## Structure
Each part of the room is its own horizon, in this order:
1. Agenda (first draft, two sittings, pre-reads and missing documents)
2. Meetings: notes of 23 Nov (discussion with the PIHS side) and 24 Nov (management side only)
3. Grievances: matrix by subject and side, and a filterable register; no next steps
4. What went well and what went wrong
5. Organisation chart, missing resources and payroll
6. Financial analysis: benchmarks, spends, revenue and costs, gaps, levers and private valuation
7. Forecasts: FY 2026-27 with increased rent and FY 2027-28 with full rent, in Conservative, Base and Target scenarios
8. Key financial points, each with a proposal
9. Proposals, options and decision gates
10. Documents: timeline and cards for the documents supplied in chat only, plus links to systems (website, admissions, ERP, student portal, LMS, CRM)

Each paper also prints as an A4 PDF (`index.html?print=<id>`) and is listed as a board paper.

## Build
1. `python3 -I build/meetings.py` writes `data/meetings.json`.
2. `python3 -I build/papers.py` writes `data/papers.json` from `build/model.py`.
3. `python3 -I build/visuals.py` writes `data/visuals.json`.
4. `python3 -I build/print_papers.py` prints each paper to PDF for import.
5. `python3 -I build/build.py` imports, sanitises, OCRs and writes `data/manifest.json` and `data/search.json`.

Delete `files/<id>` and `derived/<id>` before rebuilding a changed document.

## Links
System links live in `data/links.json`. ERP, student portal, LMS and admissions CRM are placeholders until their addresses are supplied.

## Privacy
Notes attribute by side and role only. Spreadsheets have IBAN, CNIC, phone and account numbers masked to the last four. Employment contracts, CVs, admission letters and documents taken from Drive are not in the room. GitHub Pages on a private repository is still public to anyone with the link.
