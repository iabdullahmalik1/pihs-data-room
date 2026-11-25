# PIHS data room

A static, single-page data room for the Prime Institute of Health Sciences (PIHS) board discussions. It holds the accounts, statements, records and proposals from both parties: **PIHS** and **Fawad & Talha** (management side and N Capital).

Open `index.html` through any static web host. There is no server code and no login yet.

## What it does

| Feature | How |
|---|---|
| Timeline | Every document on one date line, PIHS on the left, Fawad & Talha on the right |
| Parties | The two sides in columns, grouped by kind of document |
| Topics | Revenue, budget, rent, owner accounts, cash, books, payroll, students, governance, grievances, corporate. Each topic lists the exact pages and sheets on that subject |
| Revenue by year | Audited revenue FY 2022-23 to FY 2025-26 next to the FY 2025-26 management accounts. Each bar opens its source page |
| Search | `Cmd/Ctrl + K` or `/`. Searches titles, section names and the full text of every page and sheet, including scanned pages (text recognised with Tesseract) |
| PDF viewer | Continuous pages, thumbnails, sections, find in document, zoom buttons, trackpad and touch pinch zoom, double tap zoom, full screen, page links |
| Sheet viewer | Every visible sheet of each workbook, sticky headers, find in sheet, cell inspector, zoom, handles 18,000-row journals |
| Download | Every original file (PDF, Word, Excel); Word files are also shown as PDF for reading |
| Deep links | `#/d/<doc-id>?f=<file>&p=<page>` or `&s=<sheet name>` opens a document at that page or sheet; the address updates as you read, so a copied link returns to the same place |
| Meeting mode | On by default. Hides documents marked internal so they do not appear on a shared screen. This is a display setting, not access control |

## Layout

```
index.html            the app shell
assets/               app.js, app.css, icons.js, favicon
vendor/pdfjs/         pdf.js 4.10.38 (Apache 2.0)
files/<doc-id>/       original files, as downloaded by users
derived/<doc-id>/     generated: searchable PDFs, Word-to-PDF copies, sheet JSON, thumbnails
data/manifest.json    generated: every document, file, section and topic
data/search.json      generated: full text by page and sheet
build/catalog.py      the catalog you edit
build/build.py        builds derived/ and data/
build/sanitize.py     masks personal identifiers in spreadsheets
```

## Add or change a document

1. Put the file in `files/<doc-id>/`. For a spreadsheet, run it through the sanitiser first:
   `python3 build/sanitize.py in.xlsx "files/<doc-id>/Name.xlsx"`
2. Add an entry to `DOCS` in `build/catalog.py`: id, party (`pihs` or `ft`), title, kind, date, access (`board`, `restricted` or `internal`), a one-line summary, topics, files and sections. Set `'ocr': True` for scanned PDFs.
3. Run `python3 build/build.py`. It converts, recognises text, renders thumbnails and rewrites the manifest and search index.
4. Commit everything, including `derived/` and `data/`.

Build needs poppler (`pdftotext`, `pdftoppm`), `qpdf`, `tesseract`, LibreOffice (`soffice`) and the Python packages `openpyxl` and `pillow`.

Collections (payroll, journals, daily cash) take every file in their folder, so a new month is added by dropping the file in and rebuilding.

## Privacy

- Spreadsheets are published with IBANs, CNIC numbers, phone numbers and account numbers masked to their last four characters (`build/sanitize.py`).
- Individual employment contracts, staff CVs and student admission letters found in Drive were left out.
- `robots.txt` and the page meta tags ask search engines not to index the site.
- The repository is private, but a GitHub Pages site is public to anyone with the link unless the account is on GitHub Enterprise with private Pages. Until the email verification layer is added, share the link only with people who may see every document, and keep internal documents out of any copy that is shown to the other party.

## Sources in this version (25 Nov 2026)

- From Fawad & Talha: FY 2025-26 annual accounts (PDF, Word, workbook), Wajid Sb drawings and loan statement, JE/TB working A_3, N Capital performance review and advisory strategy.
- From the PIHS Drive: audited statements FY 2024 to FY 2026, company profile, SECP and FBR certificates, affiliations, HR policy manual, scholarship policy, hostel notice, payroll (Oct 2025 to Oct 2026), monthly journals (Oct 2025 to Jul 2026), daily cash registers, refund cases, pending salaries, hostel loan, trial balance dashboard.
- JD's own: working session record of 24 Nov 2026 and the H-15 alternative use analysis (both internal).
