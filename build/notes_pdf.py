"""Render the two meeting notes as A4 board papers (PDF) from data/meetings.json.
Output goes to /home/claude/dr_src/notes-23nov.pdf and notes-24nov.pdf, which build.py imports."""
import base64, html, json, os, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'build'))
import catalog as C  # noqa: E402

DATA = json.loads((ROOT / 'data' / 'meetings.json').read_text())
TITLES = {d['id']: d['title'] for d in C.DOCS}
OUT = pathlib.Path('/home/claude/dr_src')
e = html.escape


def b64(p):
    return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()


SEAL = b64(ROOT / 'assets/brand/pihs-seal-96.png')
DAO = b64(ROOT / 'assets/brand/dao-logo-dark.png')
MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def long_date(iso):
    y, m, d = map(int, iso.split('-'))
    import datetime
    wd = datetime.date(y, m, d).strftime('%A')
    return f'{wd} {d} {MONTH[m - 1]} {y}'


CSS = """
@page { size: A4; margin: 16mm 16mm 18mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --ink:#16121f; --ink2:#3f3a4a; --mute:#6f6a7a; --line:#e6e2ec; --soft:#f6f4f9; --pihs:#452974; --pihs-s:#efeaf7;
  --gold:#8a6a00; --gold-s:#fbf4d8; --mt:#0b6f86; --mt-s:#e3f5f6; }
html { font-family: Inter, -apple-system, sans-serif; color: var(--ink); font-size: 9.6pt; line-height: 1.5;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; font-feature-settings: "tnum" 1, "cv11" 1; }
.band { display: flex; align-items: center; justify-content: space-between; padding-bottom: 9pt; border-bottom: 1.4pt solid var(--pihs); }
.band .l { display: flex; align-items: center; gap: 9pt; }
.band .l img { width: 30pt; height: 30pt; }
.band .l b { display: block; font-size: 10.5pt; letter-spacing: -.01em; }
.band .l span { font-size: 8pt; color: var(--mute); }
.band .r { text-align: right; font-size: 7pt; color: var(--mute); }
.band .r img { height: 19pt; display: block; margin: 2pt 0 0 auto; }
h1 { font-size: 23pt; line-height: 1.12; letter-spacing: -.025em; font-weight: 720; margin: 18pt 0 3pt; text-wrap: balance; }
.sub { font-size: 10.5pt; color: var(--ink2); }
.meta { display: grid; grid-template-columns: 26mm 1fr; gap: 0; margin: 13pt 0 6pt; background: var(--soft); border-radius: 9pt; padding: 7pt 12pt; }
.meta dt, .meta dd { padding: 4pt 0; border-bottom: .6pt solid var(--line); font-size: 9pt; }
.meta dt { color: var(--mute); font-weight: 600; }
.meta dt:nth-last-of-type(1), .meta dd:last-child { border-bottom: 0; }
h2 { display: flex; align-items: center; gap: 8pt; font-size: 13pt; letter-spacing: -.015em; font-weight: 700; margin: 18pt 0 7pt; break-after: avoid; }
h2 i { font-style: normal; width: 18pt; height: 18pt; border-radius: 50%; background: var(--pihs); color: #fff; font-size: 8.5pt; display: inline-grid; place-items: center; flex: none; }
h3 { font-size: 10.4pt; font-weight: 680; margin: 10pt 0 3pt; break-after: avoid; display: flex; align-items: baseline; gap: 7pt; }
h3 .no { color: var(--pihs); font-weight: 700; min-width: 20pt; }
.matter { break-inside: avoid-page; }
ol.paras { list-style: none; padding-left: 27pt; }
ol.paras li { position: relative; margin: 0 0 3.5pt; color: var(--ink2); text-wrap: pretty; }
ol.paras li span.n { position: absolute; left: -27pt; color: var(--mute); font-size: 8.2pt; top: .6pt; }
.ev { margin: 2pt 0 0 27pt; font-size: 7.8pt; color: var(--pihs); font-weight: 600; }
table { width: 100%; border-collapse: collapse; font-size: 8.8pt; }
th { text-align: left; font-size: 7.6pt; font-weight: 650; color: var(--mute); padding: 5pt 6pt; border-bottom: 1pt solid var(--ink); }
td { padding: 5.5pt 6pt; border-bottom: .6pt solid var(--line); vertical-align: top; }
tr { break-inside: avoid; }
td.id { color: var(--pihs); font-weight: 700; white-space: nowrap; width: 12mm; }
td.doc { color: var(--ink2); width: 44mm; font-size: 8pt; }
.pill { display: inline-block; white-space: nowrap; font-size: 7.4pt; font-weight: 650; padding: 1.5pt 7pt; border-radius: 20pt; }
.pill.pihs { background: var(--pihs-s); color: var(--pihs); }
.pill.sh { background: var(--gold-s); color: var(--gold); }
.pill.mt { background: var(--mt-s); color: var(--mt); }
td.who { width: 33mm; }
td.when { width: 30mm; white-space: nowrap; color: var(--ink2); }
ul.conf { padding-left: 13pt; color: var(--ink2); }
ul.conf li { margin-bottom: 3pt; }
.close { margin-top: 16pt; padding: 9pt 12pt; border-radius: 9pt; background: var(--pihs-s); color: var(--pihs); font-size: 8.6pt; break-inside: avoid; }
"""


def render(m):
    sides = DATA['sides']
    rows_g = ''.join(
        f'<tr><td class="id">G{i:02d}</td><td>{e(g["t"])}</td><td class="who"><span class="pill {g["by"]}">{e(sides[g["by"]])}</span></td>'
        f'<td class="doc">{e(TITLES.get(g["doc"], "")) if g.get("doc") else "Raised in discussion"}</td></tr>'
        for i, g in enumerate(m['grievances'], 1))
    rows_a = ''.join(
        f'<tr><td class="id">A{i:02d}</td><td>{e(a["t"])}</td><td class="who">{e(a["own"])}</td><td class="when">{e(a["when"])}</td></tr>'
        for i, a in enumerate(m['agreed'], 1))
    matters = ''
    for k, mt in enumerate(m['matters'], 1):
        ps = ''.join(f'<li><span class="n">{k}.{j}</span>{e(p)}</li>' for j, p in enumerate(mt['p'], 1))
        ev = f'<div class="ev">Evidence: {e(TITLES[mt["doc"]])}</div>' if mt.get('doc') else ''
        matters += f'<div class="matter"><h3><span class="no">{k}</span>{e(mt["h"])}</h3><ol class="paras">{ps}</ol>{ev}</div>'
    conf = ''.join(f'<li>{e(c)}</li>' for c in m['confirm'])
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{e(m['title'])}</title><style>{CSS}</style></head><body>
<div class="band"><div class="l"><img src="{SEAL}" alt=""><div><b>Prime Institute of Health Sciences</b><span>Board papers, November 2026</span></div></div>
<div class="r">Prepared by<img src="{DAO}" alt="DAO PropTech Consultants"></div></div>
<h1>Meeting notes: {e(m['short'].lower() if False else m['short'])}</h1>
<div class="sub">{long_date(m['date'])}, {e(m['venue'])}</div>
<dl class="meta"><dt>Format</dt><dd>{e(m['format'])}</dd><dt>Present</dt><dd>{e(m['present'])}</dd><dt>Purpose</dt><dd>{e(m['purpose'])}</dd>
<dt>Record</dt><dd>Points are recorded by subject and attributed by side. No statement is attributed to an individual.</dd></dl>
<h2><i>1</i>Matters discussed</h2>{matters}
<h2><i>2</i>Grievance register</h2>
<table><thead><tr><th>Ref</th><th>Grievance</th><th>Raised by</th><th>Document</th></tr></thead><tbody>{rows_g}</tbody></table>
<h2><i>3</i>Actions agreed</h2>
<table><thead><tr><th>Ref</th><th>Action</th><th>Owner</th><th>By</th></tr></thead><tbody>{rows_a}</tbody></table>
<h2><i>4</i>To be confirmed</h2><ul class="conf">{conf}</ul>
<div class="close">These notes are a record of discussion for the PIHS board sittings of 26 and 28 November 2026. Figures are taken from the documents named. Corrections should be sent before the next sitting so they can be recorded.</div>
</body></html>"""


def main():
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        for m in DATA['meetings']:
            h = render(m)
            (OUT / f"{m['id']}.html").write_text(h)
            pg.set_content(h, wait_until='load')
            foot = (f'<div style="width:100%;font-family:Inter,sans-serif;font-size:7pt;color:#8a8594;padding:0 16mm;display:flex;justify-content:space-between">'
                    f'<span>PIHS board papers. {e(m["title"].split(": ", 1)[0])}, {long_date(m["date"]).split(" ", 1)[1]}</span>'
                    f'<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>')
            pg.pdf(path=str(OUT / f"{m['id']}.pdf"), format='A4', print_background=True, display_header_footer=True,
                   header_template='<span></span>', footer_template=foot,
                   margin={'top': '16mm', 'bottom': '18mm', 'left': '16mm', 'right': '16mm'})
            print('wrote', m['id'])
        b.close()


if __name__ == '__main__':
    main()
