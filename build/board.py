"""Content of the PIHS data room: categories, the board meeting space and its sections.
Every figure comes from a document in the room. Amounts in PKR. Writes data/board.json.
Run: python3 -I build/board.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import delivery as Dv
import sitting2 as S2
import sitting2b as S2B
import mktdir as MD

ROOT = pathlib.Path(__file__).resolve().parent.parent

# ------------------------------------------------------------------ data room categories
CATS = [
    {'k': 'board', 'n': 'Board papers', 'i': 'presentation', 'd': 'The agenda and each section of both sittings of the board meeting, 26 and 28 November, as PDFs.'},
    {'k': 'meetings', 'n': 'Meetings', 'i': 'message-square', 'd': 'Notes of each meeting from 23 November to 21 December.'},
    {'k': 'finance', 'n': 'Accounts and finance', 'i': 'banknote', 'd': 'Annual accounts, funds report and working files.'},
    {'k': 'budget', 'n': 'Budget', 'i': 'calculator', 'd': 'Budget FY 2026-27 with the projection to FY 2028-29.'},
    {'k': 'people', 'n': 'People and payroll', 'i': 'users', 'd': 'Payroll, open posts, new inductions and the organogram.'},
    {'k': 'premises', 'n': 'Premises and lease', 'i': 'building-2', 'd': 'Affidavit and lease agreement for Nayyer Complex.'},
    {'k': 'reports', 'n': 'Management reports', 'i': 'clipboard-list', 'd': 'Reports to the Chairman and outside reviews.'},
    {'k': 'marketing', 'n': 'Marketing and admissions', 'i': 'megaphone', 'd': 'The marketing landscape and plan, and the ambassador programme.'},
    {'k': 'policies', 'n': 'Policies and manuals', 'i': 'file-text', 'd': 'Code of Conduct, administration, admissions and scholarship manuals for approval.'},
    {'k': 'strategy', 'n': 'Way forward', 'i': 'route', 'd': 'Institutional options, the decision brief and paper, and the landscape research.'},
]

# ------------------------------------------------------------------ timeline of events
EVENTS = [
    {'d': '2022-01-01', 't': 'Medical college grace period begins', 's': 'Rent-free period to set up the medical and dental college, to 31 Dec 2025.', 'k': 'premises', 'doc': 'lease-pmdc-2026'},
    {'d': '2022-04-01', 't': 'Lease of Nayyer Complex begins', 's': '250,000 sq ft of covered area leased in the name of the Chairman of PIHS.', 'k': 'premises', 'doc': 'affidavit-feb2026'},
    {'d': '2023-04-01', 't': 'Rental discount begins', 's': 'Runs to Dec 2027, settled through a shareholding in PIHS.', 'k': 'premises', 'doc': 'affidavit-feb2026'},
    {'d': '2025-07-01', 't': 'Management team engaged', 's': 'Finance, operations and reporting support begins.', 'k': 'people'},
    {'d': '2026-01-01', 't': 'Space split into two leases', 's': '125,000 sq ft to PIHS and 125,000 sq ft to the medical college.', 'k': 'premises', 'doc': 'affidavit-feb2026'},
    {'d': '2026-02-02', 't': 'Affidavit signed', 's': 'Ownership, lease split, 8% annual increase and the holding structure.', 'k': 'premises', 'doc': 'affidavit-feb2026'},
    {'d': '2026-02-04', 't': 'Medical college lease signed', 's': '33 years, January 2026 to December 2058.', 'k': 'premises', 'doc': 'lease-pmdc-2026'},
    {'d': '2026-06-30', 't': 'Financial year 2025-26 closes', 's': 'Revenue Rs 263.8M, surplus Rs 92.6M.', 'k': 'finance', 'doc': 'annual-accounts-fy26'},
    {'d': '2026-10-21', 't': 'Executive delivery brief', 's': 'Eleven workstreams reported to the Chairman.', 'k': 'reports', 'doc': 'exec-delivery-brief'},
    {'d': '2026-10-28', 't': 'Funds report, July to October', 's': 'Every receipt and payment for the first four months.', 'k': 'finance', 'doc': 'funds-report-jul-oct26'},
    {'d': '2026-11-11', 't': 'Accounts adjustments approved', 's': '22 adjusting entries to the FY 2025-26 accounts.', 'k': 'finance', 'doc': 'annual-accounts-fy26'},
    {'d': '2026-11-23', 't': 'Meeting with the PIHS side', 's': 'Premises visit and discussion.', 'k': 'meetings', 'doc': 'notes-23nov'},
    {'d': '2026-11-24', 't': 'Management working session', 's': 'Accounts, governance and the board agenda.', 'k': 'meetings', 'doc': 'notes-24nov'},
    {'d': '2026-11-26', 't': 'Board meeting, sitting I', 's': 'The year in review, the accounts, matters raised and the year ahead.', 'k': 'board', 'link': '#/board/agenda', 'doc': 'notes-26nov'},
    {'d': '2026-11-28', 't': 'Board meeting, sitting II', 's': 'Accounts adjustments, creditors, budget, organisation, marketing, manuals and the way forward.', 'k': 'board', 'link': '#/board/s2-agenda'},
    {'d': '2026-11-30', 't': 'Follow-up sitting', 's': 'Degree route: the two affiliating universities compared.', 'k': 'board', 'link': '#/board/s2-options'},
    {'d': '2026-12-04', 't': 'Meeting on accounts and rent', 's': 'Loan records, the rent schedule and the use of the premises.', 'k': 'board', 'link': '#/board/rent'},
    {'d': '2027-12-31', 't': 'Rental discount ends', 's': 'The settlement through shareholding covers the discount to this date.', 'k': 'premises', 'doc': 'affidavit-feb2026'},
    {'d': '2028-01-01', 't': 'Medical college rent steps up', 's': 'Rs 42.5 lakh a month under the lease.', 'k': 'premises', 'doc': 'lease-pmdc-2026'},
    {'d': '2029-01-01', 't': '8% a year from here', 's': 'Annual increase applies until the lease ends.', 'k': 'premises', 'doc': 'lease-pmdc-2026'},
    {'d': '2058-12-31', 't': 'Medical college lease ends', 's': 'Vacant possession returns to the owners.', 'k': 'premises', 'doc': 'lease-pmdc-2026'},
]

# ------------------------------------------------------------------ agenda (under 3 hours, no times)
# Order: look back first (report, accounts, business review), then hear both sides, then plan the year ahead.
AGENDA = [
    {'t': 'Opening and background', 'by': 'Chair', 's': 'background', 'docs': []},
    {'t': 'The year in review', 'by': 'Management team', 's': 'review', 'docs': ['exec-delivery-brief']},
    {'t': 'Financial accounts FY 2025-26', 'by': 'Finance Office', 's': 'accounts', 'docs': ['annual-accounts-fy26', 'funds-report-jul-oct26', 'wajid-liabilities']},
    {'t': 'Business review: what worked and what did not', 'by': 'Management team', 's': 'business', 'docs': ['budget-fy27']},
    {'t': 'Matters raised by both sides', 'by': 'Both sides', 's': 'matters', 'docs': ['notes-23nov', 'notes-24nov']},
    {'t': 'People and organisation', 'by': 'Management team', 's': 'people', 'docs': ['payroll-oct26', 'hr-vacancies-nov26', 'hr-inductions']},
    {'t': 'Premises and rent', 'by': 'Management side', 's': 'rent', 'docs': ['affidavit-feb2026', 'lease-pmdc-2026']},
    {'t': 'Budget FY 2026-27 and the year ahead', 'by': 'Finance Office', 's': 'budget', 'docs': ['budget-fy27']},
    {'t': 'Close: decisions, actions and next meeting', 'by': 'Chair', 's': None, 'docs': []},
]
FLOW = [
    {'t': 'Look back', 'i': 'history', 'x': 'The year in review, the accounts and the business review.', 'items': [2, 4]},
    {'t': 'Hear both sides', 'i': 'message-square', 'x': 'The matters each side raised before the board.', 'items': [5, 5]},
    {'t': 'Plan the year ahead', 'i': 'target', 'x': 'People, premises and the budget.', 'items': [6, 8]},
]

# ------------------------------------------------------------------ grievances (raised before the board; heated points held back)
GRIEV = {
    'pihs': [
        ('trending-down', 'The nursing market is saturated: 36 colleges in Islamabad, charging Rs 30,000 to Rs 1 lakh a semester.'),
        ('megaphone', 'No marketing ran in the peak admissions season.'),
        ('users', 'Student numbers are too small for the cost and staff structure.'),
        ('building-2', 'About one year remains to settle a 5 to 10 year plan for the premises.'),
        ('map-pin', 'New faculty and staff leave within a week because of the road.'),
        ('shield-check', 'Inspection teams complain about the location and the journey.'),
        ('graduation-cap', 'The university passed only 10% to 20% of applicants and did not hold a second entry test.'),
        ('wallet', 'The finance function is weak and runs on ad hoc arrangements.'),
        ('scale', 'Fee standardisation went ahead against the PIHS side\'s view and led to the strike and refunds.'),
    ],
    'sh': [  # management side: 23 Nov discussion, 24 Nov working session and the delivery brief
        ('file-text', 'Policies, SOPs and the Code of Conduct are drafted but still await Board approval.'),
        ('scale', 'There is no written delegation of authority, so agreed decisions can be reversed later.'),
        ('calculator', 'A two-year budget was prepared but not taken forward.'),
        ('book-open', 'The FY 2024-25 accounts have not been received.'),
        ('network', 'The organogram was drawn but never put in place, and roles have no agreed targets.'),
        ('megaphone', 'Marketing has no owner and no dedicated team.'),
        ('banknote', 'Most payments are made in cash and outside the approved payment workflow.'),
        ('wallet', 'The accounts show a surplus of Rs 92.6M but only Rs 1.39M of cash at year end.'),
        ('users', 'Salary delays make it hard to keep staff.'),
        ('heart', 'The sponsored batch runs at a loss.'),
    ],
}

def gkeys(side):   # a stable key per point, so notes added against it survive reordering
    import hashlib
    return [(i, t, side + '-' + hashlib.md5(t.encode()).hexdigest()[:8]) for i, t in GRIEV[side]]


HIGHLIGHTS = [  # from the management team's delivery brief and the accounts
    ('calendar-check', 'Classes run to an academic calendar and timetable, against fewer than 10% held before.'),
    ('network', 'Department heads are in post and work to written workflows.'),
    ('file-text', 'Policies, the SOP directory and the Code of Conduct are drafted.'),
    ('book-open', 'Full FY 2025-26 accounts are prepared, with banks reconciled.'),
    ('calculator', 'A budget for FY 2026-27, with a projection to FY 2028-29, is prepared.'),
    ('users', 'Payroll runs on attendance, and most faculty are paid through the bank.'),
    ('monitor', 'The LMS handles enrolment, fee vouchers, defaulter blocks and exam registration.'),
    ('graduation-cap', 'August exams ran to the manual, and a mock final was held in November.'),
]

# business review: one row per area, what worked and what did not, each with its evidence
REVIEW = [
    {'i': 'graduation-cap', 'a': 'Students and demand',
     'w': 'Nursing still carries the institute: BSN and Post-RN hold about 63% of students and 79% of budgeted fees.',
     'n': 'The 2026 intake fell far short of the seats on offer. Allied Health filled 18 of 100, and Pharm-D kept 4 of 175 after refunds.'},
    {'i': 'line-chart', 'a': 'Revenue and pricing',
     'w': 'The teaching business earned Rs 263.8M in FY 2025-26, 82% of it from tuition.',
     'n': 'Monthly revenue fell from Rs 33.1M in November 2025 to Rs 15.1M in June 2026. PIHS charges about Rs 1.5 lakh a semester, while rivals ask Rs 30,000 to Rs 1 lakh.'},
    {'i': 'megaphone', 'a': 'Marketing and admissions',
     'w': 'An in-house admissions CRM now records every lead and follow-up.',
     'n': 'No marketing ran in the April to July 2026 admissions window. Marketing was 2% of revenue last year, and Rs 0.7M of the Rs 6.4M first-quarter budget was spent.'},
    {'i': 'banknote', 'a': 'Cash and collections',
     'w': 'Collections in the first quarter of FY 2026-27 ran ahead of budget: Rs 69.7M against Rs 62.2M.',
     'n': 'Cash stayed thin: Rs 1.39M at 30 June 2026 against a surplus of Rs 92.6M. The budget expects a quarter of gross fees to go uncollected.'},
    {'i': 'building-2', 'a': 'Costs and premises',
     'w': 'Running costs of Rs 170.4M left a 35% surplus in FY 2025-26.',
     'n': 'Costs are now set to grow faster than revenue. The FY 2026-27 budget has Rs 274.0M of costs against Rs 248.7M of revenue, and rent rises to 22% of revenue.'},
    {'i': 'users', 'a': 'People',
     'w': 'Department heads are in post, and payroll runs on attendance.',
     'n': '33 posts are open, including senior faculty in DPT, Pharm-D and Allied Health, and the road makes new staff hard to keep.'},
    {'i': 'network', 'a': 'Operations and governance',
     'w': 'Classes run to a calendar, exams follow the manual, and the LMS runs enrolment and fee vouchers.',
     'n': 'Policies, SOPs, the Code of Conduct and the budget are drafted but not yet approved, so the year ran without agreed targets.'},
]
SEATS = [('BSN cohort after refunds', 120, 200), ('Allied Health, 2026 intake', 18, 100), ('Pharm-D, three batches', 4, 175)]
# benchmarks researched for the earlier financial paper (sources listed with the card)
S_OECD = ('OECD, The Financial Sustainability of Higher Education', 'https://www.oecd.org/en/publications/the-financial-sustainability-of-higher-education_f544ccfe-en/full-report/component-5.html')
S_BUZZ = ('Buzzacott, Further Education benchmarking report 2026', 'https://www.buzzacott.co.uk/insights/further-education-benchmarking-report-2026')
S_UPCEA = ('UPCEA 2024 higher education marketing survey', 'https://upcea.edu/?p=95643')
S_UPCEA2 = ('UPCEA and Search Influence, cost per enrolled student, July 2024', 'https://upcea.edu/?p=88431')
S_PNMC = ('PNMC, Establishment of nursing educational institutions (degree programmes), 2021', 'https://pnmc.gov.pk/wp-content/uploads/2023/03/ESTABLISHMENT-NURSING-EDUCATIONAL-INSTITUTIONS-DEGREE-PROGRAMS-2021.pdf')
S_HECV = ('HEC, Guidelines for engagement of visiting faculty: student-teacher ratio counts full-time faculty only', 'https://www.hec.gov.pk/english/policies/Documents/Guidelines%20for%20Engagement%20of%20Visiting%20Faculty%20in%20Higher%20Education%20Institutions.pdf')
S_FUCN = ('Foundation University College of Nursing, BSN fee structure', 'https://www.fush.fui.edu.pk/index.php/fee-structure-policy-for-nursing-programs')
S_RCN = ('Rawal College of Nursing, BSN fee structure 2025-29', 'https://rihs.edu.pk/pages/Nursing_Fee_Structure.php')
S_PINC = ('Pak International Nursing College, Peshawar, BSN fee structure 2025-26', 'https://pimc.edu.pk/wp-content/uploads/2025/09/Fee-Structure-for-BSN-Generic-Session-2025-26.pdf')
S_ILM = ('ilmkidunya, BS Nursing fee list (Green International University)', 'https://www.ilmkidunya.com/bsn/fee')

# each benchmark: what PIHS scores, how it was worked out, what the benchmark is and where it comes from
BENCH = [
    {'i': 'users', 'l': 'Staff costs, % of revenue', 'u': '%', 'max': 70, 'band': [50, 65], 'bl': '50% to 65% of income',
     'marks': [['FY 2025-26', 20.2], ['FY 2026-27 budget', 38.8]],
     'f': 'Salaries and wages divided by revenue',
     'calc': [('FY 2025-26: Rs 53.2M of salaries on Rs 263.8M of revenue', '20.2%'), ('FY 2026-27 budget: Rs 96.4M on Rs 248.7M', '38.8%')],
     'docs': ['annual-accounts-fy26', 'budget-fy27'],
     'b': 'Colleges and universities spend about two-thirds of their budget on staff. Colleges that keep staff costs under 60% of income are the ones that make a surplus.',
     'src': [S_OECD, S_BUZZ],
     'read': 'PIHS runs on a thin team. That explains the high FY 2025-26 margin, and also the 33 open posts and the faculty gap below.'},
    {'i': 'graduation-cap', 'l': 'Nursing students per full-time teacher', 'u': ':1', 'max': 160, 'band': [0, 50], 'bl': 'No more than 50 for classroom teaching',
     'marks': [['October 2026', 154]],
     'f': 'Nursing students divided by full-time nursing faculty',
     'calc': [('BSN and Post-RN students in the FY 2026-27 budget', '1,080'), ('Full-time nursing faculty on the October payroll (1 assistant professor, 5 lecturers, 1 demonstrator)', '7'), ('Students per full-time teacher', '154')],
     'docs': ['budget-fy27', 'payroll-oct26'],
     'b': 'PNMC sets 1 teacher to 50 students for classroom teaching, 1 to 20 for tutorials and 1 to 10 for clinical teaching, with at least 13 full-time nursing faculty for an intake of 50. HEC counts full-time faculty only.',
     'src': [S_PNMC, S_HECV],
     'read': 'The single largest compliance gap. About 22 full-time nursing faculty are needed for classroom teaching alone.'},
    {'i': 'building-2', 'l': 'Rent, % of revenue', 'u': '%', 'max': 70, 'band': [10, 20], 'bl': '10% target, 20% ceiling',
     'marks': [['FY 2025-26', 19.1], ['FY 2026-27 budget', 22.3]],
     'f': 'Rent charged divided by revenue',
     'calc': [('FY 2025-26: Rs 50.45M of rent on Rs 263.8M of revenue', '19.1%'), ('FY 2026-27 budget: Rs 55.5M on Rs 248.7M', '22.3%')],
     'docs': ['annual-accounts-fy26', 'budget-fy27'],
     'b': 'The management side\'s stated test, recorded in the 23 November notes: rent at about 10% of revenue, with 20% as the upper limit.',
     'src': [],
     'read': 'Rent is at the ceiling now and goes above it on the budget, because revenue falls while rent rises.'},
    {'i': 'megaphone', 'l': 'Marketing, % of revenue', 'u': '%', 'max': 70, 'band': [5.3, 11.9], 'bl': '5.3% median to 11.9% average',
     'marks': [['FY 2025-26', 1.9], ['FY 2026-27 budget', 9.4], ['Q1 FY 2026-27', 1.1]],
     'f': 'Marketing, admissions and events spend divided by revenue',
     'calc': [('FY 2025-26: Rs 5.1M on Rs 263.8M', '1.9%'), ('FY 2026-27 budget: Rs 23.3M on Rs 248.7M', '9.4%'), ('Q1 FY 2026-27: Rs 0.74M spent on Rs 69.7M collected', '1.1%')],
     'docs': ['annual-accounts-fy26', 'budget-fy27'],
     'b': 'Institutions spend a median 5.3% and an average 11.9% of revenue on marketing. Recruiting one undergraduate costs about USD 1,505 on average.',
     'src': [S_UPCEA, S_UPCEA2],
     'read': 'The budget is in the right range, but spending has not followed it, and the peak window was missed.'},
    {'i': 'line-chart', 'l': 'Operating margin', 'u': '%', 'max': 70, 'band': [7, 12], 'bl': 'About 9% for colleges with staff costs under 60%',
     'marks': [['FY 2025-26', 35.1], ['FY 2026-27 budget', -10.2]],
     'f': 'Operating surplus divided by revenue',
     'calc': [('FY 2025-26: Rs 92.6M surplus on Rs 263.8M', '35.1%'), ('FY 2026-27 budget: Rs 25.3M deficit on Rs 248.7M', '(10.2%)')],
     'docs': ['annual-accounts-fy26', 'budget-fy27'],
     'b': 'Colleges with staff costs below 60% of income averaged a 9.2% EBITDA margin.',
     'src': [S_BUZZ],
     'read': 'Last year\'s margin was far above the sector because of low staff costs. The budget swings to a loss as revenue falls and posts are filled.'},
    {'i': 'banknote', 'l': 'BSN tuition per semester', 'u': 'Rs k', 'max': 200, 'band': [118, 157], 'bl': 'Rs 118,000 to 157,000 at established colleges',
     'marks': [['PIHS', 150]],
     'f': 'Standard tuition per semester, before discounts',
     'calc': [('PIHS standard fee, from the 23 November notes', 'About Rs 150,000'), ('Smaller rivals in Islamabad, from the same notes', 'Rs 30,000 to 100,000')],
     'docs': ['notes-23nov'],
     'b': 'Foundation University College of Nursing charges Rs 157,000; Rawal College of Nursing Rs 150,000 to 155,000; Green International University Rs 135,000; Pak International Nursing College Rs 118,000 to 157,300 across the programme.',
     'src': [S_FUCN, S_RCN, S_ILM, S_PINC],
     'read': 'PIHS is priced with the established colleges, not the low-cost ones. It has to win on outcomes and placement, not price.'},
    {'i': 'circle-check', 'l': 'Seats filled', 'u': '%', 'max': 100, 'band': [85, 100], 'bl': '85% or more (our planning judgement)',
     'marks': [['BSN cohort', 60], ['Allied Health', 18]],
     'f': 'Students enrolled divided by seats offered',
     'calc': [('BSN cohort after refunds: 120 of 200', '60%'), ('Allied Health, 2026 intake: 18 of 100', '18%'), ('Pharm-D, three batches: 4 of 175', '2%')],
     'docs': ['notes-23nov'],
     'b': 'No published standard. HEC asks institutions to report the share of admission seats filled; 85% is our working threshold for a class that covers its teaching cost.',
     'src': [],
     'read': 'Volume is the root problem. Every other ratio improves if seats fill.'},
    {'i': 'wallet', 'l': 'Fees not collected, % of gross', 'u': '%', 'max': 70, 'band': [0, 10], 'bl': 'Under 10% with bank-only collection',
     'marks': [['FY 2026-27 budget', 25.0], ['FY 2025-26 provision', 5.5]],
     'f': 'Doubtful fees divided by gross fees',
     'calc': [('FY 2026-27 budget: Rs 91.2M doubtful on Rs 364.9M gross fees', '25.0%'), ('FY 2025-26: Rs 14.4M provision on Rs 263.8M revenue', '5.5%')],
     'docs': ['budget-fy27', 'annual-accounts-fy26'],
     'b': 'A working threshold drawn from the institution\'s own Accounts Manual, which requires fees to be paid into the bank.',
     'src': [],
     'read': 'The budget writes off a quarter of fees before the year starts. Bank-only collection is the cheapest revenue gain available.'},
    {'i': 'scale', 'l': 'Payments made in cash', 'u': '%', 'max': 80, 'band': [0, 5], 'bl': 'Petty cash only',
     'marks': [['FY 2025-26', 72.0], ['Jul to Oct 2026', 74.5]],
     'f': 'Payments made in cash divided by all payments',
     'calc': [('FY 2025-26, from the accounts working', '72%'), ('July to 26 October 2026: Rs 57.5M of Rs 77.2M paid in cash', '74.5%')],
     'docs': ['annual-accounts-fy26', 'funds-report-jul-oct26'],
     'b': 'The institution\'s Accounts Manual allows cash for petty items only.',
     'src': [],
     'read': 'Three rupees in four leave in cash, which makes payments hard to check against approvals.'},
]

PNMC = {'src': ('PNMC, Establishment of nursing educational institutions (degree programmes), 2021', 'https://pnmc.gov.pk/wp-content/uploads/2023/03/ESTABLISHMENT-NURSING-EDUCATIONAL-INSTITUTIONS-DEGREE-PROGRAMS-2021.pdf'),
        'norms': [('1 : 10', 'Clinical teaching and supervision'), ('1 : 20', 'Tutorials'), ('1 : 50', 'Classroom teaching'), ('13', 'Full-time nursing faculty, minimum for an intake of 50')],
        'x': 'With about 1,080 BSN and Post-RN students, the classroom ratio alone points to about 22 nursing faculty. The October payroll shows 10 in the Nursing department, including two trainee interns and one visiting member, and one post is open.'}

# new lines of business that fit what PIHS already has: nursing faculty, a hospital on site, 800 hostel residents, a campus and a CRM
NICHES = [
    {'i': 'globe', 't': 'Overseas nursing pathway', 'fit': 'Nursing is 79% of fees, and graduates already leave for the Gulf, the UK and Germany.',
     'ev': [('Nurses are the fastest-growing group of Pakistani professionals abroad, up 54% a year from 2019 to 2024, and Pakistan produces only about 5,600 nursing graduates a year.', 'https://www.dawn.com/news/1930496'),
            ('Germany is recruiting Pakistani nurses through recognition and adaptation programmes.', 'https://propakistani.pk/2026/04/17/germany-offer-job-opportunities-for-skilled-pakistani-nurses/'),
            ('Saudi Arabia opened posts for Pakistani female nurses at SAR 4,500 a month.', 'https://tribune.com.pk/story/2577030/saudi-arabia-opens-jobs-for-pakistani-nurses')],
     'what': 'English (OET or IELTS) and German language preparation, licensing exam coaching and placement through licensed recruiters, sold to current students and graduates.',
     'step': 'Sign one licensed recruitment partner and run a pilot cohort from the final-year BSN class.'},
    {'i': 'heart-pulse', 't': 'Midwifery programmes', 'fit': 'Uses the nursing faculty and the hospital on site for clinical hours.',
     'ev': [('Pakistan is short of about 82,000 midwives, with 2.2 per 10,000 people, half the global average.', 'https://propakistani.pk/2026/05/05/midwife-shortage-threatens-maternal-health-in-pakistan/'),
            ('A four-year BS Midwifery, approved by HEC, now runs alongside the two-year diploma, with a bridge for diploma holders.', 'https://www.dawn.com/news/1996930')],
     'what': 'BS Midwifery, and the PNMC Community Midwife (18 months) and Lady Health Visitor (2 years) diplomas.',
     'step': 'Check PNMC and university affiliation requirements and the clinical capacity of the hospital.'},
    {'i': 'microscope', 't': 'Allied health technologies', 'fit': 'The hospital on site gives the clinical placements these programmes need.',
     'ev': [('All allied health professionals must now register with the Allied Health Professionals Council, which also accredits the institutions that train them.', 'https://www.dentalnews.pk/29-Jan-2026/pakistan-mandatory-registration-allied-health-professionals'),
            ('Islamabad\'s public colleges run anaesthesia, radiology, lab, dental and cardiovascular technology at 25 seats each.', 'https://www.result.pk/educom/college-of-medical-technology-pims-admissions-2025-bs-degree-programs-52223.htm')],
     'what': 'Anaesthesia, operation theatre, radiology and medical lab technology, as BS degrees or shorter diplomas.',
     'step': 'Pick two disciplines through the market survey already agreed, given that Allied Health filled only 18 of 100 seats this year.'},
    {'i': 'clipboard-check', 't': 'Post-basic and short nursing certificates', 'fit': 'Working nurses study part-time, so these fill evenings and weekends without new buildings.',
     'ev': [('PNMC runs one-year post-basic specialty diplomas for registered nurses.', 'https://pnmc.gov.pk/diploma-programs/'),
            ('Peer colleges in Rawalpindi already sell perioperative nursing, midwifery and nursing assistant courses.', 'https://fush.fui.edu.pk/node/588')],
     'what': 'Critical care, operation theatre and paediatric nursing diplomas, and a certified nursing assistant course.',
     'step': 'Choose one specialty with the hospital and open it to working nurses in the next intake.'},
    {'i': 'monitor', 't': 'Medical billing and coding', 'fit': 'Uses the 800 hostel residents and the campus, as in the proposal under item 5.',
     'ev': [('NAVTTC has notified medical billing and coding as a three-month national vocational course.', 'https://pk.linkedin.com/in/faizahmadpahadi'),
            ('One new medical billing operation in Pakistan plans more than 1,000 jobs at a minimum salary of Rs 350,000.', 'https://tribune.com.pk/story/2579442/pakistan-targets-15-billion-in-it-exports-by-2030'),
            ('Call centre and BPO exports passed USD 300M in the first eleven months of FY 2025-26.', 'https://www.brecorder.com/news/amp/40428933')],
     'what': 'A three-month certificate, then paid remote work for graduates through a licensed billing partner.',
     'step': 'Agree terms with one licensed billing company and train a first batch of 30.'},
]

RC = [('FY 2025-26', 263.8, 170.4, 'Actual', 92.6), ('FY 2026-27', 248.7, 274.0, 'Budget', -25.3), ('FY 2027-28', 296.7, 289.6, 'Projection', 7.2), ('FY 2028-29', 337.1, 316.8, 'Projection', 20.3)]

# ------------------------------------------------------------------ people (Payroll Oct 2026; HR vacancy lists Nov 2026; HR induction summary)
PAY = {  # staff, monthly basic (Rs), excluding the five executive board posts not paid through payroll at present
    'acad': [('Dean', 1, 500000), ('Nursing', 10, 452500), ('Allied Health', 15, 684500), ('DPT', 5, 242500), ('Pharm-D', 4, 175000),
             ('FSc', 2, 64700), ('Subject specialists', 4, 137000), ('Quality (QEC)', 1, 55000), ('Lab and library', 1, 48000)],
    'adm': [('Administration and support', 34, 1269000), ('Student affairs', 6, 185000), ('Admissions', 5, 275000), ('IT', 4, 230000),
            ('Finance', 3, 215000), ('HR', 2, 130000), ('Examinations', 2, 70000)],
}
STAFF = sum(x[1] for g in PAY.values() for x in g)
BASIC = sum(x[2] for g in PAY.values() for x in g)
BANDS = [('Under Rs 30,000', 28), ('Rs 30,000 to 50,000', 43), ('Rs 50,000 to 100,000', 23), ('Rs 100,000 to 200,000', 4), ('Rs 200,000 and above', 1)]
VAC = {  # open posts (role, number) from the HR vacancy lists, with the HR Manager and Finance Manager added
    'acad': [('Nursing', [('Assistant Professor', 1)]),
             ('Allied Health', [('Associate Professor', 1), ('Assistant Professor', 1), ('Demonstrator', 3)]),
             ('DPT', [('Associate Professor', 1), ('Assistant Professor', 1), ('Lecturer', 2), ('Demonstrator', 3)]),
             ('Pharm-D', [('Associate Professor', 1), ('Assistant Professor', 1), ('Lecturer', 2), ('Demonstrator', 4)]),
             ('FSc', [('Assistant Professor', 1), ('Demonstrator', 2)]),
             ('Lab and library', [('Lab Incharge', 1)])],
    'adm': [('Admissions', [('Manager', 1), ('Admission Officer', 2)]),
            ('Administration and support', [('Hostel Warden', 1)]),
            ('Examinations', [('Office Assistant', 1)]),
            ('HR', [('HR Manager', 1), ('HR Assistant', 1)]),
            ('Finance', [('Finance Manager', 1)])],
}
VAC_OPEN = {k: sum(n for _, rows in v for _, n in rows) for k, v in VAC.items()}
INDUCT = {'acad': [('Allied Health', 10), ('Pharm-D', 8), ('Nursing', 7), ('Subject specialists', 4), ('DPT', 2), ('FSc', 1), ('IT', 1)],
          'adm': [('Office boys and cleaners', 9), ('Administration', 7), ('Student affairs', 5), ('Admissions', 3), ('Finance', 3), ('IT', 2), ('HR', 2), ('Office support', 1)]}

ORG = {
    'top': {'t': 'Board of Directors', 's': 'Approves policy, the budget and the organogram', 'i': 'landmark'},
    'exec': [('Chairman', 'crown'), ('Principal', 'school'), ('Managing Director', 'briefcase'), ('Examination Director', 'clipboard-check')],
    'blocks': [
        {'t': 'Academic block', 's': 'Led by the Dean', 'i': 'graduation-cap', 'k': 'acad'},
        {'t': 'Administration block', 's': 'Led by the Director Admin', 'i': 'building-2', 'k': 'adm'},
    ],
}
# per department: icon, responsibilities (from the delivery brief and meeting notes) and posts on the October 2026 payroll
DEPT = {
    'Dean': ('graduation-cap', ['Leads the academic block and the heads of department', 'Sets the academic calendar and timetables', 'Tracks attendance; 75% is required to sit exams'],
             [('Dean', 1)]),
    'Nursing': ('heart-pulse', ['Teaches the BSN and Post-RN programmes'], [('Assistant Professor', 1), ('Lecturer', 5), ('Demonstrator', 1), ('Visiting Faculty', 1), ('Trainee Intern', 2)]),
    'Allied Health': ('microscope', ['Teaches the Allied Health programmes', 'Runs the Allied Health labs'], [('Head of Department', 1), ('Assistant Professor', 1), ('Lecturer', 6), ('Demonstrator', 6), ('Lab Incharge', 1)]),
    'DPT': ('activity', ['Teaches the Doctor of Physical Therapy programme'], [('Head of Department', 1), ('Lecturer', 3), ('Demonstrator', 1)]),
    'Pharm-D': ('pill', ['Teaches the Doctor of Pharmacy programme'], [('Assistant Professor', 1), ('Lecturer', 3)]),
    'FSc': ('flask-conical', ['Teaches the FSc programmes'], [('Head of FSc', 1), ('Demonstrator', 1)]),
    'Subject specialists': ('book-open', ['Teach English and psychology across programmes'], [('Lecturer, English', 3), ('Lecturer, Psychology', 1)]),
    'Quality (QEC)': ('badge-check', ['Quality assurance and programme self-assessment'], [('Assistant Director', 1)]),
    'Lab and library': ('library', ['Runs the library and the lab stock'], [('Library Incharge', 1)]),
    'Administration and support': ('building-2', ['Operations, procurement, hostel, security, transport and maintenance', 'Works to the operations manual: 5 policies, 28 SOPs and 9 checklists'],
        [('Director Admin', 1), ('Admin Supervisor', 1), ('Admin Officer', 1), ('Corporate Secretary', 1), ('Office Assistant', 2), ('Procurement Assistant', 1), ('Girls Hostel Warden', 1),
         ('Maintenance staff', 5), ('Office boys and cleaners', 17), ('Security, driver and transport', 3), ('Imam', 1)]),
    'Student affairs': ('users', ['Runs the Student Affairs office and the complaints register', 'Applies the Code of Conduct'], [('Deputy Manager, Student Affairs and Compliance', 1), ('Office Assistant', 3), ('Trainee Intern', 2)]),
    'Admissions': ('user-plus', ['Handles enquiries and admissions, tracked in the admissions CRM', 'Keeps the student record room'], [('Admission Assistant', 3), ('Computer Operator', 1), ('Record Room Incharge', 1)]),
    'IT': ('monitor', ['Runs the LMS: enrolment, fee vouchers, defaulter blocks and exam registration', 'Official email, CCTV and IT equipment'], [('IT Manager', 1), ('IT Technician', 2), ('Demonstrator', 1)]),
    'Finance': ('banknote', ['Keeps the ledger, bank reconciliations and student receivables', 'Prepares the budget and financial reports'], [('Finance Manager', 1), ('Senior Finance Assistant', 1), ('Junior Finance Assistant', 1)]),
    'HR': ('id-card', ['Payroll register with attendance, leave and deductions', 'Staff contracts and the HR manual'], [('HR Manager', 1), ('HR Officer', 1)]),
    'Examinations': ('clipboard-check', ['Exam registration, eligibility and conduct to the exam manual'], [('Exam Office Assistant', 2)]),
}
assert all(sum(n for _, n in DEPT[d][2]) == st for g in PAY.values() for d, st, _ in g), 'posts must match payroll counts'


def org_nodes():
    out = {}
    for k, rows in PAY.items():
        vac = {g: sum(n for _, n in r) for g, r in VAC[k]}
        roles = dict(VAC[k])
        out[k] = [{'n': n, 's': st, 'o': vac.get(n, 0), 'i': DEPT[n][0], 'r': DEPT[n][1], 'p': DEPT[n][2], 'v': roles.get(n, [])} for n, st, _ in rows]
        for g, o in vac.items():
            if g not in {n for n, _, _ in rows}:
                out[k].append({'n': g, 's': 0, 'o': o})
    return out


# ------------------------------------------------------------------ rent (affidavit 2 Feb 2026, lease 4 Feb 2026, annual accounts, funds report)
AREA_TOTAL, AREA_PIHS, AREA_PMC = 250000, 125000, 125000
PIHS_RENT = {2025: 4.0, 2026: 4.4}   # Rs M a month: accounts (to Dec 2025) and funds report (from Jan 2026)
PMC_RENT = {2026: 2.6, 2027: 3.0, 2028: 4.25}   # lease clause 5
YEARS = list(range(2025, 2031))


def rent_year(y):
    p = PIHS_RENT.get(y) or round(PIHS_RENT[2026] * 1.08 ** (y - 2026), 3)
    m = 0.0 if y < 2026 else PMC_RENT.get(y) or round(PMC_RENT[2028] * 1.08 ** (y - 2028), 3)
    return p, m


RENT_ROWS = []
for y in YEARS:
    p, m = rent_year(y)
    RENT_ROWS.append({'y': y, 'pihs': p, 'pmc': m, 'tot': round(p + m, 3), 'psf': round((p + m) * 1e6 / AREA_TOTAL, 1),
                      'est_p': y >= 2027, 'est_m': y >= 2029})
MARKET = [  # asking rents on zameen.com, November 2026, Rs per sq ft a month
    {'l': 'Purpose-built college building, Park Road', 'a': '105,000 sq ft', 'v': round(4800000 / 105000, 1), 'u': 'https://zameen.com/Property/islamabad_park_road_big_college_university_building_park_road_chakshehzad_available-51549983-3485-4.html'},
    {'l': 'Large corner building, G-9/1', 'a': '75,000 sq ft', 'v': round(2000000 / 75000, 1), 'u': 'https://www.zameen.com/Property/g_9_g-9_1_commercial_building_for_rent-54555806-3384-4.html'},
    {'l': 'Building near NUST, H-13', 'a': '10,000 sq ft', 'v': 37.5, 'u': 'https://www.zameen.com/Property/h_13_capital_homes_building_for_rent-52913641-12947-4.html'},
    {'l': 'Hostel floor, H-13', 'a': '17,000 sq ft', 'v': 100.0, 'u': 'https://www.zameen.com/Property/islamabad_h-13_45_attached_bath_rooms_for_rent_near_nust-52955517-1039-4.html'},
]

# ------------------------------------------------------------------ sections of the board meeting space
D = lambda *ids: list(ids)
SECTIONS = [
    {'id': 'agenda', 'n': 0, 'nav': 'Agenda', 'i': 'clipboard-list', 'title': 'Agenda', 'lede': 'Nine items, under three hours. Open any item to see its section and documents.',
     'docs': [], 'blocks': [{'t': 'flow', 'items': FLOW}, {'t': 'agenda', 'sit': 's1'}]},
    {'id': 'background', 'nav': 'Background', 'i': 'history', 'title': 'Opening and background', 'lede': 'How we got here, from the lease in 2022 to the end of the medical college lease in 2058.',
     'docs': [], 'blocks': [{'t': 'timeline'}]},
    {'id': 'review', 'nav': 'Year in review', 'i': 'calendar-check', 'title': 'The year in review', 'lede': 'The management team\'s report on the past year: what it inherited, what it did and where each workstream stands.',
     'docs': D('exec-delivery-brief'),
     'blocks': [{'t': 'ilist', 'tone': 'good', 'h': 'Delivered this year', 'items': HIGHLIGHTS}, Dv.block()]},
    {'id': 'accounts', 'nav': 'Accounts FY 2025-26', 'i': 'book-open', 'title': 'Financial accounts FY 2025-26', 'lede': 'The year to 30 June 2026, after the 22 adjustments approved on 11 November.',
     'docs': D('annual-accounts-fy26', 'funds-report-jul-oct26', 'wajid-liabilities'),
     'blocks': [{'t': 'kpis', 'items': [{'v': 'Rs 263.8M', 'l': 'Revenue'}, {'v': 'Rs 170.4M', 'l': 'Operating costs'},
                                        {'v': 'Rs 92.6M', 'l': 'Surplus, 35%', 'tone': 'good'}, {'v': 'Rs 1.39M', 'l': 'Cash at 30 June', 'tone': 'red'}]},
                {'t': 'line', 'w': 'half', 'h': 'Revenue by month', 'unit': 'Rs M', 'cats': ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                 'v': [22.49, 26.81, 27.84, 24.14, 33.09, 25.71, 20.08, 20.11, 18.24, 15.03, 15.09, 15.12], 'doc': 'annual-accounts-fy26'},
                {'t': 'hbars', 'w': 'half', 'h': 'Where costs went', 'unit': 'Rs M', 'items': [('Salaries', 53.2), ('Rent', 50.5), ('Utilities', 14.7), ('Provision for doubtful fees', 14.4),
                                                                                  ('Exam costs', 12.1), ('Cafeteria', 6.6), ('Marketing', 5.1), ('All other costs', 13.7)]},
                {'t': 'split', 'h': 'Where revenue came from', 'unit': 'Rs M', 'items': [('Tuition', 215.8), ('Admission', 37.0), ('Exams', 10.9)]}]},
    {'id': 'business', 'nav': 'Business review', 'i': 'scale', 'title': 'Business review: what worked and what did not', 'lede': 'A high-level view, area by area, drawn from the accounts, the budget and the year\'s reports.',
     'docs': D('budget-fy27', 'annual-accounts-fy26', 'exec-delivery-brief', 'notes-23nov'),
     'blocks': [{'t': 'lead', 'x': 'PIHS is better run than a year ago, but fewer students now pay for a cost base that keeps growing.'},
                {'t': 'review', 'items': REVIEW},
                {'t': 'bench', 'h': 'PIHS against benchmarks', 'rows': BENCH},
                {'t': 'fill', 'w': 'half', 'h': 'Seats filled', 'items': SEATS, 'doc': 'notes-23nov'},
                {'t': 'rc', 'w': 'half', 'h': 'Revenue and costs by year', 'unit': 'Rs M', 'items': RC, 'doc': 'budget-fy27'}]},
    {'id': 'matters', 'nav': 'Matters raised', 'i': 'message-square', 'title': 'Matters raised by both sides', 'lede': 'The grievances each side raised before the board, side by side.',
     'docs': D('notes-23nov', 'notes-24nov'),
     'blocks': [{'t': 'glist', 'side': 'pihs', 'h': 'PIHS side', 'items': gkeys('pihs')},
                {'t': 'glist', 'side': 'sh', 'h': 'Management side', 'items': gkeys('sh')},
                {'t': 'ilist', 'tone': 'good', 'h': 'Proposal', 'items': [('users', 'Use the 800 resident students and the campus for remote work, BPO or medical billing through a licensed partner.')]}]},
    {'id': 'people', 'nav': 'People', 'i': 'users', 'title': 'People and organisation', 'lede': 'Who works where, what the payroll costs each month, and the posts still open.',
     'docs': D('payroll-oct26', 'hr-vacancies-nov26', 'hr-inductions'),
     'blocks': [{'t': 'kpis', 'items': [{'v': str(STAFF), 'l': 'Staff on payroll'}, {'v': f'Rs {BASIC / 1e6:.2f}M', 'l': 'Basic salary per month'},
                                        {'v': str(VAC_OPEN['acad'] + VAC_OPEN['adm']), 'l': 'Open posts', 'tone': 'red'}, {'v': '65', 'l': 'New inductions recorded'}],
                 'note': 'Payroll for October 2026. Five executive board posts that are not paid through payroll at present are left out.'},
                {'t': 'org', 'org': ORG, 'nodes': org_nodes()},
                {'t': 'norms', 'h': 'Nursing faculty against PNMC norms', **PNMC},
                {'t': 'tabs', 'items': [
                    {'l': 'Payroll', 'i': 'wallet', 'blocks': [{'t': 'paybars', 'h': 'Monthly basic salary by department', 'groups': {'Academic': PAY['acad'], 'Administration': PAY['adm']}}]},
                    {'l': 'Open posts', 'i': 'clipboard-list', 'blocks': [{'t': 'vacancies', 'h': 'Open posts', 'groups': {'Academic': VAC['acad'], 'Administration': VAC['adm']}, 'open': VAC_OPEN,
                                                                           'note': 'From the HR vacancy lists, with the HR Manager and Finance Manager posts added. FSc has one lecturer above requirement.'}]},
                    {'l': 'Salary bands', 'i': 'layers', 'blocks': [{'t': 'bands', 'h': 'Staff by monthly basic salary', 'items': BANDS}]},
                    {'l': 'New inductions', 'i': 'trending-up', 'blocks': [{'t': 'induct', 'h': 'New inductions recorded by HR', 'groups': {'Academic': INDUCT['acad'], 'Administration': INDUCT['adm']}}]}]}]},
    {'id': 'rent', 'nav': 'Premises and rent', 'i': 'building-2', 'title': 'Premises and rent', 'lede': 'How the space is shared, what rent has been and what the leases set for the years ahead.',
     'docs': D('affidavit-feb2026', 'lease-pmdc-2026'),
     'blocks': [{'t': 'space', 'total': AREA_TOTAL, 'pihs': AREA_PIHS, 'pmc': AREA_PMC, 'land': '22 kanals 9 marlas'},
                {'t': 'rentyears', 'h': 'Monthly rent by year', 'rows': RENT_ROWS},
                {'t': 'psf', 'h': 'Rent per sq ft a month', 'rows': RENT_ROWS, 'market': MARKET},
                {'t': 'terms', 'h': 'Medical college lease', 'items': [
                    ('calendar', '33 years', 'January 2026 to December 2058'), ('trending-up', '8% a year', 'From January 2029'),
                    ('wallet', 'Rs 1 crore', 'Refundable security deposit'), ('lock', '5 years', 'Lock-in period'),
                    ('zap', 'Tenant pays', 'Utilities, taxes and 15% withholding'), ('scale', 'Arbitration', 'Then the courts at Islamabad')]},
                {'t': 'paid', 'h': 'Rent paid against rent due, PIHS', 'unit': 'Rs M', 'items': [
                    {'l': 'FY 2025-26', 'due': 50.45, 'paid': 40.7}, {'l': 'July to October 2026', 'due': 17.6, 'paid': 11.63}],
                 'note': 'Rent owed at 30 June 2026 was Rs 19.5M.'},
                {'t': 'share', 'h': 'Rent as a share of revenue', 'items': [('FY 2025-26, PIHS', 19.1), ('FY 2026-27 budget', 22.3)], 'band': [10, 20]},
                {'t': 'await', 'h': 'Awaited', 'items': [
                    {'k': 's1r-proposal', 't': 'Rent and occupancy proposal, signed', 'from': 'PIHS', 'st': '', 'doc': ''},
                    {'k': 's1r-boq', 't': 'Bill of quantities for building works, at cost when built', 'from': 'PIHS', 'st': '', 'doc': ''},
                    {'k': 's1r-lease', 't': 'Lease agreement for the PIHS half of the space', 'from': 'PIHS', 'st': '', 'doc': ''}]}]},
    {'id': 'budget', 'nav': 'Budget FY 2026-27', 'i': 'calculator', 'title': 'Budget FY 2026-27 and the year ahead', 'lede': 'This year\'s budget, the first quarter against it, and the projection to FY 2028-29.',
     'docs': D('budget-fy27'),
     'blocks': [{'t': 'kpis', 'items': [{'v': 'Rs 248.7M', 'l': 'Net revenue'}, {'v': 'Rs 274.0M', 'l': 'Operating costs'},
                                        {'v': '(Rs 25.3M)', 'l': 'Operating result', 'tone': 'red'}, {'v': 'Rs 69.5M', 'l': 'Funding needed with capex'}]},
                {'t': 'split', 'w': 'half', 'h': 'Fees by programme', 'unit': 'Rs M', 'items': [('BSN', 205.1), ('Post-RN', 82.8), ('FSc and diploma', 23.1), ('DPT', 21.6), ('Allied Health', 19.7), ('Pharm-D', 12.6)],
                 'sub': ['638 students', '442 students', '268 students', '136 students', '152 students', '73 students']},
                {'t': 'pairs', 'w': 'half', 'h': 'First quarter, budget against actual', 'unit': 'Rs M', 'items': [
                    {'l': 'Fees collected', 'b': 62.2, 'a': 69.7, 'good': 'up'}, {'l': 'Salaries due for the quarter', 'b': 24.1, 'a': 11.8},
                    {'l': 'Consultancy, incl. CEO office pay', 'b': 3.0, 'a': 3.3}, {'l': 'Rent paid', 'b': 13.2, 'a': 7.75}, {'l': 'Marketing', 'b': 6.4, 'a': 0.7}, {'l': 'Capital works', 'b': 11.0, 'a': 0.0}],
                 'note': 'July to September 2026. Salaries are the amount due for the quarter; the other lines are cash paid or received.'},
                {'t': 'recon', 'h': 'Salaries in the first quarter', 'unit': 'Rs M', 'doc': 'budget-fy27',
                 'rows': [('Owed at 30 June 2026, the May and June payroll', 8.92, 'open'), ('Add: salary due for July to September', 11.84, 'add'),
                          ('Less: salaries paid July to September', -17.54, 'less'), ('Owed at 30 September 2026', 3.22, 'total')],
                 'split': [('Arrears for May and June', 8.92), ('Paid against July to September', 8.62)],
                 'note': 'September salary falls due on 30 September and was paid in October; part of August was also unpaid at 30 September. CEO office pay of Rs 3.02M is now under consultancy.'},
                {'t': 'niches', 'h': 'New lines of business to explore', 'items': NICHES},
                {'t': 'cols', 'w': 'half', 'h': 'Operating result by year', 'unit': 'Rs M', 'cats': ['FY 2026-27', 'FY 2027-28', 'FY 2028-29'], 'v': [-25.3, 7.2, 20.3]},
                {'t': 'hbars', 'w': 'half', 'h': 'Largest costs, FY 2026-27', 'unit': 'Rs M', 'items': [('Salaries', 96.4), ('Rent', 55.4), ('Marketing', 23.3), ('Accreditation and affiliation', 21.2),
                                                                                           ('Building maintenance', 16.3), ('Utilities and internet', 15.3)]}]},
]

# both sittings: sitting I sections carry 'sit': 's1'; sitting II sections come from sitting2.py
for s in SECTIONS:
    s.setdefault('sit', 's1')
SECTIONS += S2B.patch(S2.SECTIONS)
import landlords as LL
SECTIONS += LL.SECTIONS
CATS.insert(1, LL.CAT)
for _e in EVENTS: _e.pop('now', None)
EVENTS = sorted(EVENTS + LL.EVENTS, key=lambda e: e['d'])
SITTINGS = [
    {'id': 's1', 'n': 'Sitting I', 'date': '2026-11-26', 'home': 'agenda', 'agenda': AGENDA, 'flow': FLOW, 'x': 'The year in review, the accounts, a business review, matters raised by both sides and the year ahead.'},
    {'id': 's2', 'n': 'Sitting II', 'date': S2.DATE, 'home': 's2-agenda', 'agenda': S2.AGENDA, 'flow': S2.FLOW, 'x': 'The accounts adjustments, creditors, the budget gap, the organisation, marketing, manuals for approval and the way forward.'},
    LL.SITTING,
]
# section papers listed in the Board meeting category (each prints to a PDF); numbers follow each sitting's agenda
for st in SITTINGS:
    _num = {a['s']: k + 1 for k, a in enumerate(st['agenda']) if a['s']}
    for s in SECTIONS:
        if s['sit'] == st['id']:
            if st['id'] != 's3':
                s['pdf'] = f"board-{s['id']}"
            s.setdefault('n', _num.get(s['id']))
assert all(s['n'] is not None for s in SECTIONS)

def cur_tree():
    """The 26 November organogram in the tree format shared with the organogram builder."""
    nodes = org_nodes()
    dept = lambda d, c: S2B.P(d['n'], *[f"{t} ({n})" if n > 1 else t for t, n in d.get('p', [])], i=d.get('i', 'users'), c=c, resp=d.get('r', []), type='department',
                               note=f"{d['s']} on the payroll" + (f", {d['o']} open" if d.get('o') else ''))
    blocks = [S2B.P(b['t'], note=b['s'], i=b['i'], c='blk', ch=[dept(d, b['k']) for d in nodes.get(b['k'], [])]) for b in ORG['blocks']]
    return S2B.P(ORG['top']['t'], note=ORG['top']['s'], i=ORG['top']['i'], c='top', ch=[S2B.P('Executive', *[t for t, _ in ORG['exec']], i='briefcase', c='exec', ch=blocks)])


SHORT = {'exec-delivery-brief': 'Delivery brief', 'annual-accounts-fy26': 'Annual accounts', 'funds-report-jul-oct26': 'Funds report', 'budget-fy27': 'Budget workbook',
         'notes-23nov': 'Notes, 23 Nov', 'notes-24nov': 'Notes, 24 Nov', 'payroll-oct26': 'Payroll', 'hr-vacancies-nov26': 'Open posts', 'hr-inductions': 'Inductions',
         'affidavit-feb2026': 'Affidavit', 'wajid-liabilities': 'Loans and liabilities', 'lease-pmdc-2026': 'Medical college lease'}

SHORT.update({'notes-26nov': 'Notes, 26 Nov', 'wajid-statement-fy26': 'Owner statement', 'marketing-plan': 'Marketing plan', 'ambassador-proposal': 'Ambassador proposal',
              'ambassador-sop': 'Ambassador SOP', 'manual-conduct': 'Code of Conduct', 'manual-admin': 'Administration manual', 'manual-admissions': 'Admissions manuals',
              'options-brief': 'Decision brief', 'accounts-review-28nov': 'Accounts review', 'org-existing': 'Existing organogram', 'options-paper': 'Decision paper', 'landscape-research': 'Landscape research'})
SHORT.update(LL.SHORT)
OUT = {'short': SHORT, 'cats': CATS, 'events': EVENTS, 'agenda': S2.AGENDA, 'flow': S2.FLOW, 'sections': SECTIONS, 'sittings': SITTINGS,
       'orgcur': {'org': ORG, 'nodes': org_nodes()}, 'mkt': S2B.MKT, 'orgs': {**S2B.ORGS, 'current': {'n': 'Departments on the payroll, 26 November', 'tree': cur_tree()}},
       'meeting': {'title': LL.SITTING['title'], 'date': LL.DATE, 'sit': 's3', 'sub': 'Prime Institute of Health Sciences', 'limit': LL.SITTING['limit']}}

if __name__ == '__main__':
    (ROOT / 'data' / 'board.json').write_text(json.dumps(OUT, ensure_ascii=False, indent=1))
    (ROOT / 'data' / 'mktdir.json').write_text(json.dumps(MD.build(), ensure_ascii=False, separators=(',', ':')))
    print('wrote board.json', len(SECTIONS), 'sections; staff', STAFF, 'basic', BASIC, 'open', VAC_OPEN)
    for r in RENT_ROWS:
        print(r)
