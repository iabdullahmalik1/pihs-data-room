"""Build the PIHS data room: derived views, search index and manifest.

  python3 build/build.py            build everything that is missing or out of date
  python3 build/build.py --force    rebuild all derived files

Inputs : build/catalog.py and the original files in files/<doc-id>/
Outputs: derived/<doc-id>/ (viewable PDFs, sheet JSON, thumbnails), data/manifest.json, data/search.json
Needs  : poppler (pdftotext, pdftoppm), qpdf, tesseract, libreoffice, python packages openpyxl and pillow
"""
import datetime as dt, hashlib, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'build'))
import catalog as C
from sanitize import sanitize

FORCE = '--force' in sys.argv
FILES, DERIVED, DATA = (os.path.join(ROOT, d) for d in ('files', 'derived', 'data'))
for d in (FILES, DERIVED, DATA):
    os.makedirs(d, exist_ok=True)


def run(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, **k)


def stale(out, *ins):
    return FORCE or not os.path.exists(out) or any(os.path.getmtime(i) > os.path.getmtime(out) for i in ins)


def url(p):
    return os.path.relpath(p, ROOT).replace(os.sep, '/')


def human(n):
    for u in ('B', 'KB', 'MB'):
        if n < 1024 or u == 'MB':
            return f'{n:.0f} {u}' if u == 'B' else f'{n / 1:.1f} {u}'
        n /= 1024


# ------------------------------------------------------------------ 1. import originals (one time)
for dest, src in C.IMPORT.items():
    d = os.path.join(FILES, dest); s = os.path.join(C.IMPORT_ROOT, src)
    if os.path.exists(d) or not os.path.exists(s):
        continue
    os.makedirs(os.path.dirname(d), exist_ok=True)
    if d.endswith('.xlsx'):
        sanitize(s, d)
    else:
        shutil.copy2(s, d)
    print('imported', dest)

# ------------------------------------------------------------------ 2. text and views
def clean(t):
    t = t.replace('\x0c', ' ')
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n\s*\n+', '\n', t)
    return t.strip()


def pdf_pages(path):
    out = run('pdfinfo', path).stdout.decode('utf-8', 'ignore')
    return int(re.search(r'Pages:\s+(\d+)', out).group(1))


def pdf_text(path, n):
    return [clean(run('pdftotext', '-f', str(p), '-l', str(p), '-layout', path, '-').stdout.decode('utf-8', 'ignore')) for p in range(1, n + 1)]


def ocr_pdf(src, outdir):
    """Searchable PDF with a recognised text layer; returns (pdf path, [page text])."""
    pdf = os.path.join(outdir, 'searchable.pdf')
    if stale(pdf, src):
        tmp = os.path.join(outdir, 'ocr-tmp'); shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
        run('pdftoppm', '-r', '200', '-png', src, os.path.join(tmp, 'p'))
        imgs = sorted(f for f in os.listdir(tmp) if f.endswith('.png'))
        parts = []
        for i, f in enumerate(imgs, 1):
            base = os.path.join(tmp, f'o-{i:03d}')
            run('tesseract', os.path.join(tmp, f), base, '--dpi', '200', '-l', 'eng', '--psm', '3',
                '-c', 'textonly_pdf=1', 'pdf', 'txt')
            shutil.copy(base + '.txt', os.path.join(outdir, f'ocr-p{i}.txt'))
            parts.append(base + '.pdf')
        # invisible text layer laid over the original scan, so the file stays the size of the original
        textonly = os.path.join(tmp, 'text.pdf')
        run('qpdf', '--empty', '--pages', *parts, '--', textonly)
        run('qpdf', src, '--overlay', textonly, '--', pdf)
        shutil.rmtree(tmp)
    n = pdf_pages(pdf)
    txt = [clean(open(os.path.join(outdir, f'ocr-p{i}.txt'), encoding='utf-8', errors='ignore').read()) for i in range(1, n + 1)]
    return pdf, txt


def docx_pdf(src, outdir):
    out = os.path.join(outdir, os.path.splitext(os.path.basename(src))[0] + '.pdf')
    if stale(out, src):
        run('soffice', '--headless', '--convert-to', 'pdf', '--outdir', outdir, src, timeout=300)
    return out


def thumb_pdf(pdf, out):
    if stale(out, pdf):
        base = out[:-5]
        run('pdftoppm', '-f', '1', '-l', '1', '-scale-to-x', '640', '-scale-to-y', '-1', '-png', pdf, base)
        from PIL import Image
        png = [f for f in os.listdir(os.path.dirname(out)) if f.startswith(os.path.basename(base)) and f.endswith('.png')][0]
        p = os.path.join(os.path.dirname(out), png)
        Image.open(p).convert('RGB').save(out, 'WEBP', quality=78, method=6); os.remove(p)


# --------------------------- spreadsheets
def fmt_num(v, nf):
    if isinstance(v, bool):
        return 'TRUE' if v else 'FALSE'
    nf = nf or 'General'
    if '%' in nf:
        d = len(re.search(r'0(?:\.(0+))?%', nf).group(1) or '') if re.search(r'0(?:\.(0+))?%', nf) else 0
        return f'{v * 100:.{d}f}%'
    m = re.search(r'\.(0+)', nf.split(';')[0])
    dec = len(m.group(1)) if m else (0 if float(v).is_integer() else 2)
    if nf == 'General' and not float(v).is_integer():
        dec = min(2, len(repr(v).split('.')[-1]))
    comma = ',' in nf or abs(v) >= 1000
    s = f'{abs(v):,.{dec}f}' if comma else f'{abs(v):.{dec}f}'
    if v < 0:
        s = f'({s})' if '(' in nf else '-' + s
    return s


def cell_str(c):
    v = c.value
    if v is None:
        return ''
    if isinstance(v, (dt.datetime, dt.date)):
        if isinstance(v, dt.datetime) and (v.hour or v.minute) and v.year < 1901:
            return v.strftime('%H:%M')
        return v.strftime('%d %b %Y')
    if isinstance(v, dt.time):
        return v.strftime('%H:%M')
    if isinstance(v, (int, float)):
        try:
            return fmt_num(v, c.number_format)
        except Exception:
            return str(v)
    s = str(v)
    if s.startswith('#') and s.endswith(('!', '?', 'A')):
        return s
    return s.strip()


def sheet_json(src, outdir):
    """One JSON per visible sheet: {name, rows, cols, widths, data}. Returns the sheet list with text."""
    import openpyxl
    meta_path = os.path.join(outdir, 'sheets.json')
    if not stale(meta_path, src):
        meta = json.load(open(meta_path))
        for s in meta:
            s['text'] = open(os.path.join(outdir, s['file'].replace('.json', '.txt')), encoding='utf-8').read()
        return meta
    os.makedirs(outdir, exist_ok=True)
    wb = openpyxl.load_workbook(src, data_only=True)
    meta = []
    for k, ws in enumerate(wb.worksheets):
        if ws.sheet_state != 'visible':
            continue
        rows = []
        for r in ws.iter_rows():
            rows.append([cell_str(c) for c in r])
        # trim empty rows and columns
        while rows and not any(rows[-1]):
            rows.pop()
        ncol = max((max((i + 1 for i, v in enumerate(r) if v), default=0) for r in rows), default=0)
        rows = [r[:ncol] + [''] * (ncol - len(r[:ncol])) for r in rows]
        if not rows or ncol == 0:
            continue
        widths = []
        for j in range(ncol):
            letter = openpyxl.utils.get_column_letter(j + 1)
            dim = ws.column_dimensions.get(letter)
            lens = sorted(len(r[j]) for r in rows[:3000] if r[j])
            longest = lens[int(len(lens) * .9)] if len(lens) > 3 else max(lens, default=0)  # ignore title rows
            w = dim.width if dim is not None and dim.width and dim.customWidth else None
            content = int(min(max(longest, 4), 40) * 7.3 + 20)
            px = max(int(w * 7.2), min(content, 260)) if w else content
            widths.append(max(56, min(px, 420)))
        name = f's{k}.json'
        json.dump({'name': ws.title, 'rows': len(rows), 'cols': ncol, 'widths': widths, 'data': rows},
                  open(os.path.join(outdir, name), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        # search text: unique non-empty cell strings in reading order
        seen, parts = set(), []
        for r in rows:
            for v in r:
                if v and v not in seen:
                    seen.add(v); parts.append(v)
        text = ' · '.join(parts)
        open(os.path.join(outdir, name.replace('.json', '.txt')), 'w', encoding='utf-8').write(text)
        meta.append({'name': ws.title, 'rows': len(rows), 'cols': ncol, 'file': name, 'text': text})
    json.dump([{k: v for k, v in s.items() if k != 'text'} for s in meta], open(meta_path, 'w'))
    return meta


def thumb_sheet(sheet_file, out):
    """A small picture of the first rows of a sheet, for the document card."""
    if not stale(out, sheet_file):
        return
    from PIL import Image, ImageDraw, ImageFont
    d = json.load(open(sheet_file))
    W, H, rh = 640, 400, 26
    img = Image.new('RGB', (W, H), (255, 255, 255)); g = ImageDraw.Draw(img)
    try:
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
        fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
    except OSError:
        f = fb = ImageFont.load_default()
    widths = d['widths']; x0 = 34
    g.rectangle([0, 0, W, rh], fill=(244, 244, 247)); g.rectangle([0, 0, x0, H], fill=(244, 244, 247))
    x = x0
    for j, w in enumerate(widths):
        if x > W: break
        g.text((x + 6, 6), chr(65 + j) if j < 26 else '', font=f, fill=(120, 120, 128))
        g.line([x, 0, x, H], fill=(228, 228, 233)); x += min(w, 220)
    first = next((i for i, r in enumerate(d['data']) if sum(1 for v in r if v) >= 2), 0)
    for i, r in enumerate(d['data'][first:first + 14]):
        y = rh * (i + 1)
        g.line([0, y, W, y], fill=(228, 228, 233)); g.text((8, y + 6), str(first + i + 1), font=f, fill=(150, 150, 156))
        x = x0
        for j, v in enumerate(r):
            w = min(widths[j], 220)
            if x > W: break
            s = v[: max(1, int(w / 7.4))]
            g.text((x + 6, y + 6), s, font=fb if i == 0 else f, fill=(29, 29, 31) if i == 0 else (66, 66, 69))
            x += w
    img.save(out, 'WEBP', quality=80, method=6)


# ------------------------------------------------------------------ 3. walk the catalog
MONTH_ORDER = {m: i for i, m in enumerate(C.MONTHS)}
manifest_docs, search = [], []
for doc in C.DOCS:
    did = doc['id']; fdir = os.path.join(FILES, did); ddir = os.path.join(DERIVED, did)
    os.makedirs(ddir, exist_ok=True)
    if doc.get('collection'):
        names = sorted(f for f in os.listdir(fdir) if not f.startswith('.')) if os.path.isdir(fdir) else []
        doc['files'] = [{'name': n, 'label': re.sub(r'^.*? (?=(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Nov to Dec) \d{4}\.)', '', n)[:-5]} for n in names]
        doc.setdefault('sections', [])
    out_files = []
    for i, f in enumerate(doc['files']):
        src = os.path.join(fdir, f['name'])
        if not os.path.exists(src):
            print('MISSING', did, f['name']); continue
        ext = f['name'].rsplit('.', 1)[-1].lower()
        entry = {'name': f['name'], 'label': f['label'], 'ext': ext, 'size': human(os.path.getsize(src)),
                 'url': url(src)}
        if ext == 'pdf' or ext == 'docx':
            if ext == 'docx':
                view = docx_pdf(src, ddir)
            elif doc.get('ocr'):
                view, texts = ocr_pdf(src, ddir)
            else:
                view = src
            n = pdf_pages(view)
            if not (ext == 'pdf' and doc.get('ocr')):
                texts = pdf_text(view, n)
            entry['view'] = {'type': 'pdf', 'url': url(view), 'pages': n}
            if doc.get('ocr'):
                entry['view']['ocr'] = True
            if ext == 'docx':
                entry['view']['converted'] = True
            for p, t in enumerate(texts, 1):
                if t:
                    search.append({'d': did, 'f': i, 'p': p, 'x': t})
            if 'thumb' not in doc:
                th = os.path.join(ddir, 'thumb.webp'); thumb_pdf(view, th); doc['thumb'] = url(th)
        elif ext == 'xlsx':
            sdir = os.path.join(ddir, f'f{i}')
            sheets = sheet_json(src, sdir)
            entry['view'] = {'type': 'sheet', 'sheets': [{'name': s['name'], 'rows': s['rows'], 'cols': s['cols'],
                                                         'url': url(os.path.join(sdir, s['file']))} for s in sheets]}
            for s in sheets:
                if s['text']:
                    search.append({'d': did, 'f': i, 's': s['name'], 'x': s['text']})
            if 'thumb' not in doc and sheets:
                first = next((s for s in sheets if s['rows'] > 3), sheets[0])
                th = os.path.join(ddir, 'thumb.webp'); thumb_sheet(os.path.join(sdir, first['file']), th); doc['thumb'] = url(th)
        out_files.append(entry)
    has_pdf = any(e['ext'] == 'pdf' for e in out_files)
    pages = sum(e['view'].get('pages', 0) for e in out_files
                if e.get('view', {}).get('type') == 'pdf' and not (has_pdf and e['view'].get('converted')))
    sheets = sum(len(e['view'].get('sheets', [])) for e in out_files if e.get('view', {}).get('type') == 'sheet')
    # resolve sections: sheet sections point at the file that holds the sheet
    secs = []
    for s in doc.get('sections', []):
        s = dict(s)
        if 'sheet' in s and 'file' not in s:
            s['file'] = next((k for k, e in enumerate(out_files) if e.get('view', {}).get('type') == 'sheet'
                              and any(x['name'] == s['sheet'] for x in e['view']['sheets'])), 0)
        s.setdefault('file', 0)
        secs.append(s)
    manifest_docs.append({k: v for k, v in {
        'id': did, 'title': doc['title'], 'party': doc['party'], 'by': doc['by'], 'kind': doc['kind'],
        'date': doc['date'], 'period': doc.get('period', ''), 'access': doc['access'], 'summary': doc['summary'],
        'topics': doc['topics'], 'files': out_files, 'sections': secs, 'thumb': doc.get('thumb'),
        'pages': pages, 'sheets': sheets, 'collection': bool(doc.get('collection')), 'cat': doc.get('cat'), 'order': doc.get('order'),
    }.items() if v not in (None, '')})
    print(f'{did}: {len(out_files)} files, {pages} pages, {sheets} sheets')

manifest = {
    'built': dt.datetime.now().strftime('%Y-%m-%dT%H:%M'),
    'parties': C.PARTIES,
    'topics': [{'key': k, 'label': l, 'desc': d} for k, l, d in C.TOPICS],
    'docs': manifest_docs,
    'revenue': C.REVENUE,
}
json.dump(manifest, open(os.path.join(DATA, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(search, open(os.path.join(DATA, 'search.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('manifest:', len(manifest_docs), 'documents; search entries:', len(search),
      'size', human(os.path.getsize(os.path.join(DATA, 'search.json'))))
