"""Mask personal identifiers in a spreadsheet before it is published.

Masks, keeping the last four characters so entries can still be matched:
  - IBANs (PK + 22 characters)
  - CNIC numbers (12345-1234567-1, or 13 bare digits)
  - any other run of 10 or more digits (bank accounts, phone numbers)
String cells are masked inside the workbook XML, so formatting and charts survive.
Numeric cells of 1,000,000,000 or more that are whole numbers are identifiers, not amounts,
so they are rewritten as masked text.

usage: python3 sanitize.py <in.xlsx> <out.xlsx>
"""
import re, sys, zipfile, shutil, tempfile, os

IBAN = re.compile(r'PK\d{2}\s?[A-Z]{4}(?:\s?\d){16}')
CNIC = re.compile(r'\b\d{5}-\d{7}-\d\b')
LONG = re.compile(r'(?<![\d.,])\d{10,}(?![\d.,]\d)')


def mask_text(s):
    s = IBAN.sub(lambda m: 'PK** **** ****' + re.sub(r'\s', '', m.group())[-4:], s)
    s = CNIC.sub(lambda m: '*****-*******-' + m.group()[-1], s)
    s = LONG.sub(lambda m: '*' * 6 + m.group()[-4:], s)
    return s


def mask_xml(xml):
    # only touch text nodes <t ...>...</t>
    return re.sub(r'(<t(?:\s[^>]*)?>)([^<]*)(</t>)', lambda m: m.group(1) + mask_text(m.group(2)) + m.group(3), xml)


def sanitize(src, dst):
    tmp = dst[:-5] + '.tmp.xlsx'
    with zipfile.ZipFile(src) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
        for item in zi.infolist():
            data = zi.read(item.filename)
            if item.filename == 'xl/sharedStrings.xml' or re.match(r'xl/worksheets/sheet\d+\.xml', item.filename):
                data = mask_xml(data.decode('utf-8')).encode('utf-8')
            zo.writestr(item, data)
    # numeric identifiers
    import openpyxl
    wb = openpyxl.load_workbook(tmp, read_only=True)
    hit = False
    for ws in wb.worksheets:
        for row in ws.iter_rows(values_only=True):
            for v in row:
                if isinstance(v, (int, float)) and not isinstance(v, bool) and abs(v) >= 1e9 and float(v).is_integer():
                    hit = True; break
            if hit: break
        if hit: break
    wb.close()
    if hit:
        wb = openpyxl.load_workbook(tmp)
        for ws in wb.worksheets:
            for row in ws.iter_rows():
                for c in row:
                    v = c.value
                    if isinstance(v, (int, float)) and not isinstance(v, bool) and abs(v) >= 1e9 and float(v).is_integer():
                        c.value = '*' * 6 + str(int(v))[-4:]
        wb.save(tmp)
    shutil.move(tmp, dst)
    return hit


if __name__ == '__main__':
    print(sanitize(sys.argv[1], sys.argv[2]))
