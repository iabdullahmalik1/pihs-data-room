"""Board papers for the PIHS sittings of 26 and 28 November 2026. Writes data/papers.json.
Each paper is a list of sections; each section holds visual blocks that the site renders and the
print route turns into a PDF. Figures come from build/model.py and the documents in the room."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import model as Mo
import delivery as Dv
from model import FY26, BUD27, BUD28

ROOT = pathlib.Path(__file__).resolve().parent.parent
MT = json.loads((ROOT / 'data' / 'meetings.json').read_text())
S = {n: Mo.scenario(n) for n in Mo.SCN}
SB = {n: Mo.scenario(n, BUD27['rent'], BUD28['rent']) for n in Mo.SCN}


def r1(x):
    return round(x, 1)


def rs(x, d=1):
    """Rs M with brackets for negatives."""
    v = f'{abs(x):,.{d}f}'
    return f'({v})' if x < 0 else v


def pct(x, d=1):
    return f'{x * 100:.{d}f}%'


SRC = {
    'oecd': ('OECD, The Financial Sustainability of Higher Education: about two-thirds of spending goes on staff', 'https://www.oecd.org/en/publications/the-financial-sustainability-of-higher-education_f544ccfe-en/full-report/component-5.html'),
    'buzz': ('Buzzacott, Further Education benchmarking 2026: colleges with staff costs below 60% of income averaged 9.2% EBITDA', 'https://www.buzzacott.co.uk/insights/further-education-benchmarking-report-2026'),
    'upcea': ('UPCEA 2024 marketing survey: marketing at 5.3% (median) to 11.9% (average) of unit revenue', 'https://upcea.edu/?p=95643'),
    'pnmc': ('PNMC, Establishment of nursing educational institutions (degree programmes), 2021', 'https://pnmc.gov.pk/wp-content/uploads/2023/03/ESTABLISHMENT-NURSING-EDUCATIONAL-INSTITUTIONS-DEGREE-PROGRAMS-2021.pdf'),
    'sbp': ('State Bank of Pakistan: policy rate 12% from 27 Oct 2026; 10-year PIB 12.85% on 4 Nov 2026', 'https://www.sbp.org.pk/about/history.asp'),
    'damo': ('Damodaran, EV/EBITDA by industry, January 2026 (US education 9.26x)', 'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/vebitda.html'),
    'erp': ('Damodaran, country risk update July 2026: mature-market equity premium 4.17%', 'https://elitecurrensea.com/stocks/damodaran-equity-risk-premiums-july-2026/'),
}


def sources(*keys):
    return {'t': 'sources', 'items': [{'t': SRC[k][0], 'u': SRC[k][1]} for k in keys]}


# =================================================================== 1. Agenda
agenda = {
    'id': 'agenda', 'n': 1, 'title': 'Agenda for the board sittings', 'short': 'Agenda',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'First draft for the two sittings. The first sitting establishes the facts; the second decides the way forward.',
    'sections': [
        {'h': 'Two sittings', 'blocks': [
            {'t': 'agenda', 'sittings': [
                {'h': 'Sitting 1: the facts', 'date': 'Thursday 26 November 2026', 'dur': 'About 3 hours', 'items': [
                    {'t': 'Opening: purpose, ground rules, record of decisions', 'm': 10, 'lead': 'Chair', 'docs': []},
                    {'t': 'Record of 23 and 24 November and the grievance register from all sides', 'm': 20, 'lead': 'Shareholder side', 'docs': ['notes-23nov', 'notes-24nov', 'grievances']},
                    {'t': 'Work delivered since mid 2025: each lead for 15 minutes, with evidence', 'm': 60, 'lead': 'Management team', 'docs': ['wellwrong', 'exec-delivery-brief']},
                    {'t': 'FY 2025-26 accounts and the July to October funds report', 'm': 30, 'lead': 'Finance Office', 'docs': ['annual-accounts-fy26', 'funds-report-jul-oct26']},
                    {'t': 'Budget FY 2026-27 against Q1 actuals', 'm': 30, 'lead': 'Finance Office', 'docs': ['budget-fy27']},
                    {'t': 'Rent: contract, arrears and the rate', 'm': 20, 'lead': 'Both sides', 'docs': ['financial']},
                    {'t': 'Close: facts agreed and facts still disputed', 'm': 10, 'lead': 'Chair', 'docs': []},
                ]},
                {'h': 'Sitting 2: the decisions', 'date': 'Saturday 28 November 2026', 'dur': 'About 3 hours', 'items': [
                    {'t': 'Organisation, missing resources and payroll', 'm': 20, 'lead': 'Management team', 'docs': ['org']},
                    {'t': 'Financial analysis and valuation', 'm': 30, 'lead': 'Shareholder side', 'docs': ['financial']},
                    {'t': 'Forecasts: FY 2026-27 with increased rent, FY 2027-28 with full rent', 'm': 30, 'lead': 'Finance Office', 'docs': ['forecasts']},
                    {'t': 'Key financial points and proposals', 'm': 25, 'lead': 'Shareholder side', 'docs': ['keypoints']},
                    {'t': 'Options and decision gates', 'm': 45, 'lead': 'All', 'docs': ['options']},
                    {'t': 'Resolutions, owners and dates', 'm': 20, 'lead': 'Chair', 'docs': []},
                ]},
            ]},
        ]},
        {'h': 'Pre-reads', 'blocks': [
            {'t': 'doclist', 'items': ['notes-23nov', 'notes-24nov', 'annual-accounts-fy26', 'funds-report-jul-oct26', 'budget-fy27', 'wajid-statement-fy26', 'ncapital-performance-review']},
            {'t': 'callout', 'c': 'info', 'x': 'Documents still to be tabled: the lease agreement and any rent discount letter, the sponsored programme agreement, the BSN institutional contract draft, and the organogram.'},
        ]},
    ],
}

# =================================================================== 2/3. Meetings and grievances (built from meetings.json)
notes23 = {
    'id': 'notes-23nov', 'n': 2, 'title': 'Meeting notes: discussion with the PIHS side, 23 November 2026', 'short': 'PIHS side, 23 Nov',
    'kind': 'Meeting notes', 'date': '2026-11-23', 'lede': 'Premises visit and discussion: enrolment, why admissions fell, the medical college, rent, finance and governance.',
    'sections': [
        {'h': 'Where enrolment stands', 'blocks': [
            {'t': 'seats', 'title': 'Seats filled against capacity', 'items': [
                {'l': 'Allied Health Sciences, 2026 intake', 'v': 18, 'cap': 100},
                {'l': 'BSN, 2026 intake', 'v': 35, 'cap': 200, 'note': '30 to 40 admitted'},
                {'l': 'BSN, existing cohort after refunds', 'v': 120, 'cap': 200},
                {'l': 'Pharmacy, three batches', 'v': 4, 'cap': 175, 'note': '171 refunded'}]},
            {'t': 'kpis', 'items': [{'v': '~1,600', 'l': 'Core students'}, {'v': '~400', 'l': 'Sponsored FSc students, unpaid at the meeting', 'c': 'red'},
                                     {'v': '~800', 'l': 'Hostel residents'}, {'v': '100', 'l': 'First MBBS intake planned for Jan 2027, subject to the NOC'}]},
        ]},
        {'h': 'Why admissions fell', 'blocks': [
            {'t': 'causes', 'items': [
                {'h': 'No marketing in peak season', 'x': 'The earlier set-up was released in mid 2025; nothing ran in the admissions window.'},
                {'h': 'University entry test', 'x': 'Pass rate of 10% to 20%; the second test was not held; about 45 applicants waiting.'},
                {'h': 'Fee standardisation', 'x': 'Strike, road blockade and refunds. Estimated BSN loss of Rs 6.4 crore on one cohort.'},
                {'h': 'Reputation', 'x': 'Departing students posted on social media, which reduced direct admissions.'},
                {'h': 'Market and location', 'x': 'Islamabad went from 1 nursing college to 36; rivals charge far less; the road deters students and staff.'}]},
            {'t': 'bars', 'title': 'Nursing colleges, about five years ago and now', 'items': [
                {'l': 'Pakistan, then', 'v': 45}, {'l': 'Pakistan, now', 'v': 1200, 'c': 'red'}, {'l': 'Islamabad, then', 'v': 1}, {'l': 'Islamabad, now', 'v': 36, 'c': 'red'}], 'unit': 'colleges', 'dec': 0},
            {'t': 'bars', 'title': 'Fee per semester, Rs thousand', 'items': [
                {'l': 'PIHS', 'v': 150}, {'l': 'Rival, upper', 'v': 100, 'c': 'mute'}, {'l': 'Rival, middle', 'v': 60, 'c': 'mute'}, {'l': 'Rival, lower', 'v': 30, 'c': 'mute'}], 'dec': 0},
        ]},
        {'h': 'Contracts and rent as discussed', 'blocks': [
            {'t': 'table', 'title': 'Revenue lines discussed', 'head': ['Line', 'Value', 'Status'], 'rows': [
                ['Sponsored FSc programme', 'Rs 20 crore over two years for about 400 students', 'No payment received at the meeting'],
                ['BSN institutional contract', 'Rs 15 crore over four years for 100 seats', 'About 80% agreed'],
                ['Standard fees', 'About Rs 1.5 lakh a semester', 'Rivals at Rs 30,000 to Rs 1 lakh']]},
            {'t': 'bars', 'title': 'Annual revenue needed to carry Rs 70 lakh of monthly rent, Rs crore', 'items': [
                {'l': 'Rent at 10% of revenue', 'v': 84}, {'l': 'Rent at 20% of revenue', 'v': 42}, {'l': 'PIHS net revenue, FY 2026-27 budget', 'v': 24.9, 'c': 'red'}], 'dec': 1},
        ]},
        {'h': 'Record of discussion', 'blocks': [{'t': 'meeting', 'id': 'notes-23nov'}]},
    ],
}
notes24 = {
    'id': 'notes-24nov', 'n': 2, 'title': 'Meeting notes: management working session, 24 November 2026', 'short': 'Management side, 24 Nov',
    'kind': 'Meeting notes', 'date': '2026-11-24', 'lede': 'Management side only: the accounts, rent, owner accounts, governance, and the proposals and options put forward.',
    'sections': [
        {'h': 'What the session worked from', 'blocks': [
            {'t': 'kpis', 'items': [{'v': 'Rs 92.6M', 'l': 'Surplus in the FY 2025-26 accounts'}, {'v': 'Rs 1.39M', 'l': 'Cash at 30 June 2026', 'c': 'red'},
                                     {'v': 'Rs 19.5M', 'l': 'Rent owed at 30 June 2026', 'c': 'red'}, {'v': 'Rs 18.69M', 'l': 'To the owner side, July to October 2026'}]},
        ]},
        {'h': 'Proposed structure', 'blocks': [
            {'t': 'structure', 'title': 'Structure proposed by the management side', 'tiers': [
                {'h': 'Board', 'x': 'Shareholder seat or seats; approves budget, key appointments and related-party payments.', 'c': 'gold'},
                {'h': 'Written charter', 'x': 'Decision rights and limits on executive authority; money on time.', 'c': 'gold'},
                {'h': 'Chief executive', 'x': 'Runs external relationships within the charter.', 'c': 'pihs'},
                {'h': 'Management team, 12 to 18 month mandate', 'x': 'Runs operations; finance manager; outsourced marketing with a named owner; partners for finance, marketing, content and AI.', 'c': 'mt'}]},
        ]},
        {'h': 'Record of discussion', 'blocks': [{'t': 'meeting', 'id': 'notes-24nov'}]},
    ],
}
grievances = {
    'id': 'grievances', 'n': 3, 'title': 'Grievance register', 'short': 'Grievances',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'Every grievance on record from the two meetings and the management side\'s written brief, grouped by subject and by the side that raised it. Each one points to the document that bears on it.',
    'sections': [
        {'h': 'By subject and side', 'blocks': [{'t': 'gmatrix'}]},
        {'h': 'The full register', 'blocks': [{'t': 'gregister'}]},
    ],
}

# =================================================================== 4. What went well, what went wrong
wellwrong = {
    'id': 'wellwrong', 'n': 4, 'title': 'What went well and what went wrong', 'short': 'Well and wrong',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'An account of the period from mid 2025 to November 2026, drawn from the accounts, the budget workbook, the funds report, both meetings and the management\'s executive delivery brief of 21 October 2026.',
    'sections': [
        {'h': 'The record', 'blocks': [
            {'t': 'two',
             'a': {'h': 'What went well', 'c': 'good', 'items': [
                 'A full set of FY 2025-26 accounts on an accrual basis, with 22 Board-approved adjustments, the first the institution has had.',
                 'A two-year budget with a projection to FY 2028-29 and a Q1 variance report.',
                 'A funds report for July to October 2026 that traces every payment and sets out cash controls.',
                 'An in-house admissions CRM with five follow-ups per lead, replacing an Excel sheet.',
                 'A scholarship procedure with a tracking measure and reviews at 10 days, 90 days and six months.',
                 'The hospital runs 24/7 emergency, OT, NICU and ICU with about 350 staff; the first inspection is done.',
                 'A 220 kW solar plant brought electricity bills close to zero outside winter.',
                 'Institutional demand: 400 sponsored students, a 100-seat BSN contract about 80% agreed, and a partnership closed in the premium room.',
                 'Q1 FY 2026-27 fees collected of Rs 69.7M against a budget of Rs 62.2M.',
                 'Classes now run to an academic calendar and timetable, against fewer than 10% of classes held before, with LMS attendance, a 75% attendance rule for exams and a mock final in November 2026.',
                 'Department heads are in post and work to written cross-department workflows; a Master SOP Directory, six policy suites and a Code of Conduct are drafted.',
                 'A payroll register with attendance and leave deductions is in use, most faculty are paid through the bank, and punctuality has improved.',
                 'The chart of accounts was rebuilt, FY 2025-26 bank accounts were reconciled, and fee receivables are well below last year.',
                 'Staff communicate by official email, and GBSN, AHS and DPT academic activity runs on the LMS.']},
             'b': {'h': 'What went wrong', 'c': 'bad', 'items': [
                 'Admissions fell: Allied Health 18 of 100 seats, BSN 30 to 40 new students, Pharmacy 4 of 175.',
                 'Fee standardisation led to a strike, a road blockade and refunds; one BSN cohort alone cost about Rs 6.4 crore.',
                 'No marketing ran in the peak window; marketing was 1.9% of revenue in FY 2025-26.',
                 'Monthly revenue fell from Rs 22M to Rs 33M in Fall 2025 to about Rs 15M from April 2026.',
                 'A Rs 92.6M surplus ended as Rs 1.39M of cash: 46% of all payments went to lenders, owners and related parties.',
                 'Rent arrears reached Rs 19.5M at 30 June and grew by Rs 5.97M from July to October.',
                 'Most payments are in cash: 72% in FY 2025-26 and 75% from July to October.',
                 'The two-year budget arrived about six months after it was asked for and was not taken forward.',
                 'The organogram was not implemented; the management team has no mandate or contracts and says it was sidelined.',
                 'The share valuation was not shared, there are no KPIs, and no one owns last year\'s results.',
                 'The second medical college inspection had not been requested; faculty leave because of the road.',
                 '400 sponsored students are fed and housed while no sponsor payment has arrived.',
                 'Student attendance in classes is still 50% to 60%.',
                 'None of the eight drafted policies, the SOP directory or the Code of Conduct has Board approval, so penalties cannot be enforced.',
                 'Payments are made at the owners\' direction without approval, and aid committee decisions are overridden, leaving concessions unrecorded.',
                 'The examinations department collects exam fees directly, and the ghost-student and exam-cash audit has not been done.',
                 'Salaries for the last two months and legacy arrears are unpaid, which drives staff away.',
                 'Student files and master records are incomplete, and there is no asset count showing what works on campus.']}},
        ]},
        {'h': 'Executive delivery and constraints', 'blocks': [Dv.block()]},
        {'h': 'Revenue across the year', 'blocks': [
            {'t': 'line', 'title': 'Monthly revenue and surplus before provision, FY 2025-26, Rs M', 'cats': Mo.FY26_MONTHS,
             'series': [{'n': 'Revenue', 'c': 'pihs', 'v': Mo.FY26_REV}, {'n': 'Surplus before provision', 'c': 'mt', 'v': Mo.FY26_SURPLUS_PRE}],
             'note': 'Fall 2025 averaged Rs 26.7M of revenue a month; April to June 2026 averaged Rs 15.1M.', 'doc': 'annual-accounts-fy26'},
        ]},
        {'h': 'Where the cash went, FY 2025-26', 'blocks': [
            {'t': 'stack', 'title': 'Every rupee paid out, Rs M', 'items': [
                {'l': 'Running the institute', 'v': 143.28}, {'l': 'Lenders', 'v': 67.98}, {'l': 'Owners: drawings', 'v': 35.99},
                {'l': 'Owners: vehicles', 'v': 14.38}, {'l': 'Related projects and parties', 'v': 15.40}, {'l': 'Fixed assets', 'v': 7.60}, {'l': 'Not reconciled', 'v': 3.45}],
             'doc': 'annual-accounts-fy26'},
        ]},
    ],
}

# =================================================================== 5. Organisation chart, missing resources, payroll
MISSING = [('Finance manager', 300), ('HR manager', 175), ('Marketing manager', 200), ('Two digital and content executives', 160),
           ('Two admissions counsellors', 120), ('Quality and compliance officer', 120), ('Internal audit, outsourced', 100)]
miss_m = sum(v for _, v in MISSING)
org = {
    'id': 'org', 'n': 5, 'title': 'Organisation chart, missing resources and payroll', 'short': 'Organisation',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'How the institution is organised today, where roles are missing or only partly filled, and what the payroll carries.',
    'sections': [
        {'h': 'Organisation today', 'blocks': [
            {'t': 'org', 'root': {'t': 'Board of Directors', 's': 'missing', 'd': 'Not constituted as a working board; no charter or decision rights', 'kids': [
                {'t': 'Chief executive', 's': 'ok', 'd': 'Holds payroll, external relationships and final decisions', 'kids': [
                    {'t': 'Management team (CEO office)', 's': 'partial', 'd': 'No mandate, contracts or authority'},
                    {'t': 'Academic', 's': 'partial', 'd': 'Dean of Nursing; HODs for Pharm-D, DPT, AHS, FSc and diploma; faculty count against PNMC ratios unverified', 'kids': [
                        {'t': 'Examinations', 's': 'ok', 'd': 'Pre-registration and eligibility controls'},
                        {'t': 'Quality and accreditation', 's': 'partial', 'd': 'No dedicated officer; PNMC, PUMHSW, HEC'}]},
                    {'t': 'Finance Office', 's': 'partial', 'd': 'Books rebuilt; no finance manager; cash-heavy payments'},
                    {'t': 'Admissions and marketing', 's': 'partial', 'd': 'Student affairs lead; one outsourced content person; CRM'},
                    {'t': 'Human resources', 's': 'missing', 'd': 'No HR manager; organogram not implemented'},
                    {'t': 'IT, ERP and LMS', 's': 'ok', 'd': 'ERP challans, LMS, in-house CRM'},
                    {'t': 'Admin, hostel and cafe', 's': 'ok', 'd': 'Security, maintenance, transport, hostel for about 800'}]},
                {'t': 'Internal audit', 's': 'missing', 'd': 'No independent check on payments or related-party flows'},
                {'t': 'Medical college and hospital', 's': 'sep', 'd': 'Separate share-based project on the same premises; about 350 staff'}]}},
            {'t': 'legend', 'items': [['ok', 'In place'], ['partial', 'Partly in place'], ['missing', 'Missing'], ['sep', 'Separate entity']]},
        ]},
        {'h': 'Payroll', 'blocks': [
            {'t': 'kpis', 'items': [{'v': '98', 'l': 'Staff on the payroll schedule'}, {'v': 'Rs 6.09M', 'l': 'Monthly gross today'},
                                     {'v': 'Rs 78.4M', 'l': 'Annual payroll after the 10% basic increment'}, {'v': 'Rs 96.4M', 'l': 'FY 2026-27 salary budget, including Rs 18M for three senior posts'}], 'doc': 'budget-fy27'},
            {'t': 'bars', 'title': 'Staff by monthly gross salary', 'items': [
                {'l': 'Under Rs 50,000', 'v': 34, 's': 'Rs 1.19M a month'}, {'l': 'Rs 50,000 to 100,000', 'v': 56, 's': 'Rs 3.59M a month'},
                {'l': 'Rs 100,000 to 200,000', 'v': 7, 's': 'Rs 0.81M a month'}, {'l': 'Rs 200,000 to 400,000', 'v': 0}, {'l': 'Rs 400,000 and above', 'v': 1, 's': 'Rs 0.50M a month'}],
             'unit': 'staff', 'dec': 0, 'note': 'Median gross is Rs 56,450 a month. The schedule has no department or designation field, so faculty and support staff cannot be separated from it.'},
            {'t': 'groups', 'title': 'Salaries against revenue', 'cats': ['FY 2025-26 actual', 'FY 2026-27 budget'],
             'series': [{'n': 'Salaries, Rs M', 'c': 'pihs', 'v': [53.2, 96.4]}, {'n': 'Revenue, Rs M', 'c': 'mt', 'v': [263.8, 248.7]}],
             'foot': [('Salaries as % of revenue', ['20.2%', '38.7%']), ('International benchmark', ['50% to 65%', '50% to 65%'])]},
        ]},
        {'h': 'Missing resources', 'blocks': [
            {'t': 'table', 'title': 'Roles to fill, with an indicative monthly cost (Rs thousand)', 'head': ['Role', 'Why', 'Monthly'], 'rows': [
                ['Finance manager', 'Cash control, reconciliations, monthly reporting; the accounts need three more months of set-up', '300'],
                ['HR manager', 'Contracts, organogram, payroll control away from the chief executive', '175'],
                ['Marketing manager', 'One owner for admissions marketing through the full cycle', '200'],
                ['Two digital and content executives', 'Content and campaigns in house or managing an agency', '160'],
                ['Two admissions counsellors', 'Convert the 150 to 170 daily leads the CRM receives', '120'],
                ['Quality and compliance officer', 'PNMC, PUMHSW and HEC files; inspection readiness', '120'],
                ['Internal audit, outsourced', 'Quarterly checks of payments and related-party flows', '100'],
                ['Total', f'About Rs {miss_m * 12 / 1000:.1f}M a year, {miss_m * 12 / 1000 / BUD27["net"] * 100:.1f}% of FY 2026-27 net revenue', f'{miss_m:,}']],
             'note': 'Monthly costs are indicative market estimates for Islamabad and should be tested in recruitment. Part may sit inside the Rs 18M the budget sets aside for three senior posts.'},
            {'t': 'callout', 'c': 'info', 'x': 'Faculty: PNMC sets 1:10 for clinical teaching and supervision, 1:20 for tutorials and 1:50 for classroom teaching, and a minimum of 13 full-time nursing faculty for an intake of 50. With about 1,080 BSN and Post-RN students, a faculty count by grade against this schedule is the first thing the Board should ask for.'},
            sources('pnmc', 'oecd'),
        ]},
    ],
}

# =================================================================== 6. Financial analysis and valuation
own_pct_fy26 = FY26['owner_side_full'] / FY26['fees_collected']
vrows = []
imp = {}
for n, (k, d) in {'Conservative': (0.75, 0.20), 'Base': (0.90, 0.15), 'Target': (1.00, 0.12)}.items():
    g29 = Mo.BUD29['net'] / (1 - Mo.DOUBTFUL_B - Mo.SCHOL)
    g29k = g29 * (0.62 + 0.38 * k)     # about 38% of FY29 gross comes from FY27 to FY29 intakes
    net = g29k * (1 - d - Mo.SCHOL) + 37.5 * 0.95
    opex = Mo.BUD29['opex'] - Mo.BUD29['rent'] + Mo.RENT28_FULL - 12.0 + max(0, 0.10 * net - 0.10 * Mo.BUD29['net'])
    ebitda = net - opex + 0.5
    ev = ebitda * Mo.MULT[n]
    eq = ev - Mo.NET_DEBT
    pv = eq / (1 + Mo.COE[n] / 100) ** 2.5
    imp[n] = dict(net=net, ebitda=ebitda, ev=ev, eq=eq, pv=pv)
financial = {
    'id': 'financial', 'n': 6, 'title': 'Financial analysis and valuation', 'short': 'Financial analysis',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'Revenue, costs and cash against industry benchmarks; what is missing from the numbers; and what the institution is worth on its current structure and on an improved one.',
    'sections': [
        {'h': 'FY 2025-26 in one view', 'blocks': [
            {'t': 'kpis', 'items': [{'v': 'Rs 263.8M', 'l': 'Revenue (adjusted)'}, {'v': 'Rs 92.6M', 'l': 'Surplus, 35.1%'},
                                     {'v': 'Rs 84.9M', 'l': 'Cash from operations'}, {'v': 'Rs 1.39M', 'l': 'Cash at year end', 'c': 'red'}], 'doc': 'annual-accounts-fy26'},
            {'t': 'waterfall', 'title': 'From surplus to cash, FY 2025-26, Rs M', 'items': [
                {'l': 'Surplus', 'v': 92.6, 'k': 'total'}, {'l': 'Non-cash and working capital', 'v': -7.7},
                {'l': 'Fixed assets', 'v': -7.6}, {'l': 'Net loan repayments', 'v': -25.1}, {'l': 'Owners and related parties', 'v': -51.4},
                {'l': 'Not reconciled', 'v': -1.5}, {'l': 'Change in cash', 'v': -0.7, 'k': 'total'}], 'doc': 'annual-accounts-fy26'},
        ]},
        {'h': 'Against industry standards', 'blocks': [
            {'t': 'bench', 'title': 'PIHS against benchmarks', 'max': 60, 'rows': [
                {'l': 'Staff costs, % of revenue', 'band': [50, 65], 'bl': '50% to 65%', 'marks': [['FY26', 20.2], ['FY27 budget', 38.7]]},
                {'l': 'Rent, % of revenue', 'band': [10, 20], 'bl': '10% target, 20% ceiling', 'marks': [['FY26', 19.1], ['FY27 increased', round(S['Base'][27]['rent_pct'] * 100, 1)], ['FY28 full', round(S['Base'][28]['rent_pct'] * 100, 1)]]},
                {'l': 'Marketing, % of revenue', 'band': [5.3, 11.9], 'bl': '5.3% median, 11.9% average', 'marks': [['FY26', 1.9], ['FY27 budget', 9.4]]},
                {'l': 'Owner and related-party outflow, % of fees', 'band': [0, 0.5], 'bl': 'Only approved distributions', 'marks': [['FY26', round(own_pct_fy26 * 100, 1)], ['Jul to Oct', 23.5]]},
                {'l': 'Payments made in cash, %', 'band': [0, 5], 'bl': 'Petty cash only, per the Accounts Manual', 'marks': [['FY26', 72], ['Jul to Oct', 75]], 'max': 80},
                {'l': 'Doubtful fees, % of gross', 'band': [0, 10], 'bl': 'Under 10% with bank-only collection', 'marks': [['FY27 budget', 25]]}],
             'note': 'Rent benchmark is the shareholder side\'s stated test. The collection and cash targets are judgements based on the institution\'s own Accounts Manual.'},
            sources('oecd', 'buzz', 'upcea'),
        ]},
        {'h': 'Revenue and costs', 'blocks': [
            {'t': 'stack', 'title': 'FY 2026-27 gross fees by programme, Rs M', 'items': [{'l': f'{p} ({s} students)', 'v': g} for p, g, s in Mo.PROG27],
             'note': 'Nursing (BSN and Post-RN) is 79% of gross fees, so the nursing market sets the institution\'s fortunes.', 'doc': 'budget-fy27'},
            {'t': 'bars', 'title': 'FY 2026-27 operating costs, Rs M', 'items': [
                {'l': 'Salaries', 'v': 96.4}, {'l': 'Rent', 'v': 55.4}, {'l': 'Marketing heads', 'v': 23.3}, {'l': 'Accreditation and affiliation', 'v': 21.2},
                {'l': 'Building maintenance (Rs 13.1M one-off)', 'v': 16.3}, {'l': 'Utilities and internet', 'v': 15.3}, {'l': 'Gifts and donations head 51320', 'v': 12.0, 'c': 'red'}, {'l': 'All other heads', 'v': 34.1}],
             'doc': 'budget-fy27'},
            {'t': 'table', 'title': 'Budget against Q1 cash actuals (July to September 2026), Rs M', 'head': ['Line', 'Budget', 'Actual', 'Reading'], 'rows': [
                ['Fees collected', '62.2', '69.7', 'Ahead; Q1 is the heavy collection quarter'],
                ['Salaries', '24.1', '14.8', 'Below budget'],
                ['Rent (cash paid)', '13.2', '7.75', 'Arrears building'],
                ['Marketing', '6.4', '0.7', 'The Rs 16M top-up is unspent'],
                ['Capital expenditure', '11.0', '0.0', 'No works started'],
                ['Outside the budget', '0.0', '23.9', 'Related institutions, loans, drawings']], 'doc': 'budget-fy27'},
        ]},
        {'h': 'What is missing from the numbers', 'blocks': [
            {'t': 'points', 'items': [
                'No closing balance sheet for FY 2024-25, so opening balances are partial and equity cannot be confirmed.',
                'Rs 56.7M of debit balances in loan accounts are unverified; if they are repayments of unrecorded borrowings, equity is about minus Rs 20.4M.',
                'Rs 8.18M of bank receipts are not matched to a student, and Rs 3.65M of fees were kept outside PIHS accounts from July to October.',
                'No budget for audit, the tax adviser, bank charges or professional fees.',
                'Payroll has no department or designation, so programme costs and faculty ratios cannot be measured.',
                'No cost or margin by programme, so the board cannot see which programmes earn their keep.',
                'The lease, the rent discount, the sponsored programme agreement and the share terms are not on the table.',
                'A Rs 12M a year head under gifts and donations (51320) carries no description of purpose beyond its label.']},
        ]},
        {'h': 'What can be improved', 'blocks': [
            {'t': 'levers', 'title': 'Levers ranked by effect on the yearly result, Rs M', 'items': [
                {'l': 'Collect fees through bank challans only: doubtful fees from 25% to 12% of gross', 'v': round(0.13 * BUD27['gross'], 1)},
                {'l': 'Recover new intake to the budgeted 530 students a year', 'v': round(0.55 * Mo.GROSS27_NEW * (1 - 0.25 - Mo.SCHOL), 1)},
                {'l': 'Sign the 100-seat BSN institutional contract', 'v': 35.6},
                {'l': 'Charge the medical college its share of the premises', 'v': 15.0, 's': 'Indicative: 20% of a Rs 70 lakh rent'},
                {'l': 'Document or remove the Rs 12M gifts and donations head', 'v': 12.0},
                {'l': 'Price the sponsored programme to cover its full cost', 'v': 10.0, 's': 'Indicative: 10% on Rs 10 crore a year'}],
             'note': 'Effects overlap and are not additive in full. The first three move revenue; the last three move cost.'},
        ]},
        {'h': 'Valuation', 'blocks': [
            {'t': 'callout', 'c': 'warn', 'x': 'On the current structure the institution has no maintainable earnings. The FY 2025-26 surplus did not turn into cash, the run-rate fell to about Rs 2.2M a month before provisions by June, and the FY 2026-27 budget shows a deficit of Rs 25.3M. An earnings-based value is therefore nil, and value rests on net assets.'},
            {'t': 'table', 'title': 'Current structure', 'head': ['Method', 'Basis', 'Value, Rs M'], 'rows': [
                ['Earnings', 'FY 2026-27 budget result of (Rs 25.3M); no maintainable EBITDA', 'Nil'],
                ['Net assets, as booked', 'Adjusted balance sheet at 30 June 2026', '36.2'],
                ['Net assets, if loan debits are repayments', 'Sensitivity in the accounts', '(20.4)']], 'doc': 'annual-accounts-fy26'},
            {'t': 'table', 'title': 'Improved structure, FY 2028-29 once the levers are delivered', 'head': ['', 'Conservative', 'Base', 'Target'], 'rows': [
                ['Net revenue, Rs M'] + [rs(imp[n]['net']) for n in Mo.SCN],
                ['EBITDA, Rs M'] + [rs(imp[n]['ebitda']) for n in Mo.SCN],
                ['EV/EBITDA multiple'] + [f'{Mo.MULT[n]:.0f}x' for n in Mo.SCN],
                ['Enterprise value, Rs M'] + [rs(imp[n]['ev']) for n in Mo.SCN],
                ['Less net debt, Rs M'] + [rs(-Mo.NET_DEBT)] * 3,
                ['Equity value in FY 2028-29, Rs M'] + [rs(imp[n]['eq']) for n in Mo.SCN],
                ['Cost of equity'] + [f'{Mo.COE[n]:.0f}%' for n in Mo.SCN],
                ['Equity value today, Rs M'] + [rs(imp[n]['pv']) for n in Mo.SCN]], 'hl': [7],
             'note': 'Assumes rent at the full Rs 7.0M a month, intake at 75%, 90% and 100% of the budgeted 530, doubtful fees at 20%, 15% and 12%, the BSN contract signed and the 51320 head removed. Values are before tax. Net debt is rent payable, loans in credit and salaries payable, less cash, at 30 June 2026.'},
            {'t': 'points', 'title': 'Why the multiples are 3x to 5x', 'items': [
                f'Listed US education companies trade at about {Mo.US_EDU_EV_EBITDA}x EBITDA.',
                'A single-campus private institute in Pakistan carries discounts for size, illiquidity, key-person dependence and governance, which take the multiple well below listed levels.',
                f'The cost of equity starts from the 10-year PIB yield of {Mo.PIB10}% and adds a mature-market premium of {Mo.ERP_MATURE}% plus a premium for country, size and governance risk.']},
            {'t': 'points', 'title': 'How the valuation can be improved', 'items': [
                'Audited accounts with an opening balance sheet and verified loan and owner accounts.',
                'A working board, a charter and monthly reporting, which remove most of the governance discount.',
                'Bank-only fee collection and an end to unapproved related-party payments, so earnings turn into cash.',
                'A rent agreement with a clear escalation path and the medical college carrying its share.',
                'Programme margins measured, with weak programmes repriced or closed.',
                'A documented second line of management so the value does not rest on one person.']},
            sources('damo', 'sbp', 'erp'),
        ]},
    ],
}

# =================================================================== 7. Forecasts
def frow(label, key, yr, f=rs):
    return [label] + [f(S[n][yr][key]) for n in Mo.SCN]


forecasts = {
    'id': 'forecasts', 'n': 7, 'title': 'Forecasts: FY 2026-27 with increased rent and FY 2027-28 with full rent', 'short': 'Forecasts',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'Three outcomes for intake and collections, each carrying the rent step the shareholder side has set out.',
    'sections': [
        {'h': 'The rent steps', 'blocks': [
            {'t': 'steps', 'title': 'Monthly rent, Rs M', 'items': [
                {'l': 'Current contract', 'v': Mo.RENT_NOW, 'x': 'Rs 4.4M from January 2026, about Rs 27 per sq ft on about 163,000 sq ft'},
                {'l': 'Increased, from January 2027', 'v': round(Mo.RENT_INCREASED, 2), 'x': 'Rs 35 per sq ft on the same area'},
                {'l': 'Full, from July 2027', 'v': Mo.RENT_FULL, 'x': 'Rs 70 lakh a month, as cited for the premises on 23 November'}]},
            {'t': 'callout', 'c': 'info', 'x': f'FY 2026-27 rent is Rs {Mo.RENT27_INC:.1f}M: six months at the current Rs 4.4M and six at the increased rate. FY 2027-28 rent is Rs {Mo.RENT28_FULL:.1f}M. The budget workbook carries Rs 55.4M and Rs 61.0M on a 10% yearly escalation.'},
        ]},
        {'h': 'Assumptions', 'blocks': [
            {'t': 'table', 'head': ['Driver', 'Conservative', 'Base', 'Target'], 'rows': [
                ['FY 2026-27 new intake, share of the budgeted 530', '30%', '45%', '65%'],
                ['FY 2027-28 new intake, share of the budgeted 530', '50%', '75%', '100%'],
                ['Extra attrition of continuing students', '5%', 'None', 'None'],
                ['Doubtful fees, % of gross', '25%', '20%', '12%'],
                ['100-seat BSN contract', 'Not signed', 'From Spring 2027', 'From Spring 2027'],
                ['Costs', 'Budget workbook lines, with rent replaced, the affiliation fee moving with fees, and marketing at the higher of budget and 10% of net revenue', '', '']],
             'note': 'Fall 2026 intake was BSN 30 to 40 against 150 and Allied Health 18 against 50, which sets the FY 2026-27 range. The sponsored FSc programme is treated as break-even and left out; its cash timing is a separate risk.'},
        ]},
        {'h': 'FY 2026-27 with increased rent', 'blocks': [
            {'t': 'table', 'title': 'Rs M', 'head': ['', 'Conservative', 'Base', 'Target'], 'rows': [
                frow('Gross fees', 'gross', 27), frow('Net revenue', 'net', 27), frow('Salaries', 'salaries', 27), frow('Rent', 'rent', 27),
                frow('Marketing', 'marketing', 27), frow('Accreditation and affiliation', 'accr', 27), frow('Other costs', 'other', 27),
                frow('Operating result', 'result', 27), frow('Capital expenditure', 'capex', 27), frow('Funding surplus or (need)', 'funding', 27),
                frow('Rent as % of net revenue', 'rent_pct', 27, pct)], 'hl': [7, 9]},
        ]},
        {'h': 'FY 2027-28 with full rent', 'blocks': [
            {'t': 'table', 'title': 'Rs M', 'head': ['', 'Conservative', 'Base', 'Target'], 'rows': [
                frow('Gross fees', 'gross', 28), frow('Net revenue', 'net', 28), frow('Salaries', 'salaries', 28), frow('Rent', 'rent', 28),
                frow('Marketing', 'marketing', 28), frow('Accreditation and affiliation', 'accr', 28), frow('Other costs', 'other', 28),
                frow('Operating result', 'result', 28), frow('Capital expenditure', 'capex', 28), frow('Funding surplus or (need)', 'funding', 28),
                frow('Rent as % of net revenue', 'rent_pct', 28, pct)], 'hl': [7, 9]},
            {'t': 'groups', 'title': 'Operating result, Rs M', 'cats': ['FY27 Conservative', 'FY27 Base', 'FY27 Target', 'FY28 Conservative', 'FY28 Base', 'FY28 Target'],
             'series': [{'n': 'With the rent steps', 'c': 'pihs', 'v': [r1(S[n][y]['result']) for y in (27, 28) for n in Mo.SCN]},
                        {'n': 'With the workbook rent', 'c': 'mt', 'v': [r1(SB[n][y]['result']) for y in (27, 28) for n in Mo.SCN]}]},
        ]},
        {'h': 'What the rent needs', 'blocks': [
            {'t': 'bars', 'title': 'Net revenue needed for rent to be 20% of revenue, Rs M a year', 'items': [
                {'l': 'Current contract, Rs 4.4M a month', 'v': round(Mo.RENT_NOW * 12 / 0.2, 0)},
                {'l': 'Increased, Rs 5.7M a month', 'v': round(Mo.RENT_INCREASED * 12 / 0.2, 0)},
                {'l': 'Full, Rs 7.0M a month', 'v': round(Mo.RENT_FULL * 12 / 0.2, 0)},
                {'l': 'FY 2027-28 Base net revenue', 'v': round(S['Base'][28]['net'], 0), 'c': 'red'},
                {'l': 'FY 2027-28 Target net revenue', 'v': round(S['Target'][28]['net'], 0), 'c': 'mute'}], 'dec': 0,
             'note': 'Full rent passes the 20% test only at about Rs 420M of net revenue, which is above every outcome here. Either the medical college carries part of the premises, or the step to full rent waits for the revenue.'},
        ]},
    ],
}

# =================================================================== 8. Key financial points and proposals
keypoints = {
    'id': 'keypoints', 'n': 8, 'title': 'Key financial points and proposals', 'short': 'Key points',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'What the documents show that the board needs to act on, each with the proposal that answers it.',
    'sections': [
        {'h': 'Findings and proposals', 'blocks': [
            {'t': 'findings', 'items': [
                {'h': 'The surplus did not become cash', 'f': 'Rs 92.6M of surplus ended as Rs 1.39M of cash; Rs 133.7M (46% of payments) went to lenders, owners and related parties.', 'p': 'All payments to owners, related institutions and lenders to be approved by the board in advance, within a yearly limit.', 'doc': 'annual-accounts-fy26'},
                {'h': 'Revenue has fallen and the budget is in deficit', 'f': 'Monthly revenue fell from about Rs 26.7M to Rs 15.1M; the FY 2026-27 budget shows a deficit of Rs 25.3M and a funding need of Rs 69.5M, or Rs 158.8M if loan and owner outflows continue.', 'p': 'Adopt the budget only with a funding plan, and freeze the Rs 44.2M of capital works until intake is known.', 'doc': 'budget-fy27'},
                {'h': 'Rent is above the benchmark and in arrears', 'f': 'Rent was 19% of FY 2025-26 revenue and is 22% of the FY 2026-27 budget; arrears reached Rs 19.5M and rose by Rs 5.97M from July to October.', 'p': 'Agree an arrears plan first, then a rent path tied to decision gates; ask the medical college to carry its share of the premises.', 'doc': 'funds-report-jul-oct26'},
                {'h': 'Owner-side outflows are a quarter of fees', 'f': 'Rs 71.8M went to the owner side in FY 2025-26 (31% of fees collected) and Rs 18.69M (23.5%) from July to October.', 'p': 'Verify the owner statement line by line, settle the balance, and stop unapproved drawings.', 'doc': 'wajid-statement-fy26'},
                {'h': 'Cash handling is the main control gap', 'f': '72% to 75% of payments are in cash; 112 cash payments were above Rs 100,000; Rs 3.65M of fees were kept outside PIHS accounts.', 'p': 'Bank-only fee collection against ERP challans, a cash limit, and same-day deposit of counter cash.', 'doc': 'funds-report-jul-oct26'},
                {'h': 'Collections assume a quarter of fees are lost', 'f': 'The budget writes off 25% of gross fees (Rs 91.2M).', 'p': 'Target doubtful fees under 12% through challans, holds on results and a defaulter process; the lever is worth about Rs 47M a year.', 'doc': 'budget-fy27'},
                {'h': 'The institution is under-staffed in its key functions', 'f': 'Salaries are 20% of FY 2025-26 revenue against 50% to 65% internationally; finance, HR, marketing and audit have no owner.', 'p': 'Fill the seven missing roles, about Rs 14M a year, before adding academic headcount.', 'doc': 'budget-fy27'},
                {'h': 'Unsupported spending heads', 'f': 'A Rs 12M a year head under gifts and donations has no stated purpose beyond its label; audit and tax have no budget.', 'p': 'Require supporting documents for 51320 or remove it; add audit and tax lines.', 'doc': 'budget-fy27'},
                {'h': 'The balance sheet is not yet reliable', 'f': 'No FY 2024-25 closing balance sheet; Rs 56.7M of loan debits unverified; equity is Rs 36.2M or about minus Rs 20.4M.', 'p': 'Commission an audit of FY 2025-26 with confirmed opening balances.', 'doc': 'annual-accounts-fy26'},
                {'h': 'The sponsored programme carries cash risk', 'f': 'About 400 students are fed and housed while no tranche of the Rs 20 crore has arrived.', 'p': 'Agree payment dates in writing and stop new sponsored intakes until the first tranche lands.', 'doc': None},
            ]},
        ]},
    ],
}

# =================================================================== 9. Proposals, options, decision gates
options = {
    'id': 'options', 'n': 9, 'title': 'Proposals, options and decision gates', 'short': 'Options and gates',
    'kind': 'Board paper', 'date': '2026-11-25',
    'lede': 'The options put forward by each side, assessed on the same terms, and the gates that decide whether to move from one stage to the next.',
    'sections': [
        {'h': 'Options', 'blocks': [
            {'t': 'options', 'items': [
                {'k': 'A', 't': 'Continue under the current structure', 'by': 'Implied by the PIHS side',
                 'what': 'The chief executive leads; the management team continues without a mandate; the FY 2026-27 budget is adopted as presented.',
                 'pros': ['No disruption to external relationships', 'Fastest to put in place'],
                 'cons': ['Leaves the causes of the cash and governance gaps in place', 'Budget deficit of Rs 25.3M with no funding plan'],
                 'fin': 'FY 2026-27 result of about (Rs 26M) in Base; no valuation uplift.'},
                {'k': 'B', 't': 'Governance reset', 'by': 'Management team, supported by the shareholder side',
                 'what': 'A working board with a shareholder seat, a written charter limiting executive authority, a 12 to 18 month mandate for the management team, a finance manager and outsourced marketing with a named owner.',
                 'pros': ['Addresses the grievances of all three sides', 'Lifts the governance discount on value'],
                 'cons': ['Needs the chief executive\'s agreement to limits on his authority', 'Adds about Rs 14M a year of cost'],
                 'fin': f"Lifts FY 2028-29 EBITDA to Rs {imp['Conservative']['ebitda']:.0f}M to Rs {imp['Target']['ebitda']:.0f}M; equity value today of Rs {imp['Conservative']['pv']:.0f}M to Rs {imp['Target']['pv']:.0f}M against nil on the current structure."},
                {'k': 'C', 't': 'Settle past matters', 'by': 'Management side, option three',
                 'what': 'Verify the owner and related-party accounts, agree unpaid profits on existing equity, value the shares and either transfer them or buy them out.',
                 'pros': ['Clears the disputes that block co-operation', 'Fixes the balance sheet'],
                 'cons': ['Needs an audit first', 'May show the share has little value today'],
                 'fin': 'Net assets of Rs 36.2M, or about minus Rs 20.4M, set the range for any settlement.'},
                {'k': 'D', 't': 'Rent path tied to performance', 'by': 'Shareholder side, with the PIHS side\'s request for a long-term premises plan',
                 'what': 'Clear arrears on a schedule, move to the increased rate from January 2027 and to full rent when revenue passes the 20% test, with the medical college carrying its share of the premises.',
                 'pros': ['Gives the landlord a defined path', 'Gives the institution a rent it can carry'],
                 'cons': ['Full rent is delayed in the Conservative and Base outcomes', 'Needs the medical college partners to agree'],
                 'fin': 'Full rent needs about Rs 420M of net revenue at 20%; FY 2027-28 Base is about Rs 281M.'},
                {'k': 'E', 't': 'Lease the premises directly', 'by': 'Shareholder side, fallback',
                 'what': 'If the institution cannot carry a rent path, lease all or part of the premises to another user, for example as a hostel.',
                 'pros': ['Rent from a user that can pay it', 'Ends the open-ended shortfall'],
                 'cons': ['Ends or shrinks the institute on this campus', 'Takes time to find and fit out a tenant'],
                 'fin': 'Depends on the market rent; the Rs 100 per sq ft reference is unverified.'},
                {'k': 'F', 't': 'External diagnostic and turnaround', 'by': 'N Capital performance review',
                 'what': 'A paid 14-day diagnostic, then stabilise in 30 days, transform in 90 days and institutionalise over 12 months.',
                 'pros': ['Structured and time-bound', 'Independent of day-to-day management'],
                 'cons': ['The adviser is related to the landlord, so its own paper requires disclosure, Board approval and recusal', 'Adds cost while cash is short'],
                 'fin': 'Cost not stated in the room.'},
                {'k': 'G', 't': 'Growth and diversification', 'by': 'Both sides',
                 'what': 'Institutional seat contracts, new programmes from a market survey, nursing placements, home nursing, and remote work or medical billing for resident students through a licensed partner.',
                 'pros': ['Uses capacity the institution already pays for', 'Spreads revenue beyond nursing'],
                 'cons': ['Needs management time the institution does not yet have', 'Each line needs its own case'],
                 'fin': 'The BSN contract alone is worth about Rs 37.5M a year.'},
            ]},
        ]},
        {'h': 'Assessment', 'blocks': [
            {'t': 'matrix3', 'title': 'Options against the board\'s tests', 'cols': ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
             'rows': [['Fixes cash control', [0, 2, 1, 0, 0, 2, 0]], ['Answers all three sides\' grievances', [0, 2, 1, 1, 0, 1, 0]],
                      ['Rent paid on time', [0, 1, 0, 2, 2, 1, 1]], ['Lifts value', [0, 2, 1, 1, 0, 1, 2]], ['Can start in December', [2, 2, 1, 2, 0, 1, 1]]],
             'note': 'Two marks: meets the test. One mark: partly. Blank: does not. Options can be combined.'},
            {'t': 'callout', 'c': 'good', 'x': 'Assessment: B, C and D work together and do not depend on each other\'s timing. B gives the institution the control it lacks, C clears the disputes, and D gives the landlord a defined path. G belongs after B is in place. E is the fallback if the gates are missed. F is usable only with the conflict declared and managed.'},
        ]},
        {'h': 'Decision gates', 'blocks': [
            {'t': 'gates', 'items': [
                {'g': 'G0', 'when': '28 Nov 2026', 't': 'Direction agreed', 'c': ['Facts agreed and disputed facts listed', 'Options chosen', 'Owners named for each workstream']},
                {'g': 'G1', 'when': '15 Dec 2026', 't': 'Control in place', 'c': ['Charter signed', 'Bank-only fee collection live', 'Cash payment limit in force', 'First monthly report issued']},
                {'g': 'G2', 'when': '31 Dec 2026', 't': 'Accounts settled', 'c': ['Owner statement verified and signed', 'Rent arrears schedule agreed', 'Audit appointed']},
                {'g': 'G3', 'when': '31 Jan 2027', 't': 'Spring and the NOC', 'c': ['Spring intake against target', 'First sponsor tranche received', 'NOC decision known', 'Increased rent starts']},
                {'g': 'G4', 'when': '31 Mar 2027', 't': 'Half-year test', 'c': ['Q3 variance within 10%', 'Finance manager in post', 'Doubtful fees trending under 15%']},
                {'g': 'G5', 'when': '30 Jun 2027', 't': 'Year-end decision', 'c': ['FY 2026-27 closed and audited', 'Full-rent test at 20% of revenue', 'Valuation refreshed', 'Continue, adjust or move to option E']}]},
        ]},
    ],
}

PAPERS = [agenda, notes23, notes24, grievances, wellwrong, org, financial, forecasts, keypoints, options]

if __name__ == '__main__':
    out = ROOT / 'data' / 'papers.json'
    out.write_text(json.dumps({'papers': PAPERS, 'imp': imp, 'net_debt': Mo.NET_DEBT}, ensure_ascii=False, indent=1))
    print('wrote', out, len(PAPERS))
    for n in Mo.SCN:
        print(n, {k: round(v, 1) for k, v in imp[n].items()})
