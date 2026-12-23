"""Print every board paper and both meeting notes to A4 PDF through the site's own renderer
(index.html?print=<id>), so the PDFs and the web pages share one design. Output: /home/claude/dr_src/<id>.pdf"""
import json, mimetypes, os, pathlib, sys, urllib.parse
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path('/home/claude/work/prn')
mimetypes.add_type('text/javascript', '.mjs'); mimetypes.add_type('application/json', '.json'); mimetypes.add_type('image/webp', '.webp')


def handler(route):
    u = urllib.parse.urlparse(route.request.url)
    if u.netloc != 'room.test':
        return route.abort()
    p = urllib.parse.unquote(u.path.lstrip('/')) or 'index.html'
    f = ROOT / p
    if not f.is_file():
        return route.fulfill(status=404, body='not found')
    route.fulfill(status=200, body=f.read_bytes(), headers={'content-type': mimetypes.guess_type(str(f))[0] or 'application/octet-stream'})


def jobs():
    board = json.loads((ROOT / 'data' / 'board.json').read_text())
    sit = {x['id']: x for x in board.get('sittings', [])}
    mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    def lab(x):
        st = sit.get(x.get('sit', 's1'), {'n': 'Sitting I', 'date': '2026-11-26'}); y, m, d = st['date'].split('-')
        head = f"Board meeting, {st['n']}, {int(d)} {mon[int(m) - 1]} {y}."
        return f"{head} Agenda item {x['n']}: {x['nav']}" if x['n'] else f"{head} Agenda"
    out = [(f"board-{x['id']}", lab(x)) for x in board['sections']]
    ml = {'11': 'November', '12': 'December'}
    out += [(m['id'], f"Meeting notes, {int(m['date'][8:])} {ml[m['date'][5:7]]} 2026") for m in json.loads((ROOT / 'data' / 'meetings.json').read_text())['meetings']]
    return out


def main(only=None):
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = b.new_page(viewport={'width': 900, 'height': 1200})
        pg.emulate_media(color_scheme='light')
        pg.route('**/*', handler)
        pg.on('pageerror', lambda e: print('PAGEERROR', e))
        for pid, label in jobs():
            if only and pid not in only:
                continue
            pg.goto(f"http://room.test/index.html?print={pid}", wait_until='load')
            pg.wait_for_function('window.__ready === true', timeout=20000)
            pg.wait_for_timeout(300)
            foot = ('<div style="width:100%;font-family:Inter,sans-serif;font-size:7.5pt;color:#8a8594;padding:0 14mm;display:flex;justify-content:space-between">'
                    f"<span>PIHS Data Room. {label}</span>"
                    '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>')
            pg.pdf(path=str(OUT / f"{pid}.pdf"), format='A4', print_background=True, display_header_footer=True,
                   header_template='<span></span>', footer_template=foot, scale={'notes-4dec': .67, 'notes-21dec': .62, 'notes-30nov': .67}.get(pid, .74),
                   margin={'top': '12mm', 'bottom': '15mm', 'left': '13mm', 'right': '13mm'})
            print('printed', pid)
        b.close()


if __name__ == '__main__':
    main(sys.argv[1:] or None)
