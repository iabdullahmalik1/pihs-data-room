"""Stamp a version on the page's scripts and styles so browsers fetch the new ones after each publish."""
import re, time, pathlib
V = time.strftime('%Y%m%d%H%M')
R = pathlib.Path(__file__).resolve().parent.parent
def sub(path, pats):
    p = R / path; s = p.read_text()
    for a, b in pats: s = re.sub(a, b, s)
    p.write_text(s)
sub('index.html', [(r'assets/room\.css(\?v=\w+)?', f'assets/room.css?v={V}'), (r'assets/room\.js(\?v=\w+)?', f'assets/room.js?v={V}')])
sub('assets/room.js', [(r"'\./icons\.js(\?v=\w+)?'", f"'./icons.js?v={V}'"), (r"'\./viz\.js(\?v=\w+)?'", f"'./viz.js?v={V}'"), (r"'\./papers\.js(\?v=\w+)?'", f"'./papers.js?v={V}'")])
sub('assets/viz.js', [(r"'\./icons\.js(\?v=\w+)?'", f"'./icons.js?v={V}'"), (r"'\./brands\.js(\?v=\w+)?'", f"'./brands.js?v={V}'")])
sub('orgbuilder.html', [(r'assets/orgbuilder\.js(\?v=\w+)?', f'assets/orgbuilder.js?v={V}'), (r'assets/orgbuilder\.css(\?v=\w+)?', f'assets/orgbuilder.css?v={V}')])
sub('assets/orgbuilder.js', [(r"'\./icons\.js(\?v=\w+)?'", f"'./icons.js?v={V}'")])
print('stamped', V)
sub('org.html', [(r'assets/room\.css(\?v=\w+)?', f'assets/room.css?v={V}'), (r"assets/(icons|viz)\.js(\?v=\w+)?'", rf"assets/\1.js?v={V}'")])
sub('marketing/index.html', [(r'app\.js(\?v=\w+)?', f'app.js?v={V}')])
sub('marketing/app.js', [(r"assets/(icons|brands)\.js(\?v=\w+)?'", rf"assets/\1.js?v={V}'")])
