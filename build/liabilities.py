"""Loans and liabilities of Wajid Sb: two source sheets read into tables and printed to one PDF with the originals.

Sources (supplied 26 Nov 2026): a printed "List of Liabilities" on PIHS letterhead, and a handwritten list
headed "Liabilities on PIHS". Amounts are as written; readings that are not certain are marked.
"""
import json, pathlib, shutil, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'build'))
from print_papers import handler  # noqa: E402

SRC = pathlib.Path('/home/claude/newdocs/liab')
OUT = pathlib.Path('/home/claude/dr_src/wajid-liabilities.pdf')

PRINTED = [  # name, payable, paid, pending (blank where the sheet is blank)
    ('Akhtar Jan (Waziristan)', 35_000_000, 30_980_000, 4_020_000),
    ('Syed Jan', None, 14_500_000, None),
    ('Afreen Khan (Farooqi)', None, 5_200_000, None),
    ('Waqas Ajmal', None, 8_795_000, None),
    ('Atta Ullah', None, 27_900_000, None),
    ('Babar Motors', None, 3_580_000, None),
    ('Omar Akbar', None, 4_015_000, None),
    ('Al-Khidmat', None, 6_350_000, None),
    ('Ashraf Ali', None, 5_900_000, None),
]
HAND = [  # name, as written, rupees (None if no amount or unclear), note
    ('Ex MNA Afreen Khan', 'Rs 7.5 crore', 75_000_000, 'A short note beside the amount is not legible.'),
    ('Malik Misbah', 'Rs 76 lakh', 7_600_000, ''),
    ('Waqas Ajmal', 'Rs 65 to 75 lakh', (6_500_000, 7_500_000), 'A range; the unit is read as lakh, like the other lines.'),
    ('Col Tufail', 'Rs 37 lakh', 3_700_000, ''),
    ('Iftikhar', 'Rs 1.75 crore', 17_500_000, ''),
    ('Umar and Ramez', 'No amount', None, ''),
    ('Naseer', 'Rs 4 crore', 40_000_000, 'Circled on the sheet.'),
    ('Shams and Madiha', 'No amount', None, ''),
    ('Haji Iqbal, tuition fee', 'No amount', None, ''),
]



def rs(v):
    if v is None: return ''
    return f'{v[0]:,.0f} to {v[1]:,.0f}' if isinstance(v, tuple) else f'{v:,.0f}'


def html():
    paid = sum(r[2] for r in PRINTED)
    lo = sum((r[2][0] if isinstance(r[2], tuple) else r[2]) for r in HAND if r[2])
    hi = sum((r[2][1] if isinstance(r[2], tuple) else r[2]) for r in HAND if r[2])
    rows1 = ''.join(f'<tr><td class="n">{i}</td><td>{n}</td><td class="r">{rs(a)}</td><td class="r">{rs(b)}</td><td class="r">{rs(c)}</td></tr>' for i, (n, a, b, c) in enumerate(PRINTED, 1))
    rows2 = ''.join(f'<tr><td class="n">{i}</td><td>{n}</td><td>{w}</td><td class="r">{rs(v)}</td><td class="x">{x}</td></tr>' for i, (n, w, v, x) in enumerate(HAND, 1))
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="assets/room.css"><style>
body{{background:#fff}} .ppage{{max-width:none;padding:0}}
.lt{{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}}
.lt th{{text-align:left;font-size:11.5px;font-weight:700;color:var(--ink3);padding:8px 10px;border-bottom:1.5px solid var(--ink)}}
.lt td{{padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}}
.lt .r{{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}} .lt th.r{{text-align:right}}
.lt .n{{width:28px;color:var(--ink3)}} .lt .x{{font-size:12px;color:var(--ink2)}}
.lt tfoot td{{font-weight:750;border-top:1.5px solid var(--ink);border-bottom:0}}
.src{{break-before:page}} .src img{{display:block;max-width:100%;max-height:235mm;margin:10px auto 0;border-radius:8px;border:1px solid var(--line)}}
</style></head><body class="print"><div class="ppage">
<header class="pph"><div class="ppm"><img src="assets/brand/pihs-seal-96.png" alt="" width="34" height="34"><span>Prime Institute of Health Sciences</span><img class="dao" src="assets/brand/dao-logo-light.png" alt="" height="22"></div>
<p class="ppk">Accounts and finance</p><h1>Loans and liabilities of Wajid Sb</h1><p class="ppl">Two lists supplied on 26 November 2026, read into tables. Amounts are in rupees as written on each sheet. The original sheets follow on the last two pages.</p></header>
<section class="kpis"><div class="kpi"><b class="num">9</b><span>Lenders on the printed list</span></div><div class="kpi"><b class="num">Rs {paid/1e6:.2f}M</b><span>Paid, printed list</span></div>
<div class="kpi red"><b class="num">Rs 4.02M</b><span>Pending, the only balance shown</span></div><div class="kpi"><b class="num">Rs {lo/1e6:.1f}M to {hi/1e6:.1f}M</b><span>Amounts stated on the handwritten list</span></div></section>
<section class="card full" style="margin-top:14px"><header class="ch"><h3>1. List of liabilities (printed sheet)</h3><span class="sub">Rupees</span></header>
<table class="lt"><thead><tr><th>#</th><th>Lender</th><th class="r">Payable</th><th class="r">Paid</th><th class="r">Pending</th></tr></thead><tbody>{rows1}</tbody>
<tfoot><tr><td></td><td>Total</td><td class="r">35,000,000</td><td class="r">{paid:,.0f}</td><td class="r">4,020,000</td></tr></tfoot></table>
<p class="fine">Only the first line shows an amount payable and pending; the other lines show the amount paid only. The paid column agrees to the sheet total of Rs 107,220,000.</p></section>
<section class="card full" style="margin-top:14px"><header class="ch"><h3>2. Liabilities on PIHS (handwritten list)</h3><span class="sub">Rupees</span></header>
<table class="lt"><thead><tr><th>#</th><th>Name</th><th>As written</th><th class="r">Rupees</th><th>Note</th></tr></thead><tbody>{rows2}</tbody>
<tfoot><tr><td></td><td colspan="2">Total of the amounts stated</td><td class="r">{lo:,.0f} to {hi:,.0f}</td><td></td></tr></tfoot></table>
<p class="fine">One crore is Rs 10M and one lakh is Rs 0.1M. Four names have no amount, so the total is incomplete. Waqas Ajmal's line is a range, so the total is a range. Afreen Khan and Waqas Ajmal appear on both lists.</p></section>
<section class="src"><h3 style="font-size:15px">Original sheet 1: List of liabilities</h3><img src="_liab/printed.jpg" alt="Printed list of liabilities"></section>
<section class="src"><h3 style="font-size:15px">Original sheet 2: Liabilities on PIHS</h3><img src="_liab/handwritten.jpg" alt="Handwritten list of liabilities"></section>
</div></body></html>'''


def main():
    tmp = ROOT / '_liab'
    tmp.mkdir(exist_ok=True)
    for f in ('printed.jpg', 'handwritten.jpg'):
        shutil.copy(SRC / f, tmp / f)
    (ROOT / '_liab.html').write_text(html())
    foot = '<div style="font:8px Inter,Arial;color:#888;width:100%;padding:0 13mm;display:flex;justify-content:space-between"><span>PIHS Data Room. Loans and liabilities of Wajid Sb</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>'
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page()
            pg.route('**/*', handler)
            pg.goto('http://room.test/_liab.html'); pg.wait_for_timeout(800)
            pg.pdf(path=str(OUT), format='A4', print_background=True, margin={'top': '12mm', 'bottom': '15mm', 'left': '13mm', 'right': '13mm'},
                   display_header_footer=True, header_template='<span></span>', footer_template=foot, scale=0.85)
            b.close()
    finally:
        (ROOT / '_liab.html').unlink(missing_ok=True); shutil.rmtree(tmp, ignore_errors=True)
    print('wrote', OUT)


if __name__ == '__main__':
    main()
