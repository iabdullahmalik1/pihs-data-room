"""Structured content for the two meetings. No person is named; points are attributed by side.
23 Nov: discussion with the PIHS side on the premises (source: the earlier project transcription).
24 Nov: management side only (four recordings)."""
import json, pathlib

SIDES = {"pihs": "PIHS side", "sh": "Shareholder side", "mt": "Management team"}
THEMES = {
    "gov": "Governance and authority",
    "fin": "Finance and cash",
    "rent": "Rent and premises",
    "adm": "Admissions and marketing",
    "ppl": "People and organisation",
    "acad": "Academic and regulatory",
    "strat": "Market and strategy",
}

M23 = {
    "id": "notes-23nov",
    "title": "Meeting notes: discussion with the PIHS side, 23 November 2026",
    "short": "Discussion with the PIHS side",
    "date": "2026-11-23",
    "venue": "PIHS campus, H-15 Islamabad",
    "format": "Hospital round, walkthrough of the building, solar plant and hostel, then a discussion in the main office",
    "present": "PIHS side: the chief executive and the head of student affairs and admissions. Shareholder side: two members. Hospital clinical staff joined the site round, and a tax consultant was introduced.",
    "purpose": "To review where the institution stands after the 2026 admissions cycle, hear each side's concerns, and agree how the board sittings will run.",
    "matters": [
        {"h": "Programmes and enrolment", "doc": None, "p": [
            "Allied Health Sciences has 18 of 100 seats filled. About 45 applicants are waiting for a second university entry test that was not held.",
            "Nursing (BSN) has 200 seats per intake. The new intake admitted 30 to 40 students, leaving about 160 seats vacant, of which 100 are offered to an institutional contract. The existing cohort holds 120 of 200 students after refunds.",
            "Pharmacy has 4 students remaining of 175 admitted across three batches. Refund calls still arrive daily.",
            "About 400 students are enrolled on the sponsored two-year FSc Medical Technology programme, including food and lodging. A first MBBS intake of 100 is planned for January 2027, subject to the NOC.",
            "The institution has about 1,600 core students and about 400 sponsored students. The hostel houses about 800 residents."]},
        {"h": "Why admissions fell in 2026", "doc": None, "p": [
            "No marketing ran in the peak admissions window. The earlier marketing set-up was released in mid 2025 and the replacement was delayed.",
            "The affiliated university admits only students who pass its own entry test. The pass rate was 10% to 20%, and the second test was not held.",
            "Fees agreed cohort by cohort were standardised. Students read this as a large increase, went on strike and blocked the road, and the district administration became involved. Refunds followed in Pharmacy and BSN. The estimated BSN loss on the affected cohort alone is Rs 6.4 crore.",
            "Departing students posted about the institution on social media, which reduced direct admissions.",
            "The nursing market is saturated. About five years ago Pakistan had 40 to 50 nursing colleges and Islamabad had one; there are now more than 1,200 and 36. Rivals charge Rs 30,000 to Rs 1 lakh a semester against about Rs 1.5 lakh at PIHS."]},
        {"h": "Marketing and admissions", "doc": None, "p": [
            "The earlier set-up cost about Rs 55,000 a month in outsourced graphics and social media, and produced 150 to 170 leads a day, followed up twice from an Excel sheet.",
            "An external agency was engaged, ran for one to two months with an approach unsuited to an education institution, and was released.",
            "Content is now produced and posted by one outsourced person. There is no dedicated marketing team.",
            "IT built an in-house admissions CRM that replaced the Excel tracker. Each lead receives five follow-up attempts, logged by call, WhatsApp and email.",
            "Both sides accepted that marketing and sales were left too late in the cycle. No individual owner was named for the period from mid 2025."]},
        {"h": "Medical college and hospital", "doc": None, "p": [
            "The hospital is functional, with 24/7 emergency, OT, NICU and ICU and about 350 staff. It is a separate share-based project on the same premises.",
            "The first inspection found two deficiencies: hospital clinical functionality and faculty numbers. The second inspection had not been requested at the time of the meeting.",
            "The targets are an NOC by end December 2026 and a first MBBS batch of 100 in January 2027."]},
        {"h": "Contracts and new revenue", "doc": None, "p": [
            "Sponsored FSc programme: Rs 5 lakh per student over two years for about 400 students, roughly Rs 20 crore, paid in quarterly tranches. No payment had been received at the time of the meeting. The PIHS side regards the programme as break-even with branding value; the shareholder side regards it as a loss.",
            "BSN institutional contract: 100 seats at Rs 15 lakh per student over four years, Rs 15 crore in total. About 80% agreed and pending."]},
        {"h": "Premises and rent", "doc": "annual-accounts-fy26", "p": [
            "Four years of the lease were completed in April 2026. The PIHS side said the institution has about one year to settle a 5 to 10 year plan for the premises, and cannot meet its commitments to the landlord otherwise.",
            "The rate discussed was about Rs 27 per sq ft a month against a nearby market rate of Rs 30 to 35. A monthly figure of about Rs 70 lakh was cited for the premises; the PIHS accounts carry Rs 4.0M to Rs 4.4M a month.",
            "Rent has been paid irregularly, at times up to six months late. A discount was given earlier.",
            "The shareholder side's benchmark is rent at about 10% of revenue, with 20% as the upper limit. It can carry four to six months of shortfall but not an open-ended one, and below about Rs 70 to 100 per sq ft of earnings it is better off leasing the space directly."]},
        {"h": "Finance, reporting and governance", "doc": "budget-fy27", "p": [
            "Financial management was identified by the PIHS side as the main problem. Financial reporting has not been delivered.",
            "A two-year budget was requested around May 2026 and had not been delivered at the time of the meeting. The PIHS side undertook to explain the position at the next sitting.",
            "A share valuation promised four years ago has not been shared. With no current or expected profit, the shareholder side regards the share as carrying no value, which leaves the rent and the relationship.",
            "An organogram was drawn but not implemented. In August 2026 roles and contracts were requested for every staff member. Proposed senior salaries of Rs 5 lakh were capped at Rs 2 to 2.5 lakh.",
            "The PIHS side's own diagnosis: the people are capable, but the volume is too small for the structure."]},
        {"h": "Campus use and new lines of business", "doc": None, "p": [
            "Ideas raised, none decided: new programmes chosen through a market survey; institutional seat contracts; remote work for resident students using campus facilities; BPO and medical billing through a licensed partner; premium home nursing; local and international nursing placements; an AI course; international university tie-ups; leasing space directly, for example as a hostel; and repurposing the premium room."]},
    ],
    "grievances": [
        {"by": "pihs", "th": "strat", "t": "The nursing market is saturated: one college in Islamabad five years ago, 36 now, with rivals charging Rs 30,000 to Rs 1 lakh a semester.", "doc": None},
        {"by": "pihs", "th": "rent", "t": "About one year remains to settle a 5 to 10 year plan for the premises; without it the institution cannot meet its commitments to the landlord.", "doc": None},
        {"by": "pihs", "th": "strat", "t": "Student volume is too small for the cost and staff structure.", "doc": "annual-accounts-fy26"},
        {"by": "pihs", "th": "ppl", "t": "New faculty and staff leave within a week because of the road, which delays closing the faculty gap.", "doc": None},
        {"by": "pihs", "th": "acad", "t": "Accreditation and inspection teams complain about the location and the journey.", "doc": None},
        {"by": "pihs", "th": "acad", "t": "The affiliated university passed only 10% to 20% of applicants and did not hold the second entry test.", "doc": None},
        {"by": "pihs", "th": "fin", "t": "The finance function is weak and the operation runs on ad hoc arrangements.", "doc": "funds-report-jul-oct26"},
        {"by": "pihs", "th": "adm", "t": "Fee standardisation was imposed against the PIHS side's view and led to the strike and refunds.", "doc": None},
        {"by": "pihs", "th": "ppl", "t": "Proposed senior salaries of Rs 5 lakh each were out of proportion to the institution's means.", "doc": None},
        {"by": "sh", "th": "rent", "t": "Rent is paid irregularly, at times up to six months late, after an earlier discount.", "doc": "annual-accounts-fy26"},
        {"by": "sh", "th": "rent", "t": "The rate of about Rs 27 per sq ft is below the nearby market rate of Rs 30 to 35.", "doc": None},
        {"by": "sh", "th": "fin", "t": "The sponsored batch runs at a loss, and charity is affordable only once salaries, rent and utilities are covered.", "doc": None},
        {"by": "sh", "th": "gov", "t": "No one owns last year's failures, and there are no KPIs.", "doc": None},
        {"by": "sh", "th": "fin", "t": "The two-year budget and financial reporting were not delivered.", "doc": "budget-fy27"},
        {"by": "sh", "th": "gov", "t": "The share valuation promised four years ago has not been shared.", "doc": None},
        {"by": "sh", "th": "adm", "t": "No marketing ran in the peak season, and no one was accountable for it.", "doc": None},
        {"by": "sh", "th": "ppl", "t": "The organogram was drawn but never implemented.", "doc": None},
        {"by": "sh", "th": "strat", "t": "The premium space, the most expensive room on campus, earns no revenue.", "doc": None},
        {"by": "sh", "th": "strat", "t": "There has been no diversification despite 800 resident students and the campus facilities.", "doc": None},
        {"by": "sh", "th": "gov", "t": "Decisions rest with one person, with no second line of management.", "doc": "ncapital-performance-review"},
    ],
    "proposals": [
        {"by": "pihs", "t": "Survey the market and add programmes that have demand."},
        {"by": "pihs", "t": "Fill vacant seats through institutional contracts, starting with the 100-seat BSN contract."},
        {"by": "pihs", "t": "Settle a 5 to 10 year plan for the premises within the year."},
        {"by": "pihs", "t": "Keep the premium room for closing institutional partnerships."},
        {"by": "sh", "t": "Hold rent to 10% of revenue as a target and 20% as a ceiling, with rent paid on time."},
        {"by": "sh", "t": "Hold management to account against KPIs from next year."},
        {"by": "sh", "t": "Use the resident students and campus for remote work, BPO or medical billing through a licensed partner."},
        {"by": "sh", "t": "Add premium home nursing, nursing placements and international tie-ups."},
        {"by": "sh", "t": "Put the highest-use activity in the premium room."},
        {"by": "sh", "t": "If the institution cannot carry the rent, lease the space directly, for example as a hostel."},
    ],
    "agreed": [
        {"t": "Hold an official board sitting on Thursday 26 November, two to three hours.", "own": "Both sides", "when": "26 Nov"},
        {"t": "Keep the first sessions internal, with no external educationists yet.", "own": "Both sides", "when": "26 Nov"},
        {"t": "Run two to four sessions over seven to ten days and reach a conclusion, with the time needed to execute, by the third.", "own": "Both sides", "when": "Early Dec"},
        {"t": "Explain the position on the two-year budget at the next sitting.", "own": "PIHS side", "when": "26 Nov"},
        {"t": "Share content channels and contacts for the market survey of new programmes.", "own": "PIHS side", "when": "This week"},
        {"t": "Write the minutes of the sittings and circulate them.", "own": "Shareholder side", "when": "After each sitting"},
    ],
    "confirm": [
        "Monthly rent: Rs 70 lakh as cited against Rs 4.0M to Rs 4.4M in the accounts, and whether the larger figure covers the medical college and hospital space.",
        "The date of the second medical college inspection.",
        "When the first sponsor tranche will arrive.",
    ],
}

M24 = {
    "id": "notes-24nov",
    "title": "Meeting notes: management working session, 24 November 2026",
    "short": "Management working session",
    "date": "2026-11-24",
    "venue": "Bahria Town, Rawalpindi",
    "format": "Working session, about 70 minutes across four recordings",
    "present": "Management side only: six participants from the shareholder side and the management team. The PIHS side was not present.",
    "purpose": "To review the FY 2025-26 accounts and the discussion of 23 November, set out the management team's position and proposals, and prepare the agenda for the board sittings.",
    "matters": [
        {"h": "FY 2025-26 accounts", "doc": "annual-accounts-fy26", "p": [
            "The management accounts, with 22 Board adjustments approved on 11 November 2026, show revenue of Rs 263.8M, operating costs of Rs 170.4M and a surplus of Rs 92.6M. The team described this as about Rs 9 crore of profit booked on an accrual basis.",
            "The year closed with Rs 1.39M in hand because Rs 133.7M went to lenders, owners and related parties.",
            "Monthly revenue fell from Rs 22M to Rs 33M in Fall 2025 to about Rs 15.1M from April 2026."]},
        {"h": "Rent", "doc": "funds-report-jul-oct26", "p": [
            "Rent charged in FY 2025-26 was Rs 50.45M against Rs 40.7M paid, leaving Rs 19.5M owed at 30 June 2026.",
            "From July to October 2026, Rs 17.6M fell due against Rs 11.63M paid, so arrears grew by about Rs 5.97M.",
            "Rate positions: Rs 35 per sq ft from the shareholder side and Rs 27 from the PIHS side. A market reference of Rs 100 per sq ft on a six-month term was reported and is to be verified."]},
        {"h": "Owner accounts and related parties", "doc": "wajid-statement-fy26", "p": [
            "Owner drawings were Rs 42.0M in FY 2025-26. The principal owner drew Rs 26.7M against Rs 15.2M shown as owed to him on loan account, a net Rs 11.45M taken out. His statement has been prepared for line-by-line verification.",
            "From July to October 2026, Rs 18.69M (23.5% of fees collected) went to the owner side through related institutions, drawings and fees kept directly."]},
        {"h": "Governance and authority", "doc": "ncapital-performance-review", "p": [
            "The management team said it had worked as management voluntarily, without a mandate, and that responsibility and blame for decisions it did not take had landed on it.",
            "It said reforms cannot hold while its decisions can be overruled, and that it had been sidelined for about two months since the admissions meeting.",
            "It described how the institution runs: relationships with staff, investors, partners and regulators are handled by one person, informally."]},
        {"h": "Work in progress", "doc": None, "p": [
            "The accounting set-up needs at least three more months.",
            "A two-year budget was prepared but not taken forward.",
            "About 50 scholarship applications are pending. A procedure and a tracking measure were built, with reviews at 10 days, 90 days and six months.",
            "About 400 sponsored students were taken in with food and lodging, and no payment had arrived. Salaries for the quarter come first."]},
        {"h": "Proposals and options presented", "doc": None, "p": [
            "Option one: the shareholder side takes a board seat and the management team runs operations, with a monthly amount and the rent covered by the institution.",
            "Option two: a variant of the first, with the board meetings run by the management team and the shareholder side sitting above them.",
            "Option three: settle past matters, including unpaid profits on existing equity and the share position. The final wording of all three is to be confirmed.",
            "The shareholder side asked for a working model that every party can accept, rather than one that serves one side, and said time would be given if the institution commits to the direction agreed."]},
    ],
    "grievances": [
        {"by": "mt", "th": "gov", "t": "Management decisions are overruled or vetoed, so reforms do not hold.", "doc": None},
        {"by": "mt", "th": "gov", "t": "The team has been sidelined for about two months since the admissions meeting.", "doc": None},
        {"by": "mt", "th": "gov", "t": "The team worked without a mandate, contract or authority, and carried the blame for decisions it did not take.", "doc": None},
        {"by": "mt", "th": "fin", "t": "The prepared two-year budget was not taken forward.", "doc": "budget-fy27"},
        {"by": "mt", "th": "ppl", "t": "Key appointments and board positions were decided without the team.", "doc": None},
        {"by": "mt", "th": "ppl", "t": "The team is treated as employees rather than as the management it was asked to be.", "doc": None},
        {"by": "mt", "th": "acad", "t": "The scholarship procedure and tracking measure the team built were disrupted.", "doc": None},
        {"by": "mt", "th": "fin", "t": "It is unclear how much of the year's booked profit was taken out.", "doc": "wajid-statement-fy26"},
        {"by": "sh", "th": "gov", "t": "In four years the shareholder side has received no profit and no share transfer.", "doc": None},
        {"by": "sh", "th": "fin", "t": "The accounts show a surplus of Rs 92.6M but cash of Rs 1.39M at year end.", "doc": "annual-accounts-fy26"},
        {"by": "sh", "th": "rent", "t": "Rent is below the market rate and arrears are rising.", "doc": "funds-report-jul-oct26"},
        {"by": "sh", "th": "fin", "t": "Most payments are made in cash, against the Accounts Manual.", "doc": "funds-report-jul-oct26"},
        {"by": "sh", "th": "adm", "t": "No one owns marketing; it is not the management lead's job and it has no resource.", "doc": None},
        {"by": "sh", "th": "gov", "t": "Relationships with regulators, investors and partners run informally through one person.", "doc": None},
    ],
    "proposals": [
        {"by": "mt", "t": "A governance role at board level for the management side, above day-to-day management."},
        {"by": "mt", "t": "A written charter that limits executive authority and sets decision rights."},
        {"by": "mt", "t": "A mandate of 12 to 18 months for the management team."},
        {"by": "mt", "t": "A finance manager, and outsourced marketing with a named owner."},
        {"by": "mt", "t": "Partners for finance, marketing, content and AI brought in to the institution."},
        {"by": "mt", "t": "Four months to put the financial arrangements right."},
        {"by": "sh", "t": "Start the board sitting from the two-year budget and its variances."},
        {"by": "sh", "t": "Each lead presents work done for 15 minutes, with evidence."},
        {"by": "sh", "t": "Rules for running together: money arrives on time and executive authority is limited."},
        {"by": "sh", "t": "Rent at Rs 35 per sq ft, from the first year."},
        {"by": "sh", "t": "A working model that every party can accept, with time given if the direction is committed."},
    ],
    "agreed": [
        {"t": "Circulate the agenda with grievances from both sides, answers and options.", "own": "Shareholder side", "when": "Wed 25 Nov evening"},
        {"t": "Hold two board sittings.", "own": "Both sides", "when": "Thu 26 and Sat 28 Nov"},
        {"t": "Each lead presents work done for 15 minutes, with evidence.", "own": "Management team", "when": "26 Nov"},
        {"t": "Present the budget against actuals.", "own": "Finance Office", "when": "26 Nov"},
        {"t": "Share pre-reads: budgets, the deal and rent agreements, and decisions to date.", "own": "Both sides", "when": "Before 26 Nov"},
    ],
    "confirm": [
        "The wording of the three options and the amounts referenced in them.",
        "The market rent reference: source, area and term.",
        "Who holds the Rs 21.2M bank facility, and the opening balances at 1 July 2025.",
    ],
}

# ---------------------------------------------------------------- revision of 26 Nov 2026
# Held back for this meeting, on the management side's notes: the options presented, the point that the team is
# treated as employees, and points likely to turn the sitting into a dispute (owner accounts, share valuation,
# authority of individuals, rate positions now settled by the lease documents).
def _drop(lst, *frags):
    return [x for x in lst if not any(f in (x if isinstance(x, str) else x.get('t', x.get('h', ''))) for f in frags)]

for _m in (M23, M24):
    for _x in _m['matters']:
        _x['p'] = _drop(_x['p'], 'share valuation', 'Rate positions', 'went to lenders, owners')
M23['matters'] = [x for x in M23['matters'] if x['p']]
for _x in M23['matters']:
    if _x['h'] == 'Premises and rent':
        _x['p'] = [t.replace('The rate discussed was about Rs 27 per sq ft a month against a nearby market rate of Rs 30 to 35. ', '') for t in _x['p']]
M23['proposals'] = _drop(M23['proposals'], 'lease the space directly')
M23['grievances'] = _drop(M23['grievances'], 'senior salaries', 'share valuation', 'one person', 'Rs 27 per sq ft')
M23['confirm'] = ['Monthly rent: since confirmed by the affidavit and lease of February 2026 as Rs 4.4M for PIHS and Rs 2.6M for the medical college, Rs 7.0M in total.' if c.startswith('Monthly rent') else c for c in M23['confirm']]
M24['matters'] = [x for x in M24['matters'] if x['h'] not in ('Owner accounts and related parties', 'Governance and authority', 'Proposals and options presented')]
for _x in M24['matters']:
    if _x['h'] == 'FY 2025-26 accounts':
        _x['p'] = [t if 'Rs 1.39M' not in t else 'The year closed with Rs 1.39M in hand.' for t in _x['p']] + (['The year closed with Rs 1.39M in hand.'] if not any('1.39M' in t for t in _x['p']) else [])
    if _x['h'] == 'Work in progress':
        _x['p'] = _drop(_x['p'], 'Salaries for the quarter')
M24['proposals'] = []
M24['grievances'] = [g for g in M24['grievances'] if any(k in g['t'] for k in ('two-year budget', 'cash at year end', 'Rs 1.39M', 'Most payments', 'No one owns marketing'))]
M24['agreed'] = [dict(a, t='Circulate the agenda with grievances from both sides.') if a['t'].startswith('Circulate the agenda') else a for a in M24['agreed']]
M24['confirm'] = _drop(M24['confirm'], 'three options', 'market rent reference')
M24['purpose'] = 'To review the FY 2025-26 accounts and the discussion of 23 November, and prepare the agenda for the board sitting.'

# 26 Nov revision: one management side; marketing raised by the PIHS side; rent disagreement held back;
# the management side's own points from its working session and the delivery brief.
for _x in M23['matters']:
    if _x['h'] == 'Premises and rent':
        _x['p'] = [t for t in _x['p'] if not t.startswith('Rent has been paid irregularly')]
        _x['p'] = [t.replace(', and below about Rs 70 to 100 per sq ft of earnings it is better off leasing the space directly', '') for t in _x['p']]
M23['grievances'] = [g for g in M23['grievances'] if not g['t'].startswith('Rent is paid irregularly') and 'No marketing ran' not in g['t']]
M23['grievances'].insert(3, {'by': 'pihs', 'th': 'adm', 't': 'No marketing ran in the peak admissions season.', 'doc': None})
M24['grievances'] = [dict(g, by='sh') for g in M24['grievances']] + [
    {'by': 'sh', 'th': 'gov', 't': 'Policies, SOPs and the Code of Conduct are drafted but still await Board approval.', 'doc': 'exec-delivery-brief'},
    {'by': 'sh', 'th': 'gov', 't': 'There is no written delegation of authority, so agreed decisions can be reversed later.', 'doc': None},
    {'by': 'sh', 'th': 'fin', 't': 'Payments are made outside the approved payment workflow.', 'doc': 'exec-delivery-brief'},
    {'by': 'sh', 'th': 'adm', 't': 'Salary delays make it hard to keep staff.', 'doc': 'exec-delivery-brief'},
]
SIDES['sh'] = 'Management side'
SIDES['mt'] = 'Management side'
def _ms(t):
    return t.replace('Shareholder side', 'Management side').replace('shareholder side', 'management side')
for _m in (M23, M24):
    _m['present'] = _ms(_m['present'])
    for _x in _m['matters']: _x['p'] = [_ms(t) for t in _x['p']]
    for k in ('grievances', 'proposals'):
        for g in _m[k]: g['t'] = _ms(g['t'])
    for a in _m['agreed']: a['own'] = _ms(a['own'])
M23['grievances'] = [g for g in M23['grievances'] if not g['t'].startswith('The two-year budget and financial reporting')]
M23['grievances'] = [dict(g, t='There are no agreed KPIs for any role.') if g['t'].startswith('No one owns last year') else g for g in M23['grievances']]
M23['proposals'] = [p for p in M23['proposals'] if not p['t'].startswith('Hold rent to 10%')]
M23['proposals'] = [dict(p, t='Agree KPIs for every role from next year.') if p['t'].startswith('Hold management to account') else p for p in M23['proposals']]
M24['present'] = 'Management side only: six participants. The PIHS side was not present.'

# visual notes: key numbers per meeting and an icon and lead number per matter
M23['kpis'] = [{'v': '18 of 100', 'l': 'Allied Health seats filled'}, {'v': '120 of 200', 'l': 'BSN cohort after refunds'},
               {'v': '4 of 175', 'l': 'Pharmacy students remaining', 'tone': 'red'}, {'v': '36', 'l': 'Nursing colleges in Islamabad, from one'}]
M24['kpis'] = [{'v': 'Rs 263.8M', 'l': 'Revenue, FY 2025-26'}, {'v': 'Rs 92.6M', 'l': 'Surplus, 35%', 'tone': 'good'},
               {'v': 'Rs 1.39M', 'l': 'Cash at 30 June 2026', 'tone': 'red'}, {'v': 'Rs 15.1M', 'l': 'Monthly revenue since April'}]
_MI = {
    'Programmes and enrolment': ('graduation-cap', '2,000', 'students, including 400 sponsored'),
    'Why admissions fell in 2026': ('trending-down', '10% to 20%', 'pass rate on the university entry test'),
    'Marketing and admissions': ('megaphone', '150 to 170', 'leads a day under the earlier set-up'),
    'Medical college and hospital': ('heart-pulse', '350', 'hospital staff; NOC targeted end December'),
    'Contracts and new revenue': ('file-text', 'Rs 15 crore', 'BSN contract over four years, about 80% agreed'),
    'Premises and rent': ('building-2', '1 year', 'to settle a 5 to 10 year plan for the premises'),
    'Finance, reporting and governance': ('book-open', None, None),
    'Campus use and new lines of business': ('zap', '800', 'resident students on campus'),
    'FY 2025-26 accounts': ('book-open', '35%', 'surplus on revenue'),
    'Rent': ('building-2', None, None),
    'Work in progress': ('list-checks', '50', 'scholarship applications pending'),
}
for _m in (M23, M24):
    for _x in _m['matters']:
        i, v, l = _MI.get(_x['h'], ('file-text', None, None))
        _x['i'] = i
        if v: _x['k'] = {'v': v, 'l': l}

# 26 Nov: premium room and diversification points held back; resident students kept as a proposal
M23['grievances'] = [g for g in M23['grievances'] if 'premium space' not in g['t'] and 'diversification' not in g['t']]
M23['proposals'] = [p for p in M23['proposals'] if 'premium room' not in p['t']]
M23['proposals'] = [dict(p, t='Use the 800 resident students and the campus for remote work, BPO or medical billing through a licensed partner.') if p['t'].startswith('Use the resident students') else p for p in M23['proposals']]

for _x in M23['matters']:
    _x['p'] = [t.replace('; leasing space directly, for example as a hostel; and repurposing the premium room.', '.').replace('; and repurposing the premium room.', '.') for t in _x['p']]

import sys as _s; _s.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from meetings2 import MEETINGS2
MEETINGS = [M23, M24] + MEETINGS2

if __name__ == "__main__":
    out = pathlib.Path(__file__).resolve().parent.parent / "data" / "meetings.json"
    out.write_text(json.dumps({"sides": SIDES, "themes": THEMES, "meetings": MEETINGS}, indent=1, ensure_ascii=False))
    print("wrote", out)
