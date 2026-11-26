# PIHS Data Room

A general data room for the Prime Institute of Health Sciences, used by the PIHS side and by DAO PropTech Consultants. Static site, no framework.

## Structure
- Home: document categories, the board meeting of 26 November 2026, a timeline of events and links to systems.
- Categories: Board papers, Meetings, Accounts and finance, Budget, People and payroll, Premises and lease, Management reports.
- Board meeting (`#/board`): an agenda table that opens from any page, and nine sections, each with its visuals, a PDF and its documents:
  1. Agenda
  2. Timeline of events
  3. Grievances, by side
  4. What worked
  5. What did not work
  6. People and payroll: organisation, payroll by department, open posts, salary bands, new inductions
  7. Financial accounts FY 2025-26
  8. Budget FY 2026-27
  9. Premises and rent: how the space is shared, rent by year, rent per sq ft against nearby buildings, the medical college lease, rent paid and rent as a share of revenue
- Document page (`#/v/<id>`) and viewer (`#/d/<id>`) for every document.

## Build
1. `python3 -I build/meetings.py` writes `data/meetings.json`.
2. `python3 -I build/board.py` writes `data/board.json` (categories, events, agenda and section content).
3. `python3 -I build/print_papers.py [ids]` prints each board section and the meeting notes to A4 PDF (`index.html?print=board-<section>`).
4. `python3 -I build/build.py` imports, sanitises, OCRs and writes `data/manifest.json` and `data/search.json`.

5. `python3 -I build/stamp.py` stamps a version on scripts and styles so browsers load the latest.

Delete `files/<id>` and `derived/<id>` before rebuilding a changed document.

## Links
System links live in `data/links.json`. ERP, student portal, LMS and admissions CRM are placeholders until their addresses are supplied.

## Privacy
Notes attribute by side and role only. Spreadsheets have IBAN, CNIC, mobile and account numbers masked to the last four; scanned documents are masked before import. Employment contracts, CVs, admission letters and documents taken from Drive are not in the room. GitHub Pages on a private repository is still public to anyone with the link.
