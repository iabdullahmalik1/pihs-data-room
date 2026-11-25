"""Mask personal identifiers in a spreadsheet before it is published.

Masks, keeping the last four characters so entries can still be matched:
  - IBANs (PK + 22 characters)
  - CNIC numbers (12345-1234567-1, or 13 bare digits)
  - mobile and wallet numbers (0300-1234567, +92 300 1234567)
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
PHONE = re.compile(r'(?<![\d.])(?:\+92[\s-]?|0)3\d{2}[\s-]?\d{7}(?![\d.])')


def mask_text(s):
    s = IBAN.sub(lambda m: 'PK** **** ****' + re.sub(r'\s', '', m.group())[-4:], s)
    s = CNIC.sub(lambda m: '*****-*******-' + m.group()[-1], s)
    s = PHONE.sub(lambda m: '****-***' + m.group()[-4:], s)
    s = LONG.sub(lambda m: '*' * 6 + m.group()[-4:], s)
    return s


def mask_xml(xml):
    # only touch text nodes <t ...>...</t>
    return re.sub(r'(<t(?:\s[^>]*)?>)([^<]*)(</t>)', lambda m: m.group(1) + mask_text(m.group(2)) + m.group(3), xml)


NUMCELL = re.compile(r'<c ((?:(?!\bt=)[^>])*?)>\s*<v>([0-9.Ee+]+)</v>\s*</c>')


def mask_numbers(xml):
    # whole numbers of 1,000,000,000 or more held as plain values (no formula, no type) are identifiers:
    # rewrite them as masked inline text, leaving every other cell, formula and cached value untouched
    n = 0
    def rep(m):
        nonlocal n
        try:
            v = float(m.group(2))
        except ValueError:
            return m.group(0)
        if abs(v) >= 1e9 and v.is_integer():
            n += 1
            return f'<c {m.group(1)} t="inlineStr"><is><t>{"*" * 6 + str(int(v))[-4:]}</t></is></c>'
        return m.group(0)
    return NUMCELL.sub(rep, xml), n


def sanitize(src, dst):
    hit = False
    tmp = dst[:-5] + '.tmp.xlsx'
    with zipfile.ZipFile(src) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
        for item in zi.infolist():
            data = zi.read(item.filename)
            if item.filename == 'xl/sharedStrings.xml' or re.match(r'xl/worksheets/sheet\d+\.xml', item.filename):
                x = mask_xml(data.decode('utf-8'))
                if item.filename.startswith('xl/worksheets/'):
                    x, n = mask_numbers(x); hit = hit or n > 0
                data = x.encode('utf-8')
            zo.writestr(item, data)
    shutil.move(tmp, dst)
    return hit


if __name__ == '__main__':
    print(sanitize(sys.argv[1], sys.argv[2]))
