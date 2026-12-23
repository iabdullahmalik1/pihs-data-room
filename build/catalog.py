"""The data room catalog. Edit this file to add or change a document, then run build/build.py.

party   'pihs' = PIHS (the institute and its records, and the meeting with the PIHS side)
        'ft'   = Management side (management team, Finance Office, advisers)
access  'board'      shown to everyone at the table
        'restricted' personal or salary data; shown, marked restricted
        'internal'   our side only; hidden in meeting mode
date    the date the document speaks to (period end for statements, issue date otherwise)
files   each file lives in files/<id>/<name>; xlsx open in the sheet viewer, pdf and docx in the
        page viewer (docx is converted to PDF for viewing, the original stays downloadable)
sections  page (1-based) or sheet name, a label, and topic keys
"""

TOPICS = [
    ('revenue', 'Revenue and results', 'Income statements, revenue by month and semester, surplus'),
    ('budget', 'Budget', 'Budgets, forecasts and variances'),
    ('rent', 'Rent and premises', 'Rent charged and paid, arrears, premises use'),
    ('owner', 'Owner accounts and loans', 'Drawings, director loan accounts, borrowings'),
    ('cash', 'Cash and bank', 'Collections, payments, cash ledgers, bank flows'),
    ('books', 'Books and journals', 'Journal entries, trial balance, adjustments'),
    ('people', 'Payroll and people', 'Payroll, pending salaries, HR policy'),
    ('students', 'Students, fees and refunds', 'Billing, receivables, refunds, scholarships, hostel'),
    ('governance', 'Governance and proposals', 'Advisory proposals, board positions, meeting records'),
    ('grievances', 'Grievances and positions', 'Issues raised by each side'),
    ('corporate', 'Corporate and statutory', 'Incorporation, tax registration, affiliations, profile'),
]

PARTIES = {
    'pihs': {'name': 'PIHS', 'long': 'Prime Institute of Health Sciences'},
    'ft': {'name': 'Management side', 'long': 'Management team, Finance Office and advisers'},
    'll': {'name': 'Iqbal Sb', 'long': 'Owner of hospital Buildings 1 and 2'},
    'dao': {'name': 'Board papers', 'long': 'Prepared by DAO PropTech Consultants'},
}

FS_SECTIONS = lambda inc, pos: [
    {'page': 1, 'label': 'Cover', 'topics': []},
    {'page': 2, 'label': "Auditor's report", 'topics': ['corporate']},
    {'page': pos, 'label': 'Statement of financial position', 'topics': ['owner']},
    {'page': inc, 'label': 'Income statement', 'topics': ['revenue']},
]

DOCS = [
    # ---------------------------------------------------------------- Fawad & Talha
    {
        'id': 'annual-accounts-fy26', 'party': 'ft', 'by': 'Finance Office',
        'title': 'Annual accounts FY 2025-26',
        'kind': 'Accounts workbook', 'date': '2026-11-28', 'period': 'Jul 2025 to Jun 2026', 'access': 'board',
        'summary': 'Revenue Rs 263.8M. The workbook carries the 22 adjustments of 11 Nov and the 156 review entries of 28 Nov proposed for approval: surplus Rs 87.2M, Wajid Sb drawings Rs 22.4M, Rs 19.4M owed to him, and Rs 160.7M of loans from before July 2025 brought onto the books. Matches the Finance Office review workbook.',
        'topics': ['revenue', 'rent', 'owner', 'cash', 'students', 'books'],
        'files': [{'name': 'PIHS Annual Accounts FY2025-26.xlsx', 'label': 'Workbook, with the 28 Nov review entries'}],
        'sections': [
            {'sheet': 'Summary', 'label': 'Summary', 'topics': ['revenue']},
            {'sheet': 'Income Statement', 'label': 'Income statement', 'topics': ['revenue']},
            {'sheet': 'Balance Sheet', 'label': 'Balance sheet', 'topics': ['owner']},
            {'sheet': 'Cash Flow', 'label': 'Cash flow statement', 'topics': ['cash']},
            {'sheet': 'Monthly P&L', 'label': 'Monthly P&L', 'topics': ['revenue']},
            {'sheet': 'Adjusting Entries', 'label': 'Adjusting entries, 11 and 28 Nov', 'topics': ['books', 'governance']},
            {'sheet': 'Adjusted TB', 'label': 'Adjusted trial balance', 'topics': ['books']},
            {'sheet': 'Loans & Drawings', 'label': 'Loans and drawings', 'topics': ['owner']},
            {'sheet': 'Spring 2026 Billing', 'label': 'Spring 2026 billing', 'topics': ['students']},
            {'sheet': 'Receivables Ageing', 'label': 'Receivables ageing', 'topics': ['students']},
            {'sheet': 'Cash Ledger', 'label': 'Cash ledger', 'topics': ['cash']},
        ],
    },
    {
        'id': 'wajid-statement-fy26', 'party': 'ft', 'by': 'Finance Office',
        'title': 'Owner drawings and loan account statement FY 2025-26',
        'kind': 'Statement for verification', 'date': '2026-11-28', 'period': 'Jul 2025 to Jun 2026', 'access': 'restricted',
        'summary': 'Line-by-line drawings and the loan account, reviewed with Wajid Sb, with all 156 entries of 28 Nov 2026: drawings of Rs 26.7M become Rs 22.4M and the balance owed to him of Rs 15.2M becomes Rs 19.4M. Also lists the loans brought forward from before July 2025.',
        'topics': ['owner'],
        'files': [{'name': 'PIHS Wajid Sb Drawings and Loan Statement FY2025-26.xlsx', 'label': 'Workbook, updated 28 Nov'}],
        'sections': [
            {'sheet': 'Summary', 'label': 'Summary, before and after the adjustments', 'topics': ['owner']},
            {'sheet': 'Cons. adj. entries', 'label': 'All 156 entries', 'topics': ['owner', 'books']},
            {'sheet': 'Drawings', 'label': 'Drawings, line by line, with the entries', 'topics': ['owner']},
            {'sheet': 'Loan Account', 'label': 'Loan account, with the entries', 'topics': ['owner']},
            {'sheet': 'Other Entries', 'label': 'Other entries naming Wajid Sb', 'topics': ['owner']},
            {'sheet': 'Adj. Entries Required to be inc', 'label': 'Adjusting entries for 28 Nov', 'topics': ['owner', 'books']},
            {'sheet': 'Adj. Entries for Loan Accounts', 'label': 'Loans brought forward', 'topics': ['owner', 'books']},
        ],
    },
    {
        'id': 'ncapital-performance-review', 'party': 'ft', 'by': 'N Capital',
        'title': 'N Capital: institutional performance and opportunity review',
        'kind': 'Advisory proposal, v0.1', 'date': '2026-11-19', 'period': '', 'access': 'board',
        'summary': 'Executive review for PIHS: financial signals, operational maturity, risks, the future state and a proposed paid diagnostic engagement.',
        'topics': ['governance'],
        'files': [{'name': 'N Capital PIHS Institutional Performance Opportunity Review v0.1.pdf', 'label': 'Review (PDF)'}],
        'sections': [
            {'page': 2, 'label': 'Executive thesis', 'topics': ['governance']},
            {'page': 3, 'label': 'Financial signals', 'topics': ['revenue']},
            {'page': 4, 'label': 'Operational maturity', 'topics': ['governance']},
            {'page': 5, 'label': 'Risk and opportunity', 'topics': ['governance']},
            {'page': 6, 'label': 'The future state', 'topics': ['governance']},
            {'page': 7, 'label': 'Proposed first engagement', 'topics': ['governance']},
            {'page': 8, 'label': 'Decision requested', 'topics': ['governance']},
        ],
    },
    {
        'id': 'ncapital-advisory-strategy', 'party': 'ft', 'by': 'N Capital',
        'title': 'N Capital: advisory strategy for PIHS',
        'kind': 'Internal working paper, v0.1', 'date': '2026-11-19', 'period': '', 'access': 'internal',
        'summary': 'Three approaches assessed, the engagement architecture and a 15-day diagnostic workplan. Marked not for circulation to Wajid Sb.',
        'topics': ['governance'],
        'files': [{'name': 'N Capital PIHS Advisory Strategy v0.1.pdf', 'label': 'Paper (PDF)'}],
        'sections': [
            {'page': 1, 'label': 'Institutional excellence', 'topics': ['governance']},
            {'page': 2, 'label': 'Three approaches assessed', 'topics': ['governance']},
            {'page': 3, 'label': 'Engagement architecture', 'topics': ['governance']},
            {'page': 4, 'label': '15-day diagnostic workplan', 'topics': ['governance']},
        ],
    },
    {
        'id': 'je-tb-working-a3', 'party': 'ft', 'by': 'Finance Office',
        'title': 'Journal entries and trial balance, classified working (A_3)',
        'kind': 'Working file', 'date': '2026-10-28', 'period': 'Jul 2025 to Jun 2026', 'access': 'board',
        'summary': 'The full FY26 journal (18,400 lines) with the classified trial balance, income statement and cash flows before the Board adjustments.',
        'topics': ['books', 'revenue'],
        'files': [{'name': 'PIHS Journal Entries TB Classified Working A_3.xlsx', 'label': 'Workbook'}],
        'sections': [
            {'sheet': 'TB', 'label': 'Trial balance', 'topics': ['books']},
            {'sheet': 'Journal Entries', 'label': 'Journal entries', 'topics': ['books']},
            {'sheet': 'Income Statement', 'label': 'Income statement (before adjustments)', 'topics': ['revenue']},
            {'sheet': 'Cashflows', 'label': 'Cash flows', 'topics': ['cash']},
        ],
    },
    {
        'id': 'tb-dashboard-jul25-may26', 'party': 'ft', 'by': 'Finance Office',
        'title': 'Trial balance dashboard, Jul 2025 to May 2026',
        'kind': 'Working file', 'date': '2026-06-11', 'period': 'Jul 2025 to May 2026', 'access': 'board',
        'summary': 'Eleven-month journal, trial balance, opening balances and review notes prepared ahead of the year-end close.',
        'topics': ['books', 'revenue'],
        'files': [{'name': 'PIHS Trial Balance Dashboard Jul25-May26.xlsx', 'label': 'Workbook'}],
        'sections': [
            {'sheet': 'Trial Balance', 'label': 'Trial balance', 'topics': ['books']},
            {'sheet': 'Opening Balances', 'label': 'Opening balances', 'topics': ['books', 'owner']},
            {'sheet': 'Dashboard', 'label': 'Dashboard', 'topics': ['revenue']},
            {'sheet': 'Review Notes', 'label': 'Review notes', 'topics': ['books', 'governance']},
        ],
    },
    {
        'id': 'session-brief-24nov', 'party': 'ft', 'by': 'JD',
        'title': 'Working session record, 24 Nov 2026',
        'kind': 'Meeting record', 'date': '2026-11-24', 'period': '', 'access': 'internal',
        'summary': 'Positions taken in the management-side session, findings from the accounts, scenarios, weighted priorities and the Thursday agenda.',
        'topics': ['governance', 'grievances'],
        'files': [{'name': 'PIHS Working Session 24Nov2026.pdf', 'label': 'Record (PDF)'}],
        'sections': [
            {'page': 1, 'label': 'Who said what', 'topics': ['grievances']},
            {'page': 2, 'label': 'Findings, proposals and scenarios', 'topics': ['governance']},
            {'page': 3, 'label': 'Priorities, agenda and data room', 'topics': ['governance', 'grievances']},
        ],
    },
    {
        'id': 'alternative-use-h15', 'party': 'ft', 'by': 'JD',
        'title': 'Nayyer Complex H-15: alternative uses and market rent',
        'kind': 'Premises analysis', 'date': '2026-06-23', 'period': '', 'access': 'internal',
        'summary': 'Current yield of about Rs 16 per sq ft on 250,000 sq ft against market leases of Rs 100 to 250, with 15 alternative uses.',
        'topics': ['rent'],
        'files': [{'name': 'Nayyer Complex H-15 Alternative Uses.pdf', 'label': 'Analysis (PDF)'}],
        'sections': [{'page': 1, 'label': 'Current yield against market', 'topics': ['rent']}],
    },
    # ---------------------------------------------------------------- PIHS
    {
        'id': 'fs-2026', 'party': 'pihs', 'by': 'Ijaz Ahmad & Co., Chartered Accountants',
        'title': 'Financial statements, year ended 30 June 2026',
        'kind': 'Audited statements', 'date': '2026-06-30', 'period': 'Jul 2025 to Jun 2026', 'access': 'board',
        'summary': 'Revenue Rs 57.0M and net profit Rs 0.1M, with an auditor\'s report dated 7 Aug 2026. Scanned copy, text recognised for search.',
        'topics': ['revenue', 'corporate'], 'ocr': True,
        'files': [{'name': 'Financial Statements FY2026 PIHS.pdf', 'label': 'Statements (PDF)'}],
        'sections': FS_SECTIONS(5, 4) + [{'page': 6, 'label': 'Statement of cash flows', 'topics': ['cash']}],
    },
    {
        'id': 'fs-2025', 'party': 'pihs', 'by': 'Ijaz Ahmad & Co., Chartered Accountants',
        'title': 'Financial statements, year ended 30 June 2025',
        'kind': 'Audited statements', 'date': '2025-06-30', 'period': 'Jul 2024 to Jun 2025', 'access': 'board',
        'summary': 'Revenue Rs 45.3M and net profit Rs 0.07M. Scanned copy, text recognised for search.',
        'topics': ['revenue', 'corporate'], 'ocr': True,
        'files': [{'name': 'Financial Statements FY2025 PIHS.pdf', 'label': 'Statements (PDF)'}],
        'sections': FS_SECTIONS(5, 4),
    },
    {
        'id': 'fs-2024', 'party': 'pihs', 'by': 'Abdul Basit & Co., Chartered Accountants',
        'title': 'Financial statements, year ended 30 June 2024',
        'kind': 'Audited statements', 'date': '2024-06-30', 'period': 'Jul 2023 to Jun 2024', 'access': 'board',
        'summary': 'Revenue Rs 38.1M (Rs 38.0M in FY 2022-23) and net profit Rs 0.4M. Scanned copy, text recognised for search.',
        'topics': ['revenue', 'corporate'], 'ocr': True,
        'files': [{'name': 'Financial Statements FY2024 PIHS.pdf', 'label': 'Statements (PDF)'}],
        'sections': FS_SECTIONS(5, 4) + [{'page': 6, 'label': 'Statement of changes in equity', 'topics': ['owner']}],
    },
    {
        'id': 'payroll', 'party': 'pihs', 'by': 'PIHS Finance Office',
        'title': 'Monthly payroll, Oct 2025 to Oct 2026',
        'kind': 'Payroll registers, 13 months', 'date': '2026-10-31', 'period': 'Oct 2025 to Oct 2026', 'access': 'restricted',
        'summary': 'Monthly salary registers with payment status, CEO-office salary sheets and IBAN lists. CNIC and account numbers are masked.',
        'topics': ['people'],
        'collection': 'payroll',
        'files': [],  # filled from files/payroll/
    },
    {
        'id': 'journals', 'party': 'pihs', 'by': 'PIHS Finance Office',
        'title': 'Monthly journal entries, Oct 2025 to Jul 2026',
        'kind': 'Journals, 9 months', 'date': '2026-07-31', 'period': 'Oct 2025 to Jul 2026', 'access': 'board',
        'summary': 'Monthly journals with the chart of accounts, monthly report and bank sheets. June 2026 is not in the set.',
        'topics': ['books', 'cash'],
        'collection': 'journals',
        'files': [],
    },
    {
        'id': 'daily-cash', 'party': 'pihs', 'by': 'PIHS Finance Office',
        'title': 'Daily cash and online payments',
        'kind': 'Daily registers, 6 workbooks', 'date': '2026-10-31', 'period': 'Nov 2025 to Oct 2026', 'access': 'board',
        'summary': 'Day-by-day cash and online payment registers, one sheet per working day.',
        'topics': ['cash'],
        'collection': 'daily-cash',
        'files': [],
    },
    {
        'id': 'refund-cases', 'party': 'pihs', 'by': 'PIHS Student Affairs',
        'title': 'Student refund cases',
        'kind': 'Case register', 'date': '2026-11-25', 'period': 'Apr 2025 to Nov 2026', 'access': 'restricted',
        'summary': 'Every refund case with submission date, programme, batch, amounts and status. CNIC, phone and account numbers are masked.',
        'topics': ['students'],
        'files': [{'name': 'Refund Cases Final.xlsx', 'label': 'Register'}],
        'sections': [{'sheet': 'Refund Cases', 'label': 'Refund cases', 'topics': ['students']}],
    },
    {
        'id': 'pending-salaries', 'party': 'pihs', 'by': 'PIHS Finance Office',
        'title': 'Pending salaries, Apr 2025 to Nov 2025',
        'kind': 'Arrears schedule', 'date': '2026-11-10', 'period': 'Apr 2025 to Nov 2025', 'access': 'restricted',
        'summary': 'Unpaid salary by employee and month for faculty and staff, April to November 2025.',
        'topics': ['people'],
        'files': [{'name': 'Active Pending Salaries Apr-25 to Nov-25.xlsx', 'label': 'Schedule'}],
        'sections': [{'sheet': 'Pending Salaries', 'label': 'Pending salaries', 'topics': ['people']}],
    },
    {
        'id': 'hostel-loan', 'party': 'pihs', 'by': 'PIHS Finance Office',
        'title': 'Hostel loan ledger',
        'kind': 'Ledger', 'date': '2026-05-08', 'period': 'Nov 2025 to May 2026', 'access': 'board',
        'summary': 'Cash borrowed from and returned to the hostel account, with the uses of the reserve.',
        'topics': ['cash', 'owner'],
        'files': [{'name': 'PIHS Hostel Loan.xlsx', 'label': 'Ledger'}],
        'sections': [{'sheet': 'PIHS HOSTEL LOAN', 'label': 'Hostel loan ledger', 'topics': ['cash']}],
    },
    {
        'id': 'hr-policy-manual', 'party': 'pihs', 'by': 'PIHS Human Resources',
        'title': 'HR policy manual, version 1.0',
        'kind': 'Policy', 'date': '2026-07-01', 'period': '', 'access': 'board',
        'summary': 'Recruitment, contracts, pay, leave, conduct and the delegation of HR powers.',
        'topics': ['people', 'governance'],
        'files': [{'name': 'PIHS HR Policy Manual.docx', 'label': 'Manual (Word)'}],
        'sections': [],
    },
    {
        'id': 'scholarship-policy', 'party': 'pihs', 'by': 'PIHS Administration',
        'title': 'Scholarship and concession policy 2024-25',
        'kind': 'Policy', 'date': '2024-07-29', 'period': '', 'access': 'board',
        'summary': 'Merit, need and other concession categories with the conditions attached to each.',
        'topics': ['students'],
        'files': [{'name': 'PIHS Scholarship Policy 2024-25.docx', 'label': 'Policy (Word)'}],
        'sections': [],
    },
    {
        'id': 'hostel-reallocation', 'party': 'pihs', 'by': 'PIHS Administration',
        'title': 'Notice: relocation to the new hostel',
        'kind': 'Notice', 'date': '2025-07-23', 'period': '', 'access': 'board',
        'summary': 'Hostel residents told to move to the new hostel inside the premises by 28 July 2025.',
        'topics': ['students', 'rent'],
        'files': [{'name': 'Reallocation of PIHS Hostel.docx', 'label': 'Notice (Word)'}],
        'sections': [],
    },
    {
        'id': 'company-profile', 'party': 'pihs', 'by': 'PIHS',
        'title': 'Company profile',
        'kind': 'Profile', 'date': '2026-08-09', 'period': '', 'access': 'board',
        'summary': 'The institute, its structure, affiliations, campus, laboratories and support services, as filed with the PIMS tender.',
        'topics': ['corporate'],
        'files': [{'name': 'Company Profile PIHS.pdf', 'label': 'Profile (PDF)'}],
        'sections': [
            {'page': 2, 'label': 'About the institute', 'topics': ['corporate']},
            {'page': 3, 'label': 'Organisational structure', 'topics': ['corporate', 'governance']},
            {'page': 4, 'label': 'Affiliations', 'topics': ['corporate']},
            {'page': 11, 'label': 'Campus', 'topics': ['rent']},
        ],
    },
    {
        'id': 'affiliations', 'party': 'pihs', 'by': 'PIHS',
        'title': 'Affiliation credentials',
        'kind': 'Certificates', 'date': '2026-08-09', 'period': '', 'access': 'board',
        'summary': 'Affiliation and recognition letters for the institute\'s programmes. Scanned copy, text recognised for search.',
        'topics': ['corporate'], 'ocr': True,
        'files': [{'name': 'Affiliations Credentials PIHS.pdf', 'label': 'Credentials (PDF)'}],
        'sections': [],
    },
    {
        'id': 'fbr-registration', 'party': 'pihs', 'by': 'Federal Board of Revenue',
        'title': 'FBR taxpayer registration certificate',
        'kind': 'Certificate', 'date': '2019-06-25', 'period': '', 'access': 'board',
        'summary': 'Income tax registration of Prime Institute of Health Sciences (Pvt.) Limited, registered 25 June 2019.',
        'topics': ['corporate'], 'ocr': True,
        'files': [{'name': 'Registration Certificate FBR PIHS.pdf', 'label': 'Certificate (PDF)'}],
        'sections': [],
    },
    {
        'id': 'secp-incorporation', 'party': 'pihs', 'by': 'SECP',
        'title': 'SECP certificate of incorporation',
        'kind': 'Certificate', 'date': '2016-12-22', 'period': '', 'access': 'board',
        'summary': 'Incorporation of the company under the Companies Ordinance 1984, dated 22 December 2016.',
        'topics': ['corporate'], 'ocr': True,
        'files': [{'name': 'Incorporation Certificate SECP PIHS.pdf', 'label': 'Certificate (PDF)'}],
        'sections': [],
    },
]

# Revenue as reported, by financial year. Each figure links to the page it comes from.
REVENUE = [
    {'fy': 'FY 2022-23', 'value': 37997161, 'source': 'fs-2024', 'page': 5, 'basis': 'Audited (comparative)'},
    {'fy': 'FY 2023-24', 'value': 38093603, 'source': 'fs-2024', 'page': 5, 'basis': 'Audited'},
    {'fy': 'FY 2024-25', 'value': 45308683, 'source': 'fs-2025', 'page': 5, 'basis': 'Audited'},
    {'fy': 'FY 2025-26', 'value': 57017860, 'source': 'fs-2026', 'page': 5, 'basis': 'Audited'},
    {'fy': 'FY 2025-26', 'value': 263763692, 'source': 'annual-accounts-fy26', 'page': 2, 'basis': 'Management accounts'},
]

# one-time import of staged originals: destination (files/<id>/<name>) <- staged source
IMPORT_ROOT = '/home/claude/dr_src'
IMPORT = {
    'budget-fy27/PIHS Budget FY2026-27 Projection Q1 Variance (Final).xlsx': 'budget-fy27-final.xlsx',
    'funds-report-jul-oct26/PIHS Funds Report Jul to Oct 2026.docx': 'funds-report-jul-oct26.docx',
    'notes-23nov/PIHS Meeting Notes 23 Nov 2026.pdf': 'notes-23nov.pdf',
    'notes-24nov/PIHS Meeting Notes 24 Nov 2026.pdf': 'notes-24nov.pdf',
    'annual-accounts-fy26/PIHS Annual Accounts FY2025-26.xlsx': 'annual-accounts-fy26.xlsx',
    'wajid-statement-fy26/PIHS Wajid Sb Drawings and Loan Statement FY2025-26.xlsx': 'wajid-statement-fy26.xlsx',
    'ncapital-performance-review/N Capital PIHS Institutional Performance Opportunity Review v0.1.pdf': 'ncapital-performance-review.pdf',
    'exec-delivery-brief/PIHS Chairman Executive Delivery Brief.pdf': 'exec-delivery-brief.pdf',
    'ncapital-advisory-strategy/N Capital PIHS Advisory Strategy v0.1.pdf': 'ncapital-advisory-strategy.pdf',
    'je-tb-working-a3/PIHS Journal Entries TB Classified Working A_3.xlsx': 'je-tb-working-a3.xlsx',
    'tb-dashboard-jul25-may26/PIHS Trial Balance Dashboard Jul25-May26.xlsx': 'tb-dashboard-jul25-may26.xlsx',
    'session-brief-24nov/PIHS Working Session 24Nov2026.pdf': 'session-brief-24nov.pdf',
    'alternative-use-h15/Nayyer Complex H-15 Alternative Uses.pdf': 'alternative-use-h15.pdf',
    'fs-2026/Financial Statements FY2026 PIHS.pdf': 'fs-2026.pdf',
    'fs-2025/Financial Statements FY2025 PIHS.pdf': 'fs-2025.pdf',
    'fs-2024/Financial Statements FY2024 PIHS.pdf': 'fs-2024.pdf',
    'refund-cases/Refund Cases Final.xlsx': 'refund-cases.xlsx',
    'pending-salaries/Active Pending Salaries Apr-25 to Nov-25.xlsx': 'pending-salaries-apr25-nov25.xlsx',
    'hostel-loan/PIHS Hostel Loan.xlsx': 'hostel-loan.xlsx',
    'hr-policy-manual/PIHS HR Policy Manual.docx': 'hr-policy-manual.docx',
    'scholarship-policy/PIHS Scholarship Policy 2024-25.docx': 'scholarship-policy-2024-25.docx',
    'hostel-reallocation/Reallocation of PIHS Hostel.docx': 'hostel-reallocation-2025.docx',
    'company-profile/Company Profile PIHS.pdf': 'company-profile.pdf',
    'affiliations/Affiliations Credentials PIHS.pdf': 'affiliations.pdf',
    'fbr-registration/Registration Certificate FBR PIHS.pdf': 'fbr-registration.pdf',
    'secp-incorporation/Incorporation Certificate SECP PIHS.pdf': 'secp-incorporation.pdf',
}
MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
for coll, folder, prefix in [('payroll', 'payroll', 'Payroll'), ('journals', 'je', 'Journal Entries'), ('daily-cash', 'cash', 'Daily Cash and Online Payments')]:
    import os
    for f in sorted(os.listdir(os.path.join(IMPORT_ROOT, folder))) if os.path.isdir(os.path.join(IMPORT_ROOT, folder)) else []:
        stem = f[:-5]
        if '-' in stem:
            y, m = stem.split('-'); label = f'{MONTHS[int(m) - 1]} {y}'
        else:
            label = f'Nov to Dec {stem}'
        IMPORT[f'{coll}/{stem} {prefix} {label}.xlsx'] = f'{folder}/{f}'


# ---------------------------------------------------------------- meeting set (Nov 2026 board sittings)
NEW_DOCS = [
    {
        'id': 'notes-23nov', 'party': 'pihs', 'by': 'DAO PropTech Consultants',
        'title': 'Meeting notes, 23 November 2026',
        'kind': 'Meeting notes', 'date': '2026-11-23', 'period': '', 'access': 'board',
        'summary': 'Premises visit and discussion with the PIHS side: enrolment, why admissions fell, the medical college, rent, finance and governance, with the grievance register and actions agreed.',
        'topics': ['governance', 'grievances', 'rent', 'students'],
        'files': [{'name': 'PIHS Meeting Notes 23 Nov 2026.pdf', 'label': 'Notes (PDF)'}],
        'sections': [],
    },
    {
        'id': 'notes-24nov', 'party': 'ft', 'by': 'DAO PropTech Consultants',
        'title': 'Meeting notes, 24 November 2026',
        'kind': 'Meeting notes', 'date': '2026-11-24', 'period': '', 'access': 'board',
        'summary': 'Management working session: the FY 2025-26 accounts, rent, work in progress, the management side\'s points and the actions agreed.',
        'topics': ['governance', 'grievances', 'rent', 'owner'],
        'files': [{'name': 'PIHS Meeting Notes 24 Nov 2026.pdf', 'label': 'Notes (PDF)'}],
        'sections': [],
    },
    {
        'id': 'budget-fy27', 'party': 'ft', 'by': 'Finance Office',
        'title': 'Budget FY 2026-27, projection to FY 2028-29 and Q1 variance',
        'kind': 'Budget and variance', 'date': '2026-11-25', 'period': 'Jul 2026 to Jun 2029', 'access': 'board',
        'summary': 'The consolidated budget, with every department\'s working linked to the Final budget with COA: revenue Rs 248.7M, running costs Rs 274.0M, a result of (Rs 25.3M), capital works of Rs 44.2M and Rs 69.5M of funding needed. Q1 cash results and a projection to FY 2028-29.',
        'topics': ['budget', 'revenue', 'rent', 'people'],
        'files': [
            {'name': 'PIHS Budget FY2026-27 Projection Q1 Variance (Final).xlsx', 'label': 'Final workbook'},
        ],
        'sections': [
            {'sheet': 'Final budget with COA', 'label': 'Final budget with COA: running costs and capital works', 'topics': ['budget']},
            {'sheet': 'Budget FY2026-27 - Accounts', 'label': 'Consolidated budget by department', 'topics': ['budget']},
            {'sheet': 'Budget Review', 'label': 'Budget review', 'topics': ['budget']},
            {'sheet': 'Projection FY27-FY29', 'label': 'Projection FY27 to FY29', 'topics': ['budget', 'revenue']},
            {'sheet': 'Q1 Variance', 'label': 'Q1 variance', 'topics': ['budget', 'cash']},
            {'sheet': 'Assumptions', 'label': 'Assumptions', 'topics': ['budget']},
            {'sheet': 'Cohort Model', 'label': 'Cohort model', 'topics': ['students', 'revenue']},
        ],
    },
    {
        'id': 'funds-report-jul-oct26', 'party': 'ft', 'by': 'Finance Office',
        'title': 'Funds report, July to October 2026',
        'kind': 'Funds report', 'date': '2026-10-28', 'period': '1 Jul to 26 Oct 2026', 'access': 'board',
        'summary': 'Rs 75.81M of fees reached PIHS and Rs 77.18M was paid out. Rent arrears grew by Rs 5.97M and Rs 18.69M went to the owner side.',
        'topics': ['cash', 'rent', 'owner', 'people'],
        'files': [{'name': 'PIHS Funds Report Jul to Oct 2026.docx', 'label': 'Report'}],
        'sections': [],
    },
    {
        'id': 'exec-delivery-brief', 'party': 'ft', 'by': 'Management team',
        'title': 'Executive delivery and constraints: Chairman briefing',
        'kind': 'Management working paper', 'date': '2026-10-21', 'period': '', 'access': 'board',
        'summary': 'Eleven workstreams, each with the inherited problem, the work undertaken, the current position and the roadblocks. One is almost resolved, six are partially resolved, one is implemented without effect, two are in progress and one is not verified.',
        'topics': ['governance', 'people', 'students'],
        'files': [{'name': 'PIHS Chairman Executive Delivery Brief.pdf', 'label': 'Brief (PDF)'}],
        'sections': [
            {'page': 1, 'label': 'Governance, academics, exams, ERP and LMS', 'topics': ['governance']},
            {'page': 2, 'label': 'Finance and internal controls, administration', 'topics': ['governance']},
            {'page': 3, 'label': 'Student affairs, conduct, HR, document control, infrastructure', 'topics': ['people', 'students']},
        ],
    },
]
# ---------------------------------------------------------------- supplied 25 Nov 2026
NEW_DOCS += [
    {
        'id': 'payroll-oct26', 'party': 'pihs', 'by': 'PIHS Finance Office', 'cat': 'people',
        'title': 'Payroll, October 2026', 'kind': 'Payroll', 'date': '2026-10-31', 'period': 'October 2026', 'access': 'restricted',
        'summary': '104 entries. Excluding the five executive board posts not paid through payroll at present, 99 staff with Rs 4.73M of basic salary a month. Identity and account numbers are masked.',
        'topics': ['people'], 'files': [{'name': 'PIHS Payroll Oct 2026.xlsx', 'label': 'Payroll workbook'}], 'sections': [],
    },
    {
        'id': 'wajid-liabilities', 'party': 'pihs', 'by': 'PIHS side', 'cat': 'finance',
        'title': 'Loans and liabilities of Wajid Sb', 'kind': 'List of liabilities', 'date': '2026-11-26', 'period': '', 'access': 'restricted',
        'summary': 'Two lists read into tables: a printed list of nine lenders with Rs 107.22M paid and Rs 4.02M pending, and a handwritten list of liabilities on PIHS stating Rs 150.3M to 151.3M, with four names having no amount. The original sheets are included.',
        'topics': ['owner'], 'files': [{'name': 'PIHS Loans and Liabilities of Wajid Sb.pdf', 'label': 'Tables and original sheets (PDF)'}],
        'sections': [{'page': 1, 'label': 'List of liabilities, printed sheet', 'topics': ['owner']}, {'page': 2, 'label': 'Liabilities on PIHS, handwritten list', 'topics': ['owner']},
                     {'page': 3, 'label': 'Original sheet 1', 'topics': ['owner']}, {'page': 4, 'label': 'Original sheet 2', 'topics': ['owner']}],
    },
    {
        'id': 'hr-vacancies-nov26', 'party': 'pihs', 'by': 'PIHS Human Resources', 'cat': 'people',
        'title': 'Staff requirement and open posts', 'kind': 'HR vacancy lists', 'date': '2026-11-25', 'period': '', 'access': 'board',
        'summary': 'Required, actual and open posts for the administration and academic departments. Seven administration and 24 academic posts are open; the HR Manager and Finance Manager posts are also being filled.',
        'topics': ['people'], 'files': [{'name': 'PIHS Staff Requirement Nov 2026.pdf', 'label': 'Vacancy lists (PDF)'}],
        'sections': [{'page': 1, 'label': 'Administration staff requirement', 'topics': ['people']}, {'page': 2, 'label': 'Academic staff requirement', 'topics': ['people']}],
    },
    {
        'id': 'hr-inductions', 'party': 'pihs', 'by': 'PIHS Human Resources', 'cat': 'people',
        'title': 'New inductions summary', 'kind': 'HR report', 'date': '2026-11-25', 'period': '', 'access': 'board',
        'summary': '65 new inductions recorded: 33 in the faculty block and 32 in administration. The summary page of the HR turnover report.',
        'topics': ['people'], 'files': [{'name': 'PIHS New Inductions Summary.pdf', 'label': 'Summary (PDF)'}], 'sections': [],
    },
    {
        'id': 'affidavit-feb2026', 'party': 'pihs', 'by': 'Chairman, PIHS (notarised)', 'cat': 'premises', 'ocr': True,
        'title': 'Affidavit on the lease, shareholding and holding structure', 'kind': 'Affidavit', 'date': '2026-02-02', 'period': '', 'access': 'board',
        'summary': 'Nayyer Complex (22 kanals 9 marlas) belongs to its owners. The 250,000 sq ft lease is split into 125,000 sq ft for PIHS and 125,000 sq ft for the medical college, with 8% a year. The rental discount from April 2023 to December 2027 is settled through a 17.5% shareholding in PIHS, with a buy-out option of Rs 200M. Identity numbers are masked.',
        'topics': ['rent'], 'files': [{'name': 'PIHS Affidavit 2 Feb 2026.pdf', 'label': 'Affidavit (scan)'}],
        'sections': [{'page': 1, 'label': 'Ownership and the lease split', 'topics': ['rent']}, {'page': 2, 'label': 'Rent increase, holding structure and shareholding', 'topics': ['rent']}, {'page': 3, 'label': 'First refusal, buy-out and consent', 'topics': ['rent']}],
    },
    {
        'id': 'lease-pmdc-2026', 'party': 'pihs', 'by': 'Nayyer Complex owners and PM&DC', 'cat': 'premises', 'ocr': True,
        'title': 'Lease agreement, medical college', 'kind': 'Lease agreement', 'date': '2026-02-04', 'period': 'Jan 2026 to Dec 2058', 'access': 'board',
        'summary': '125,000 sq ft (Block 5-A, Block 5-B and half of Block 3) leased to Prime Medical and Dental College for 33 years. Rent Rs 2.6M a month in 2026, Rs 3.0M in 2027, Rs 4.25M in 2028, then 8% a year. Rs 1 crore deposit and a five-year lock-in. Identity numbers are masked.',
        'topics': ['rent'], 'files': [{'name': 'PIHS Lease Agreement PMDC 4 Feb 2026.pdf', 'label': 'Lease (scan)'}],
        'sections': [{'page': 1, 'label': 'Parties and premises', 'topics': ['rent']}, {'page': 2, 'label': 'Term, use and rent', 'topics': ['rent']}, {'page': 3, 'label': 'Taxes, deposit, lock-in and termination', 'topics': ['rent']}, {'page': 4, 'label': 'Signatures', 'topics': []}],
    },
]
IMPORT.update({
    'payroll-oct26/PIHS Payroll Oct 2026.xlsx': 'payroll-oct26.xlsx',
    'hr-vacancies-nov26/PIHS Staff Requirement Nov 2026.pdf': 'hr-vacancies-nov26.pdf',
    'wajid-liabilities/PIHS Loans and Liabilities of Wajid Sb.pdf': 'wajid-liabilities.pdf',
    'hr-inductions/PIHS New Inductions Summary.pdf': 'hr-inductions.pdf',
    'affidavit-feb2026/PIHS Affidavit 2 Feb 2026.pdf': 'affidavit-feb2026.pdf',
    'lease-pmdc-2026/PIHS Lease Agreement PMDC 4 Feb 2026.pdf': 'lease-pmdc-2026.pdf',
})
# Board meeting section papers, printed from data/board.json by build/print_papers.py
import json as _json, pathlib as _pl
_B = _json.loads((_pl.Path(__file__).resolve().parent.parent / 'data' / 'board.json').read_text())
_SIT = {x['id']: x for x in _B.get('sittings', [])}
_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
_order = sorted(range(len(_B['sections'])), key=lambda k: (0 if _B['sections'][k].get('sit', 's1') != 's1' else 1, k))   # latest sitting first
for _o, _i in enumerate(_order):
    _s = _B['sections'][_i]
    _id = f"board-{_s['id']}"; _n = _s['n']; _st = _SIT.get(_s.get('sit', 's1'), {'n': 'Sitting I', 'date': '2026-11-26'})
    _y, _m, _d = _st['date'].split('-'); _dl = f"{int(_d)} {_MON[int(_m) - 1]} {_y}"
    _fn = f"PIHS Board Meeting {_dl}, {_n:02d} {_s['nav']}.pdf" if _n else f"PIHS Board Meeting {_dl}, Agenda.pdf"
    NEW_DOCS.append({'id': _id, 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'board', 'title': f"{_st['n']}: {_n}. {_s['title']}" if _n else f"{_st['n']}: agenda", 'kind': f"{_st['n']}, agenda item {_n}" if _n else f"{_st['n']}, agenda",
                     'date': _st['date'], 'period': '', 'access': 'board', 'summary': _s['lede'], 'topics': ['governance'],
                     'files': [{'name': _fn, 'label': 'Section paper (PDF)'}], 'sections': [], 'order': _o})
    IMPORT[f"{_id}/{_fn}"] = f"{_id}.pdf"
_ls = lambda d: [{'name': n, 'label': n.rsplit('.', 1)[0]} for n in sorted(os.listdir(_pl.Path(__file__).resolve().parent.parent / 'files' / d))] if (_pl.Path(__file__).resolve().parent.parent / 'files' / d).is_dir() else []
NEW_DOCS += [
    {'id': 'notes-26nov', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'meetings',
     'title': 'Board meeting notes, 26 November 2026', 'kind': 'Meeting notes for signature', 'date': '2026-11-26', 'period': '', 'access': 'board',
     'summary': 'Sitting I: proposals, structure, the eleven decisions, 38 actions by department, the items carried to 28 November, the reconciliation format and the signature box. The signed copy carries the signatures of Wajid Sb, Talha, Fawad Anjum Sb and Fawad Sb.',
     'topics': ['governance', 'grievances', 'owner'], 'files': [{'name': 'PIHS Board Meeting Notes 26 Nov 2026, Signed.pdf', 'label': 'Signed copy (PDF), 4 of 8 signatures'}, {'name': 'PIHS Board Meeting Notes 26 Nov 2026.pdf', 'label': 'Notes (PDF)'}], 'sections': []},
    {'id': 'accounts-review-28nov', 'party': 'ft', 'by': 'Finance Office', 'cat': 'finance',
     'title': 'Annual accounts FY 2025-26, revised for the owner review', 'kind': 'Revised accounts, for approval', 'date': '2026-11-28', 'period': 'Jul 2025 to Jun 2026', 'access': 'restricted',
     'summary': 'The Finance Office statements after the 156 review entries: surplus Rs 87.2M, drawings Rs 38.7M (Wajid Sb Rs 22.4M), Rs 19.4M owed to Wajid Sb, loans owed by PIHS of Rs 153.0M and equity of (Rs 126.5M). Reconciled to the accounts workbook to the rupee.',
     'topics': ['owner', 'books', 'revenue'], 'files': [{'name': 'PIHS Annual Accounts FY2025-26, Revised for Owner Review.xlsx', 'label': 'Workbook (Excel)'}],
     'sections': [{'sheet': 'Summary', 'label': 'Summary', 'topics': ['revenue']}, {'sheet': 'Income Statement', 'label': 'Income statement', 'topics': ['revenue']},
                  {'sheet': 'Balance Sheet', 'label': 'Balance sheet', 'topics': ['owner']}, {'sheet': 'Cash Flow', 'label': 'Cash flow', 'topics': ['cash']},
                  {'sheet': 'Drawings', 'label': 'Drawings', 'topics': ['owner']}, {'sheet': 'Loan Accounts', 'label': 'Loan accounts', 'topics': ['owner']},
                  {'sheet': 'Wajid Sb', 'label': 'Wajid Sb', 'topics': ['owner']}, {'sheet': 'Review Entries', 'label': 'Review entries', 'topics': ['books']},
                  {'sheet': 'Board Entries', 'label': 'Board entries', 'topics': ['books', 'governance']}]},
    {'id': 'org-existing', 'party': 'pihs', 'by': 'PIHS', 'cat': 'people',
     'title': 'Existing organogram: administration and academic blocks', 'kind': 'Organogram', 'date': '2026-11-28', 'period': '', 'access': 'board',
     'summary': 'The organogram as it stands: Chairman, CEO Office, the seven administrative departments, and the Dean or Principal with Nursing, DPT, AHS, FSc, Pharmacy, and Lab and Library.',
     'topics': ['governance', 'people'], 'files': _ls('org-existing'), 'sections': []},
    {'id': 'options-brief', 'party': 'ft', 'by': 'Fawad Sb', 'cat': 'strategy',
     'title': 'Strategic institutional options: board decision brief', 'kind': 'Decision brief, Sitting II', 'date': '2026-11-28', 'period': '', 'access': 'board',
     'summary': 'Four routes (SZABMU, a Prime DAI, PUNST, a partner campus), the SZABMU intake stress test, land and capital, royalties, the weighted matrix and a dual-track recommendation with milestones to 31 December.',
     'topics': ['governance'], 'files': [{'name': 'PIHS Board Decision Brief, Strategic Institutional Options.docx', 'label': 'Brief (Word)'}], 'sections': []},
    {'id': 'options-paper', 'party': 'ft', 'by': 'Fawad Sb', 'cat': 'strategy',
     'title': 'Strategic institutional options: board decision paper', 'kind': 'Decision paper, Sitting II', 'date': '2026-11-28', 'period': '', 'access': 'board',
     'summary': 'The full paper behind the brief: the 20-criterion matrix, the mandatory gates, the evidence register and the proposed resolution.',
     'topics': ['governance'], 'files': [{'name': 'PIHS Board Decision Paper, Strategic Institutional Options.docx', 'label': 'Paper (Word)'}], 'sections': []},
    {'id': 'landscape-research', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'strategy',
     'title': 'Education landscape, charters, partners and valuation', 'kind': 'Research paper', 'date': '2026-11-27', 'period': '', 'access': 'board',
     'summary': 'Regulator moratoria, the PUNST bill, HEC norms for a university and a DAI, likely university partners, the recommended route and an indicative valuation of PIHS.',
     'topics': ['governance'], 'files': [{'name': 'PIHS Education Landscape, Charters, Partners and Valuation.pdf', 'label': 'Paper (PDF)'}], 'sections': []},
    {'id': 'marketing-plan', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'marketing',
     'title': 'Marketing landscape and plan, FY 2026-27', 'kind': 'Board paper', 'date': '2026-11-28', 'period': 'FY 2026-27', 'access': 'board',
     'summary': 'Who markets well among nearby colleges, institutes of the same scale, regional universities and national benchmarks, channel by channel; what is working for them; where PIHS stands; how trust is rebuilt; the channels proposed and the teams required. Fees are one point. The appendix profiles 33 institutions, including Punjab College and KIPS, and lists 30 events and activities PIHS can run, in order.',
     'topics': ['students', 'budget'], 'files': [{'name': 'PIHS Marketing Landscape and Plan FY2026-27.pdf', 'label': 'Paper (PDF)'}], 'sections': []},
    {'id': 'ambassador-proposal', 'party': 'pihs', 'by': 'Najib Sb', 'cat': 'marketing',
     'title': 'Ambassador programme: proposal', 'kind': 'Proposal', 'date': '2026-11-27', 'period': '', 'access': 'board',
     'summary': 'Who can apply, referral codes, training, commission per confirmed admission and the Bronze, Silver, Gold and Elite levels.',
     'topics': ['students'], 'files': [{'name': 'PIHS Ambassador Program Proposal.docx', 'label': 'Proposal (Word)'}], 'sections': []},
    {'id': 'ambassador-sop', 'party': 'pihs', 'by': 'Najib Sb', 'cat': 'marketing',
     'title': 'Ambassador programme: SOP', 'kind': 'SOP', 'date': '2026-11-27', 'period': '', 'access': 'board',
     'summary': 'Registration, training, referral tracking, verification and payout, prohibited actions and no direct fee collection.',
     'topics': ['students', 'governance'], 'files': [{'name': 'PIHS Ambassador Program SOP.docx', 'label': 'SOP (Word)'}], 'sections': []},
    {'id': 'manual-conduct', 'party': 'ft', 'by': 'Management team', 'cat': 'policies',
     'title': 'Code of Conduct and Disciplinary Rules 2026, v2.3, with handbooks', 'kind': 'Policy for approval', 'date': '2026-11-28', 'period': '', 'access': 'board',
     'summary': 'The Code and Disciplinary Rules, with the Student, Faculty and Staff, and Support and Contract Staff handbooks and the review note.',
     'topics': ['governance', 'people', 'students'], 'files': _ls('manual-conduct'), 'sections': []},
    {'id': 'manual-admin', 'party': 'ft', 'by': 'Management team', 'cat': 'policies',
     'title': 'Administration Operations Manual, PIHS-OPS-MAN-001, with forms and checklists', 'kind': 'Manual for approval', 'date': '2026-11-28', 'period': '', 'access': 'board',
     'summary': 'Campus operations, procurement, assets and stores, security and maintenance policies, with the opening, closing and readiness checklists, the key register, the night log and the forms compendium.',
     'topics': ['governance'], 'files': _ls('manual-admin'), 'sections': []},
    {'id': 'manual-admissions', 'party': 'ft', 'by': 'Management team', 'cat': 'policies',
     'title': 'Admissions and scholarship manuals, SOPs and forms', 'kind': 'Manuals for approval', 'date': '2026-11-28', 'period': '', 'access': 'board',
     'summary': 'ADM-00 to ADM-07 (policy and operations manual, SOP book, desk and applicant guides, form, register and merit workbook) and SFA-01 to SFA-06 (scholarship and financial aid manual, guides, forms and register).',
     'topics': ['students', 'governance'], 'files': _ls('manual-admissions'), 'sections': []},
]
NEW_DOCS += [
    {'id': 'notes-28nov', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'meetings', 'title': 'Meeting notes, 28 November 2026', 'kind': 'Meeting notes', 'date': '2026-11-28', 'period': '', 'access': 'board', 'summary': 'The organograms, roles, budget, rent, use of the space and the research shown, with the points agreed.', 'topics': ['governance', 'rent'], 'files': [{'name': 'PIHS Meeting Notes 28 Nov 2026.pdf', 'label': 'Notes (PDF)'}], 'sections': []},
    {'id': 'notes-30nov', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'meetings', 'title': 'Meeting notes, 30 November 2026', 'kind': 'Meeting notes', 'date': '2026-11-30', 'period': '', 'access': 'board', 'summary': 'SZABMU and PUMHSW, what a move has to show, other options, and the work completed after the meeting.', 'topics': ['governance', 'students'], 'files': [{'name': 'PIHS Meeting Notes 30 Nov 2026.pdf', 'label': 'Notes (PDF)'}], 'sections': []},
    {'id': 'notes-4dec', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'meetings', 'title': 'Meeting notes, 4 December 2026', 'kind': 'Meeting notes', 'date': '2026-12-04', 'period': '', 'access': 'board', 'summary': 'Accounts, loans, shares, rent and the three routes for the campus.', 'topics': ['governance', 'rent'], 'files': [{'name': 'PIHS Meeting Notes 4 Dec 2026.pdf', 'label': 'Notes (PDF)'}], 'sections': []},
    {'id': 'notes-10dec', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'meetings', 'title': 'Meeting notes, 10 December 2026', 'kind': 'Meeting notes', 'date': '2026-12-10', 'period': '', 'access': 'board', 'summary': 'How the empty space can be used and can earn: eleven uses, and the nearest to start.', 'topics': ['rent'], 'files': [{'name': 'PIHS Meeting Notes 10 Dec 2026.pdf', 'label': 'Notes (PDF)'}], 'sections': []},
    {'id': 'notes-21dec', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'meetings', 'title': 'Meeting notes, 21 December 2026', 'kind': 'Meeting notes', 'date': '2026-12-21', 'period': '', 'access': 'board', 'summary': 'The first meeting of Iqbal Sb, Wajid Sb and N Capital: two roads, PMDC, partnership and the site.', 'topics': ['governance', 'rent'], 'files': [{'name': 'PIHS Meeting Notes 21 Dec 2026.pdf', 'label': 'Notes (PDF)'}], 'sections': []},
    {'id': 'uni-routes', 'party': 'dao', 'by': 'DAO PropTech Consultants', 'cat': 'strategy', 'title': 'University routes compared', 'kind': 'Research', 'date': '2026-12-02', 'period': '', 'access': 'board', 'summary': 'SZABMU, PUMHSW, a partner university and own degree status: what each one gives, what it asks, how long it takes and the letters needed.', 'topics': ['governance', 'students'], 'files': [{'name': 'University Routes Compared Dec 2026.pdf', 'label': 'Research (PDF)'}], 'sections': []},
]
import landlords as _LL
NEW_DOCS += _LL.DOCS
CAT = {'notes-23nov': 'meetings', 'notes-24nov': 'meetings', 'budget-fy27': 'budget', 'funds-report-jul-oct26': 'finance', 'annual-accounts-fy26': 'finance',
       'wajid-statement-fy26': 'finance', 'je-tb-working-a3': 'finance', 'exec-delivery-brief': 'reports', 'ncapital-performance-review': 'reports'}
_by = {d['id']: d for d in DOCS + NEW_DOCS}
for _k, _v in CAT.items():
    _by[_k]['cat'] = _v
# Documents supplied in chat, the meeting notes and the board meeting section papers. Drive documents and the N Capital
# advisory strategy (marked not for circulation to the PIHS side) stay out.
ROOM_SET = list(CAT) + ['wajid-liabilities', 'payroll-oct26', 'hr-vacancies-nov26', 'hr-inductions', 'affidavit-feb2026', 'lease-pmdc-2026',
                        'notes-26nov', 'notes-28nov', 'notes-30nov', 'notes-4dec', 'notes-10dec', 'notes-21dec', 'uni-routes', 'accounts-review-28nov', 'org-existing', 'options-brief', 'options-paper', 'landscape-research', 'marketing-plan', 'ambassador-proposal', 'ambassador-sop',
                        'manual-conduct', 'manual-admin', 'manual-admissions'] + [d['id'] for d in _LL.DOCS] + [f"board-{s['id']}" for s in _B['sections'] if s.get('sit') != 's3']
DOCS = [_by[i] for i in ROOM_SET]
IMPORT = {k: v for k, v in IMPORT.items() if k.split('/')[0] in ROOM_SET}
