"""Sitting II, revised 28 November: visual versions of the opening, accounts, loans and budget sections, the organograms
(existing, Wajid Sb's proposal) and the marketing landscape. Replaces those sections from sitting2.py by id.
Figures: the accounts workbook with all 156 review entries posted (reconciled to the Finance Office revised workbook),
the loans lists of 26 November, and the 'Final budget with COA' sheet of the FY 2026-27 budget workbook."""
import sitting2 as S
import mktdir as _MD

AW = lambda key, t, frm, st='', doc='': {'k': key, 't': t, 'from': frm, 'st': st, 'doc': doc}

# ------------------------------------------------------------------ 1. opening
DECS = [  # id, icon, short title, plain line, agenda item, status
    ('D1', 'user-plus', 'First year with Admissions', 'Admissions looks after each student until the second semester. Student Affairs takes over after that.', 5, 'today'),
    ('D2', 'scale', 'Board and CEO advise', 'The Board and the CEO give recommendations. The team carries them out.', 5, 'today'),
    ('D3', 'file-text', 'Policies checked again', 'Every policy is checked again and brought for signature.', 7, 'today'),
    ('D4', 'lock', 'No one-person money decisions', 'Money decisions are no longer made by one person. Every liability is written down.', 3, 'today'),
    ('D5', 'wallet', 'Spend only what is approved', 'Nothing is paid outside the approved budget without the Board.', 4, 'today'),
    ('D6', 'clipboard-list', 'One list of lenders', 'Every lender goes on one register: who, when, how much, what is repaid and on what terms.', 3, 'today'),
    ('D7', 'users', 'Finance team on the loans', 'Amir and Yasir join the work on loans and liabilities.', 3, 'today'),
    ('D8', 'git-fork', 'University options side by side', 'The four routes are scored against the same factors.', 8, 'today'),
    ('D9', 'search', 'Research on the future', 'Research on the future of education comes to the Board.', 8, 'today'),
    ('D10', 'pen-line', 'Notes signed', 'The notes of 26 November are signed by everyone listed.', 1, 'part'),
    ('D11', 'chart-column', 'Fee claim in figures', 'The fee standardisation claim is shown in data.', 2, 'wait'),
]
_AG = S.AGENDA
DECS = [dict(id=d, i=i, t=t, x=x, n=n, st=st, s=_AG[n - 1].get('s', '')) for d, i, t, x, n, st in DECS]
SIGS = [('Wajid', True), ('Talha', True), ('Fawad A.', True), ('Fawad', True), ('Jawad', False), ('Najib', False), ('Fahad', False), ('Finance team', False)]

# ------------------------------------------------------------------ 2. accounts (all 156 entries)
TILES_ACC = [('trending-down', 'Rs 87.2M', 'Surplus', 'was Rs 92.6M', ''), ('wallet', 'Rs 22.4M', 'Wajid Sb drawings', 'was Rs 26.7M', ''),
             ('banknote', 'Rs 19.4M', 'Owed to Wajid Sb', 'was Rs 15.2M', ''), ('landmark', 'Rs 160.7M', 'Loans from before July 2025', 'now on the books', 'red'),
             ('search', 'Rs 21.3M', 'Soneri payments to trace', 'new', 'red'), ('scale', '(Rs 126.5M)', 'Equity', 'was Rs 36.2M', 'red')]
BA = [('Surplus for the year', 92.59, 87.16), ('Wajid Sb drawings', 26.67, 22.43), ('All drawings', 41.98, 38.71),
      ('Owed to Wajid Sb', 15.22, 19.41), ('Loans owed by PIHS', 18.60, 153.03), ('Loan accounts in debit', 56.67, 33.36),
      ('Total liabilities', 49.20, 183.63), ('Equity', 36.23, -126.51)]
WF_DRAW = [('Listed', 26.67, 'open'), ('To named accounts and expenses', -13.81, 'step'), ('Car instalment', 1.15, 'step'),
           ('D1 payment to Dr Wajid', 5.00, 'step'), ('PMC and PGH costs from Others', 3.42, 'step'), ('After', 22.43, 'total')]
WF_LOAN = [('Listed', 15.22, 'open'), ('Iftikhari / Dr Ashraf', 1.70, 'step'), ('Car instalment', 1.15, 'step'),
           ('Expenses', 0.84, 'step'), ('Other loans', 0.50, 'step'), ('After', 19.41, 'total')]
GROUPS = [('J1', 'wallet', 'Out of Wajid Sb drawings', 33, 13.81), ('J2', 'banknote', 'Out of his loan account', 16, 4.19), ('J3', 'gavel', 'D1 reversed', 1, 5.00),
          ('K1', 'landmark', 'Loan balances at 1 July 2025', 14, 160.88), ('K2', 'receipt', 'Loan accounts charged to expense', 2, 2.00), ('K3', 'layers', 'Out of the Others account', 90, 21.20)]
EXP_ADDED = [('Miscellaneous PIHS costs', 4.33), ('Marketing', 1.10)]
OPENING = [('Afreen Khan', 75.30, 75.00), ('Izaz Hussain and Shoukat (G-Hope)', 28.10, 17.80), ('Atta Ullah', 25.09, 3.70), ('Waqas Ajmal', 18.00, 13.50),
           ('Malik Misbah', 8.00, 6.20), ('Nizam Sb', 2.00, 2.46), ('Khalid', 1.60, 0.50), ('Ahmad Khan Afridi', 0.85, 0.04), ('Musawwar Abbasi', 0.80, 0.40),
           ('Mukammil Shah', 0.46, 0), ('Zeeshan', 0.29, 0), ('Qari Muhammad Anas', 0.22, 0), ('Jehangir Khan', 0.02, 0)]
FLAGS_ACC = [('gavel', 'D1 reversed', 'Rs 5.0M to Dr Wajid moves from a PMC loan to his drawings. Needs Board approval.'),
             ('trending-down', 'Equity below zero', 'Loans of Rs 160.7M from before July 2025 take equity to (Rs 126.5M).'),
             ('search', 'Soneri Rs 21.3M', 'Payments out mirror Rs 21.2M of facility money booked as loans. Net Rs 0.13M.'),
             ('file-text', 'Atta Ullah', 'Note says Rs 18M was due; entry is Rs 25.09M.'),
             ('user-round', 'Ahmad Khan Afridi', 'Marked settled; Rs 40,000 still owed.'),
             ('layers', 'Rs 213,568 twice', 'In both lists. Confirm it is two payments.')]

# ------------------------------------------------------------------ 3. loans
TILES_LOAN = [('landmark', 'Rs 153.0M', 'Owed on the books', 'after the 28 Nov entries', 'red'), ('user-round', 'Rs 75.0M', 'Largest lender', 'Afreen Khan', ''),
              ('pen-line', 'Rs 150.3M+', 'Handwritten list', '4 names blank', ''), ('printer', 'Rs 107.2M', 'Printed list', 'already repaid', '')]
STACK = [('Afreen Khan', 75.00), ('Wajid Sb', 19.41), ('Izaz (G-Hope)', 17.80), ('Waqas Ajmal', 13.50), ('Others account', 11.25),
         ('Malik Misbah', 6.20), ('Atta Ullah', 3.70), ('Nizam Sb', 2.46), ('Eight smaller', 3.71)]
MATCH = {  # lender, books, handwritten, printed, status: same / diff / one
    'cols': ['On the books', 'Handwritten', 'Printed (repaid)'],
    'rows': [('Afreen Khan', '75.00', '75.0', '5.20', 'same'), ('Waqas Ajmal', '13.50', '6.5 to 7.5', '8.80', 'diff'), ('Malik Misbah', '6.20', '7.6', '', 'diff'),
             ('Iftikhar / Dr Ashraf', '3.98 paid out', '17.5', '5.90', 'diff'), ('Atta Ullah', '3.70', '', '27.90', 'diff'), ('Izaz (G-Hope)', '17.80', '', '', 'one'),
             ('Wajid Sb', '19.41', '', '', 'one'), ('Naseer', '', '40.0', '', 'one'), ('Col Tufail', '', '3.7', '', 'one'), ('Akhtar Jan', '', '', '4.02 due', 'one'),
             ('Syed Jan', '', '', '14.50', 'one'), ('Babar Motors and Omar Akbar', '4.76 paid out', '', '7.60', 'diff'), ('Al-Khidmat', '', '', '6.35', 'one'),
             ('Umar and Ramez; Shams and Madiha; Haji Iqbal', '', 'no amount', '', 'one')]}
PRINTED = [('Akhtar Jan (Waziristan)', 30.98, 4.02), ('Atta Ullah', 27.90, 0), ('Syed Jan', 14.50, 0), ('Waqas Ajmal', 8.80, 0), ('Al-Khidmat', 6.35, 0),
           ('Ashraf Ali', 5.90, 0), ('Afreen Khan (Farooqi)', 5.20, 0), ('Omar Akbar', 4.02, 0), ('Babar Motors', 3.58, 0)]
HANDWRITTEN = [('Afreen Khan, ex MNA', 75.0, ''), ('Naseer', 40.0, ''), ('Iftikhar', 17.5, ''), ('Malik Misbah', 7.6, ''), ('Waqas Ajmal', 7.0, '6.5 to 7.5'),
               ('Col Tufail', 3.7, ''), ('Umar and Ramez', 0, 'no amount'), ('Shams and Madiha', 0, 'no amount'), ('Haji Iqbal, tuition fee', 0, 'no amount')]
SETTLE = [{'i': 'banknote', 't': 'Pay from new money', 'x': 'Outside funding repays lenders in full.', 'good': ['Clean books', 'Shareholding unchanged'], 'bad': ['Budget already needs Rs 69.5M']},
          {'i': 'layers', 't': 'Convert to shares', 'x': '20% to 30% of the shares, as raised on 26 Nov.', 'good': ['No cash out', 'Lenders share the upside'], 'bad': ['Dilution', 'Needs an agreed value']},
          {'i': 'calendar-check', 't': 'Repay on a schedule', 'x': 'Written dates agreed with each lender.', 'good': ['Cash stays in PIHS', 'Clear dates'], 'bad': ['No surplus until FY 2027-28']}]

# ------------------------------------------------------------------ 4. budget (Final budget with COA)
TILES_BUD = [('trending-up', 'Rs 248.7M', 'Revenue', '', ''), ('receipt', 'Rs 274.0M', 'Running costs', '', ''), ('trending-down', '(Rs 25.3M)', 'Result', '', 'red'),
             ('building-2', 'Rs 44.2M', 'Capital works', '', ''), ('wallet', 'Rs 69.5M', 'Funding needed', '', 'red')]
WF_BUD = [('Revenue', 248.68, 'open'), ('Running costs', -274.01, 'step'), ('Result', -25.33, 'total'), ('Capital works', -44.16, 'step'), ('Funding needed', -69.48, 'total')]
BRIDGE = [('Budget as submitted', 2.67, 'open'), ('Marketing raised to 10% of revenue', -16.00, 'step'), ('Gifts, donations and legal', -12.00, 'step'), ('Budget now', -25.33, 'total')]
OPEX = [('Salaries', 96.36), ('Rent', 55.44), ('Marketing', 23.30), ('Accreditation and QA', 21.21), ('Building upkeep', 16.31), ('Utilities and internet', 15.34),
        ('Gifts, donations and legal', 12.00), ('Everything else', 34.05)]
CAPEX = [('Civil works', 24.62), ('IT equipment', 12.65), ('Lab equipment', 6.23), ('Renovation', 0.50), ('Vehicles', 0.16)]
DEPTS = [('HR and payroll', 98.06), ('Building works', 39.81), ('Administration', 31.29), ('Examinations', 22.66), ('IT', 15.70), ('Admissions', 11.37),
         ('Academics', 9.21), ('Labs', 6.63), ('Allied Health', 5.01), ('Nursing', 3.00), ('Pharm-D', 0.60), ('DPT', 0.60)]
CONTROLS = [('gavel', 'Board approves', 'Nothing outside the budget without the Board'), ('pen-line', 'Two signatures', 'On every payment'),
            ('landmark', 'Bank only', 'Fees in, payments out; cash for petty items'), ('chart-column', 'Monthly report', 'Budget against actual to the Board'),
            ('zap', 'Urgent items', 'Emergency Board meeting, recorded'), ('clipboard-list', 'Register first', 'Every loan written down before it is paid')]
FUND = [{'i': 'calendar-clock', 't': 'Phase the works', 'x': 'Split Rs 44.2M of capital works into now and later.', 'good': ['Cuts this year at once'], 'bad': ['Some works support inspections']},
        {'i': 'wallet', 't': 'Collect what is billed', 'x': 'A quarter of gross fees is expected to go uncollected.', 'good': ['Each 5 points is about Rs 18M'], 'bad': ['Needs bank-only collection']},
        {'i': 'handshake', 't': 'Bring in funding', 'x': 'Shareholders, a partner or a lender.', 'good': ['Covers the rest'], 'bad': ['Adds debt or dilution']}]

# ------------------------------------------------------------------ 5. organograms (tree format shared with the builder)
def P(t, *posts, i='user-round', c='', note='', ch=None, tag='', resp=None, kpi=None, type='position'):
    return {'t': t, 'i': i, 'c': c, 'posts': list(posts), 'note': note, 'ch': ch or [], 'tag': tag, 'resp': list(resp or []), 'kpi': list(kpi or []), 'type': type}

ADM_DEPTS = [
    P('Admin Department', 'Director Admin', i='building-2', c='adm', type='department', ch=[
        P('Admin Officer', 'Admin Supervisor', 'Security Supervisor', 'Driver Supervisor', 'Sweeper Supervisor', i='shield-check', c='adm'),
        P('Maintenance Officer', 'Electrician', 'Plumber', i='zap', c='adm'),
        P('Procurement Officer', i='clipboard-list', c='adm'), P('Hostel Warden', i='building-2', c='adm'), P('Admin Assistant', i='user-round', c='adm')]),
    P('IT Department', 'Manager', 'Technician', i='monitor', c='adm', type='department'),
    P('Examinations Department', 'Controller of Examination', 'Compliance Unit', 'Examination Unit', 'Enrollment Unit', 'Computer Operator', 'Office Boy', i='clipboard-check', c='adm', type='department'),
    P('HR Department', 'Manager', 'HR Officer', 'HR Assistant', i='users', c='adm', type='department'),
    P('Admissions Department', 'Director Admission', 'Manager Admission', 'Admission Officer', 'Admission Assistant', 'Office Boy', i='user-plus', c='adm', type='department'),
    P('Student Affairs Department', 'Deputy Manager', 'Office Assistant', 'Computer Operator', i='heart', c='adm', type='department'),
    P('Accounts Department', 'Manager', 'Senior Clerk', 'Junior Clerk', i='banknote', c='adm', type='department'),
]
ACAD_DEPTS = [
    P('Nursing Department', 'Director Nursing', 'VP Nursing', 'Coordinator', 'Assistant Professor', 'Lecturer', 'Demonstrator', 'Trainee', i='heart-pulse', c='acad', type='department'),
    P('DPT Department', 'HOD', 'Coordinator', 'Lecturer', 'Demonstrator', i='activity', c='acad', type='department'),
    P('AHS Department', 'HOD', 'Coordinator', 'Lecturer', 'Demonstrator', i='microscope', c='acad', type='department'),
    P('FSc Department', 'HOD', 'Coordinator', 'Lecturer', 'Demonstrator', i='flask-conical', c='acad', type='department'),
    P('Pharmacy Department', 'HOD', 'Coordinator', 'Lecturer', 'Demonstrator', i='pill', c='acad', type='department'),
    P('Lab and Library Department', 'Lab Incharge', 'Library Incharge', i='library', c='acad', type='department'),
]
EXISTING = P('Chairman', i='crown', c='top', ch=[P('CEO Office', 'Chief Executive Officer (CEO)', i='briefcase', c='exec', ch=[
    P('Administration block', i='building-2', c='blk', type='group', ch=ADM_DEPTS),
    P('Academic block', 'Dean', 'Principal', i='graduation-cap', c='blk', type='group', ch=ACAD_DEPTS)])])

import copy as _cp
WAJID = P('Chairman', i='crown', c='top', ch=[P('CEO Office', 'Chief Executive Officer (CEO)', i='briefcase', c='exec', ch=[
    P('VC or Campus Director', note='Heads academics', i='school', c='blk', tag='New', ch=[
        P('Registrar', note='Heads all administrative departments', i='clipboard-list', c='blk', tag='New', ch=_cp.deepcopy(ADM_DEPTS)),
        P('Department of Nursing and Midwifery', 'Dean Nursing', i='heart-pulse', c='acad', type='department', tag='Renamed', note='Was Nursing Department'),
        P('Department of Rehabilitation Sciences', 'HOD', i='activity', c='acad', type='department', tag='Renamed', note='Was DPT Department'),
        P('Department of Allied Health Sciences', 'HOD (Professor)', i='microscope', c='acad', type='department', tag='Changed'),
        P('Department of Public Health', 'HOD', i='shield-check', c='acad', type='department', tag='New'),
        P('Department of FSc / MTG', 'Coordinator', i='flask-conical', c='acad', type='department', tag='Changed', note='Was FSc Department'),
        P('Pharmacy Department', 'HOD', 'Coordinator', 'Lecturer', 'Demonstrator', i='pill', c='acad', type='department', note='Not mentioned in the proposal; kept as it is'),
        P('Lab and Library Department', 'Lab Incharge', 'Library Incharge', i='library', c='acad', type='department', note='Not mentioned in the proposal; kept as it is')])])])
# Responsibilities drafted for discussion (the proposal names posts, not duties); shown as drafts on the page and editable in the builder.
RESP = {
    'Chairman': ['Leads the Board and sets direction with it', 'Represents PIHS with regulators, universities and partners', 'Approves policy, the budget and senior appointments with the Board'],
    'CEO Office': ['Runs the institute within the approved budget', 'Leads the VC or Campus Director and, through them, every department', 'Reports to the Board every month'],
    'VC or Campus Director': ['Heads all academic departments and the academic calendar', 'Faculty hiring, workload and quality of teaching', 'Accreditation and affiliation: PNC, AHPC, HEC and the university', 'Oversees the Registrar and the administrative departments'],
    'Registrar': ['Heads every administrative department', 'Student records, registration and enrolment', 'Policies, notices and the minutes of statutory committees', 'Coordinates admissions, examinations, HR and accounts'],
    'Admin Department': ['Campus operations, security, transport and cleaning', 'Maintenance, procurement and stores', 'Hostel and visitor management'],
    'IT Department': ['LMS, ERP and the admissions CRM', 'Network, devices and system access', 'Data backups and IT support'],
    'Examinations Department': ['Examination schedules, papers and conduct', 'Results, transcripts and enrolment records', 'Compliance with the university and councils'],
    'HR Department': ['Hiring, contracts and inductions', 'Attendance, leave and payroll inputs', 'Staff records and HR policy'],
    'Admissions Department': ['Enquiries, applications and merit lists', 'Admission files and the CRM', 'First year with each student, to the second semester'],
    'Student Affairs Department': ['Student welfare, counselling and complaints', 'Discipline cases under the Code of Conduct', 'Societies, events and career support'],
    'Accounts Department': ['Fees collected through the bank', 'Payments with two signatures, within the budget', 'Ledgers, bank reconciliations and the monthly close'],
    'Department of Nursing and Midwifery': ['BSN, Post-RN and midwifery programmes', 'Clinical placements and supervision', 'PNC requirements and inspections'],
    'Department of Rehabilitation Sciences': ['DPT and rehabilitation programmes', 'Clinical rotations and patient practice', 'Curriculum and faculty for the department'],
    'Department of Allied Health Sciences': ['Allied health programmes and their labs', 'AHPC requirements and inspections', 'Research led at Professor level'],
    'Department of Public Health': ['New programmes in public health', 'Community health work and camps', 'Research and partnerships'],
    'Department of FSc / MTG': ['FSc and MTG classes and timetables', 'Attendance and results', 'Progression of students into degree programmes'],
    'Pharmacy Department': ['Pharm-D programme', 'Pharmacy Council requirements', 'Pharmacy labs'],
    'Lab and Library Department': ['Labs, equipment and consumables', 'Library services and records'],
}
def _resp(n):
    if n['t'] in RESP and not n['resp']:
        n['resp'] = list(RESP[n['t']])
    for c in n['ch']:
        _resp(c)
_resp(WAJID)
WAJID_CHANGES = [('school', 'VC or Campus Director', 'Heads academics'), ('clipboard-list', 'Registrar', 'Heads all admin departments'),
                 ('heart-pulse', 'Nursing and Midwifery', 'Headed by a Dean Nursing'), ('activity', 'Rehabilitation Sciences', 'Was DPT; headed by an HOD'),
                 ('microscope', 'Allied Health Sciences', 'HOD at Professor level'), ('shield-check', 'Public Health', 'New department; HOD'),
                 ('flask-conical', 'FSc / MTG', 'Headed by a coordinator')]

def _dao_tree():
    o = S.ORGP
    heads = [P(h['t'], *[f"{u}: {x}" for u, x in h['units']], i=h['i'], c='acad' if h['k'] in ('acad', 'exam', 'clin') else 'adm', note=h['h'], resp=h['r'], kpi=h['kpi'], type='department') for h in o['heads']]
    return P(o['board']['t'], i=o['board']['i'], c='top', resp=[o['board']['s']], ch=[
        P(o['chair']['t'], note=o['chair']['h'], i=o['chair']['i'], c='exec', resp=[o['chair']['s']], ch=[P(o['mc']['t'], i=o['mc']['i'], c='blk', resp=[o['mc']['s']], type='committee', ch=heads)])] +
        [P(t, note=x, i=i, c='side', tag='Committee', resp=[x], type='committee') for t, x, i in o['committees']])

ORGS = {'existing': {'n': 'Organogram (Old)', 'tree': EXISTING}, 'wajid': {'n': 'Organogram (Wajid Sb Proposed)', 'tree': WAJID},
        'dao': {'n': 'Organogram (DAO Proposed)', 'tree': _dao_tree()}}

# ------------------------------------------------------------------ 6. marketing landscape
PL = ['facebook', 'instagram', 'tiktok', 'youtube', 'linkedin', 'google', 'whatsapp', 'portal', 'outreach', 'amb']
PLN = {'facebook': 'Facebook', 'instagram': 'Instagram', 'tiktok': 'TikTok', 'youtube': 'YouTube', 'linkedin': 'LinkedIn', 'google': 'Google and reviews',
       'whatsapp': 'WhatsApp', 'portal': 'Admission portals', 'outreach': 'Outreach and events', 'amb': 'Ambassadors'}
def I(id, n, short, dom, city, seg, tier, x, y, pl, works, lesson, me=False, kind='Health sciences'):
    return {'id': id, 'n': n, 'short': short, 'dom': dom, 'city': city, 'seg': seg, 'tier': tier, 'x': x, 'y': y,
            'pl': dict(zip(PL, pl)), 'works': works, 'lesson': lesson, 'me': me, 'kind': kind}
INST = [
    I('pihs', 'Prime Institute of Health Sciences', 'PIHS', 'pihs.edu.pk', 'Islamabad', ['near', 'scale'], 2, 14, 30, [1, 1, 0, 0, 0, 1, 1, 1, 0, 0],
      ['Hospital on site', 'Programme range across nursing and allied health'], 'Rebuild trust first: real students, answered reviews, written fees.', me=True),
    I('shifa', 'Shifa College of Nursing, STMU', 'Shifa', 'stmu.edu.pk', 'Islamabad', ['near', 'scale'], 3, 56, 88, [2, 2, 1, 2, 2, 3, 1, 3, 2, 1],
      ['Shifa International Hospital carries the brand', 'Publication and media cell, newsletter and campus tour', 'Fixed cycles with an entry test'],
      'Lead with the hospital and the clinical experience.'),
    I('riphah', 'Riphah International University', 'Riphah', 'riphah.edu.pk', 'Islamabad', ['near', 'bench'], 4, 90, 74, [3, 3, 2, 2, 3, 3, 2, 3, 3, 2],
      ['A marketing department with separate digital, outreach and campus branding roles', 'Data-driven paid advertising', 'Faculty podcast and LinkedIn content'],
      'Give digital, outreach and brand each an owner, and measure paid ads.'),
    I('fui', 'Foundation University College of Nursing', 'Foundation', 'fui.edu.pk', 'Rawalpindi', ['near', 'scale'], 3, 30, 84, [2, 1, 0, 1, 1, 2, 1, 3, 1, 0],
      ['Fauji Foundation Hospital as the teaching hospital', 'Paid internships named in the offer', 'Entry test and a fixed cycle'],
      'Name the hospital and the internship in every message.'),
    I('rawal', 'Rawal Institute of Health Sciences', 'Rawal', 'rihs.edu.pk', 'Islamabad', ['near', 'scale'], 2, 40, 66, [2, 1, 1, 1, 1, 2, 1, 2, 1, 0],
      ['Own 500-bed general and dental hospital', 'Fee schedule published for the whole degree'],
      'Publish the fees for the whole degree. It removes doubt.'),
    I('margalla', 'Margalla Institute of Health Sciences', 'Margalla', 'margalla.edu.pk', 'Rawalpindi', ['near', 'scale'], 2, 26, 44, [1, 1, 0, 0, 0, 1, 1, 3, 1, 0],
      ['Admission notices on every portal, several times a cycle'],
      'Portals keep a name visible but do not build trust on their own.'),
    I('nwihs', 'Northwest Institute of Health Sciences', 'Northwest', 'nwihs.edu.pk', 'Peshawar', ['scale', 'region'], 2, 48, 50, [2, 2, 1, 1, 1, 2, 2, 3, 1, 0],
      ['Career-first message for each allied health programme', 'Northwest General Hospital and KMU affiliation'],
      'Sell the career each programme leads to.'),
    I('superior', 'Superior University', 'Superior', 'superior.edu.pk', 'Lahore', ['region', 'bench'], 4, 93, 54, [3, 3, 3, 3, 2, 3, 2, 3, 3, 2],
      ['One promise repeated everywhere: employability', 'Active on every platform, including TikTok and Snapchat', 'The rector as a public face'],
      'Pick one promise and repeat it on every channel.'),
    I('uol', 'The University of Lahore', 'UOL', 'uol.edu.pk', 'Lahore', ['region', 'bench'], 4, 86, 62, [3, 3, 2, 2, 2, 3, 2, 3, 3, 1],
      ['Breadth of programmes shown on clear programme pages', 'Own teaching hospital for nursing and allied health'],
      'Give every programme its own page and its own story.'),
    I('aku', 'Aga Khan University School of Nursing and Midwifery', 'AKU', 'aku.edu', 'Karachi', ['bench'], 4, 76, 98, [3, 3, 1, 3, 3, 3, 1, 1, 2, 1],
      ['Graduate and nurse-leader stories', 'A communications role dedicated to the image of nursing', 'Its own school pages, separate from the university'],
      'Tell graduate stories. They are the proof parents look for.'),
    I('zu', 'Ziauddin University', 'Ziauddin', 'zu.edu.pk', 'Karachi', ['region'], 3, 56, 72, [2, 2, 1, 1, 2, 2, 1, 2, 2, 3],
      ['A student brand ambassador programme with selected ambassadors'],
      'Make ambassadors the face of the institute, not only a referral code.'),
    I('szabist', 'SZABIST Islamabad', 'SZABIST', 'szabist-isb.edu.pk', 'Islamabad', ['near', 'bench'], 3, 64, 52, [2, 3, 1, 1, 2, 2, 1, 2, 2, 1],
      ['Student-centred Instagram content grew its following several times over'],
      'Plan content around what students care about, not notices.', kind='Digital case'),
    I('habib', 'Habib University', 'Habib', 'habib.edu.pk', 'Karachi', ['bench'], 3, 70, 76, [2, 3, 3, 2, 2, 2, 1, 1, 2, 1],
      ['Short video with students, faculty, alumni and parents', 'Reels and TikTok cut from longer interviews', 'Meta and TikTok ads tied to admissions'],
      'Film testimonials once, cut them into many short videos.', kind='Digital case'),
]
WORKING = [('video', 'Short video with real people', 'Reels and TikTok built from student, faculty and alumni interviews.', ['habib', 'szabist', 'superior']),
           ('heart-pulse', 'The hospital as proof', 'Every strong competitor leads with its teaching hospital.', ['shifa', 'fui', 'rawal', 'aku']),
           ('users', 'Marketing with owners', 'Separate digital, outreach and brand roles, each measured.', ['riphah']),
           ('id-card', 'Students as ambassadors', 'Selected students represent the institute in public.', ['zu']),
           ('file-text', 'Written fees and dates', 'Fees for the whole degree and fixed admission cycles.', ['rawal', 'shifa', 'fui']),
           ('graduation-cap', 'Useful content', 'Exam preparation videos on TikTok reached millions of students.', [])]
CHANNELS = [  # group, key, title, line, brand icons, lucide icon, PIHS today (0 none, 1 weak, 2 some)
    ('Digital', 'reels', 'Instagram and Facebook Reels', 'Weekly short videos with students, labs and the hospital.', ['instagram', 'facebook'], '', 1),
    ('Digital', 'tiktok', 'TikTok and YouTube Shorts', 'Day-in-the-life clips, career explainers and entry-test tips.', ['tiktok', 'youtube'], '', 0),
    ('Digital', 'google', 'Google profile and reviews', 'Claim the profile, keep it current, answer every review.', ['google', 'googlemaps'], '', 1),
    ('Digital', 'ads', 'Search and social ads', 'Lead forms that go straight into the CRM, measured per lead.', ['googleads', 'meta'], '', 0),
    ('Digital', 'wa', 'WhatsApp channel and business line', 'Admission updates, reminders and one-to-one replies.', ['whatsapp'], '', 1),
    ('Digital', 'li', 'LinkedIn', 'Faculty, partners, hospital and employer news.', ['linkedin'], '', 0),
    ('Community', 'creators', 'Student creators', 'Students film their own content; approved before posting.', [], 'camera', 0),
    ('Community', 'amb', 'Ambassador referrals', 'Referral codes for students and alumni; paid after the student pays.', [], 'id-card', 0),
    ('Community', 'alumni', 'Alumni stories', 'Where graduates work, in Pakistan and overseas.', [], 'badge-check', 0),
    ('Community', 'parents', 'Parent sessions in Urdu', 'Short sessions and videos that answer what parents ask.', [], 'users', 0),
    ('Community', 'camps', 'Health camps and awareness drives', 'Students serve nearby areas; the institute is seen doing good.', [], 'heart-pulse', 0),
    ('On the ground', 'schools', 'School and college visits', 'FSc colleges and schools on the routes into Islamabad.', [], 'school', 0),
    ('On the ground', 'open', 'Open days and campus tours', 'Every intake, with the hospital in the tour.', [], 'calendar-check', 0),
    ('On the ground', 'portals', 'Admission portals', 'Current notices with the phone number and the fee.', [], 'globe', 1),
    ('On the ground', 'print', 'Banners and print', 'Route banners and leaflets for visits and events.', [], 'printer', 1),
    ('On the ground', 'partners', 'Hospital and employer partners', 'Named placement and hiring partners in every campaign.', [], 'handshake', 0),
]
TEAMS = [('smartphone', 'Digital and content team', 'Social media, video, design, ads and the website. Based on campus.'),
         ('school', 'Outreach and partnerships team', 'Schools and colleges, events, hospitals and employers.'),
         ('user-plus', 'Admissions and CRM team', 'Every enquiry logged, answered and followed up.'),
         ('id-card', 'Ambassadors and student creators', 'A managed network of students and alumni.'),
         ('message-circle', 'Reviews and community', 'Answers reviews and complaints, with Student Affairs.')]
STAGE = [('smartphone', 'Social media', 'Thin and irregular; recent posts are AI-made images.'), ('star', 'Reviews', 'Poor on Google and in the community, and unanswered.'),
         ('users', 'Word of mouth', 'Students talk about the strike and the refunds.'), ('globe', 'Portals', 'Listing out of date, with no phone number.')]
REBUILD = [('heart', 'Fix the causes', 'Clear fees, complaints closed, classes on time.'), ('camera', 'Real people only', 'Students, faculty, labs and the hospital.'),
           ('message-circle', 'Answer in public', 'Every review and comment, within two days.'), ('badge-check', 'Prove outcomes', 'Placements, licences and jobs.'),
           ('file-text', 'Write it down', 'Fees, scholarships and refunds in one place.')]
FEES = 'Fees are close to the established colleges, so price is not a reason to choose PIHS. The case has to rest on trust, the hospital and outcomes.'
TYPE = {'pihs': 'pihs', 'shifa': 'college', 'fui': 'college', 'rawal': 'college', 'margalla': 'college', 'nwihs': 'college',
        'riphah': 'uni', 'superior': 'uni', 'uol': 'uni', 'aku': 'uni', 'zu': 'uni', 'szabist': 'digital', 'habib': 'digital'}
TYPES = [('pihs', 'PIHS'), ('college', 'Health sciences college'), ('uni', 'University'), ('digital', 'Digital benchmark')]
MONO = {'fui': 'FUI', 'rawal': 'RIHS', 'szabist': 'SZ'}
LOGOS = {'pihs', 'shifa', 'riphah', 'margalla', 'nwihs', 'superior', 'uol', 'aku', 'zu', 'habib'}
SCALE = {1: 'Small', 2: 'Mid-size', 3: 'Large', 4: 'Very large'}
# pins on the map (SVG units of build/pkmap.json, 640 x 580): the Islamabad and Rawalpindi group fans out around the city
import json as _json, os as _os, math as _m
PK = _json.load(open(_os.path.join(_os.path.dirname(__file__), 'pkmap.json')))
_isb = PK['cities']['Islamabad']
INSET = {'c': [516, 448], 'r': 106, 'hub': 'Islamabad', 't': 'Islamabad and Rawalpindi'}
_ring = ['shifa', 'riphah', 'szabist', 'margalla', 'rawal', 'fui']
POS = {k: (round(INSET['c'][0] + 68 * _m.cos(_m.radians(a)), 1), round(INSET['c'][1] + 68 * _m.sin(_m.radians(a)), 1)) for k, a in zip(_ring, [-90, -30, 30, 90, 150, 210])}
POS.update({'pihs': tuple(INSET['c']), 'nwihs': (330, 92), 'superior': (606, 176), 'uol': (604, 300), 'aku': (150, 468), 'zu': (226, 430), 'habib': (318, 478)})
CITY = {'pihs': 'Islamabad', 'shifa': 'Islamabad', 'riphah': 'Islamabad', 'szabist': 'Islamabad', 'fui': 'Islamabad', 'rawal': 'Islamabad', 'margalla': 'Islamabad',
        'nwihs': 'Peshawar', 'superior': 'Lahore', 'uol': 'Lahore', 'aku': 'Karachi', 'zu': 'Karachi', 'habib': 'Karachi'}
for x in INST:
    k = x['id']; x['type'] = TYPE[k]; x['mono'] = MONO.get(k, x['short'][:2].upper()); x['logo'] = f'assets/logos/{k}.png' if k in LOGOS else ''
    x['scale'] = SCALE[x['tier']]; x['mx'], x['my'] = POS[k]; x['hub'] = CITY[k]; x['ins'] = CITY[k] == INSET['hub']
SEGS = [('all', 'All'), ('near', 'Islamabad and Rawalpindi'), ('scale', 'Same scale'), ('region', 'Regional'), ('bench', 'Benchmarks')]
MKT = {'types': TYPES, 'map': {'W': PK['W'], 'H': PK['H'], 'pak': PK['pak'], 'land': PK['land'], 'cities': PK['cities'], 'inset': INSET}, 'inst': INST, 'pl': PL, 'pln': PLN, 'working': WORKING, 'channels': CHANNELS, 'teams': TEAMS, 'stage': STAGE, 'rebuild': REBUILD, 'fees': FEES, 'segs': SEGS}

# ------------------------------------------------------------------ sections
NEW = {
    's2-opening': {'lede': 'What the first sitting decided, and where each decision comes up today.', 'docs': ['notes-26nov'],
                   'blocks': [{'t': 'sigs', 'items': SIGS, 'doc': 'notes-26nov'}, {'t': 'decs', 'items': DECS}]},
    's2-accounts': {'lede': 'Finance Office review of the owner and loan accounts: 156 entries, proposed for approval.',
                    'docs': ['accounts-review-28nov', 'wajid-statement-fy26', 'annual-accounts-fy26'],
                    'blocks': [{'t': 'tiles', 'items': TILES_ACC},
                               {'t': 'ba', 'h': 'Before and after', 'unit': 'Rs M', 'items': BA, 'doc': 'accounts-review-28nov'},
                               {'t': 'wf', 'w': 'half', 'h': 'Wajid Sb drawings', 'unit': 'Rs M', 'items': WF_DRAW, 'doc': 'wajid-statement-fy26'},
                               {'t': 'wf', 'w': 'half', 'h': 'Owed to Wajid Sb', 'unit': 'Rs M', 'items': WF_LOAN, 'doc': 'wajid-statement-fy26'},
                               {'t': 'groups', 'h': 'The 156 entries', 'items': GROUPS},
                               {'t': 'lenders', 'h': 'Loans at 1 July 2025, now on the books', 'items': OPENING, 'doc': 'accounts-review-28nov'},
                               {'t': 'flags', 'h': 'For the Board', 'items': FLAGS_ACC},
                               {'t': 'await', 'h': 'Still to come', 'items': [AW('s2a-fees', 'Fee standardisation data (D11)', 'Finance Office'),
                                                                              AW('s2a-prior', 'FY 2024-25 balance sheet and past years\' profit or loss', 'Finance Office'),
                                                                              AW('s2a-postrn', 'Post-RN fee receipts used for payments', 'Finance Office')]}]},
    's2-loans': {'lede': 'What PIHS owes, by lender, from the books and the two lists.', 'docs': ['wajid-liabilities', 'accounts-review-28nov'],
                 'blocks': [{'t': 'tiles', 'items': TILES_LOAN},
                            {'t': 'stack', 'h': 'Owed on the books, by lender', 'unit': 'Rs M', 'items': STACK, 'doc': 'accounts-review-28nov'},
                            {'t': 'match', 'h': 'Three sources, lender by lender', 'unit': 'Rs M', **MATCH},
                            {'t': 'lists', 'printed': PRINTED, 'hand': HANDWRITTEN, 'doc': 'wajid-liabilities', 'scans': ['assets/scans/liab-printed.webp', 'assets/scans/liab-hand.webp'], 'handTotal': 'Rs 150.3M to 151.3M'},
                            {'t': 'opts', 'h': 'How lenders could be settled', 'items': SETTLE, 'rec': 'Agree each line of the register first. Shares only for the largest lenders at an approved value; schedules for the rest.'},
                            {'t': 'chips', 'h': 'Creditor register columns (D6)', 'items': S.REGISTER_COLS},
                            {'t': 'await', 'h': 'Awaited', 'items': [AW('s2l-register', 'Creditor register in the agreed format', 'Amir and Yasir'),
                                                                     AW('s2l-feelist', 'Fee list: cheque, cash and enrolled students', 'Finance Office'), AW('s2l-terms', 'Terms of each loan: date, period, cost and security', 'Finance Office')]}]},
    's2-budget': {'lede': 'FY 2026-27 from the consolidated budget, with every department\'s working.', 'docs': ['budget-fy27'],
                  'blocks': [{'t': 'tiles', 'items': TILES_BUD},
                             {'t': 'wf', 'w': 'half', 'h': 'From revenue to funding', 'unit': 'Rs M', 'items': WF_BUD, 'doc': 'budget-fy27'},
                             {'t': 'wf', 'w': 'half', 'h': 'What turned a surplus into a gap', 'unit': 'Rs M', 'items': BRIDGE, 'doc': 'budget-fy27'},
                             {'t': 'donut', 'w': 'half', 'h': 'Running costs', 'unit': 'Rs M', 'items': OPEX},
                             {'t': 'hbars', 'w': 'half', 'h': 'Capital works', 'unit': 'Rs M', 'items': CAPEX, 'dp': 2},
                             {'t': 'hbars', 'h': 'Submitted by each department', 'unit': 'Rs M', 'items': DEPTS, 'dp': 2, 'doc': 'budget-fy27'},
                             {'t': 'ctiles', 'h': 'Controls from today', 'items': CONTROLS},
                             {'t': 'opts', 'h': 'Ways to close the gap', 'items': FUND, 'rec': 'Phase the works, collect what is billed, then fund the rest on terms the Board approves.'},
                             {'t': 'await', 'h': 'Status', 'items': [AW('s2b-consol', 'Consolidated budget with every department\'s working (Final budget with COA)', 'Finance Office', 'in', 'budget-fy27'),
                                                                     AW('s2b-committee', 'Finance committee members and the two signatories', 'Board'),
                                                                     AW('s2b-payroll', 'Payroll plan against the approved organogram', 'HR and Finance Office')]}]},
    's2-marketing': {'lede': 'Who does marketing well, what works, and the channels and teams PIHS needs.', 'docs': ['marketing-plan', 'ambassador-proposal', 'ambassador-sop'],
                     'pages': [{'id': 'directory', 't': 'Marketing directory', 'i': 'compass', 'src': 'marketing/?embed=1',
                                'x': 'Thirty-three institutions: positioning, hospital, admissions, scholarships, channels, events, student life and lessons for PIHS.'}],
                     'blocks': [{'t': 'mdir', 'wo': True, 'sec': 's2-marketing', 'logos': [[x['id'], x['logo'], x['mono'], x['short']] for x in _MD.INST if x['id'] != 'pihs'],
                                 'stats': [[len(_MD.INST), 'institutions'], [len(_MD.EVENTS), 'kinds of event'], [len(_MD.TACTICS), 'admissions tactics'], [len(_MD.FACT), 'factors compared']]},
                                {'t': 'mktmap'}, {'t': 'chmatrix'}, {'t': 'working'}, {'t': 'mstage'}, {'t': 'mchannels'}, {'t': 'mteams'}, {'t': 'feecard'},
                                {'t': 'ilist', 'w': 'half', 'h': 'Ambassador programme, as proposed', 'tone': 'good', 'items': [
                                    ('id-card', 'Registered with Admissions; referral code each.'), ('graduation-cap', 'Trained on programmes and what may not be promised.'),
                                    ('badge-check', 'Commission after the student pays.'), ('trending-up', 'Bronze, Silver, Gold and Elite levels.'), ('shield-check', 'No fee collection, no discount promises.')]},
                                {'t': 'ilist', 'w': 'half', 'h': 'Before it starts', 'tone': 'bad', 'items': [
                                    ('calculator', 'Commission set inside the marketing budget.'), ('monitor', 'Every code tracked in the CRM.'), ('users', 'A named coordinator approves payouts.')]},
                                {'t': 'await', 'h': 'Awaited', 'items': [AW('s2m-report', 'First marketing report', 'Najib Sb'), AW('s2m-costs', 'Marketing cost heads, monthly and yearly', 'Najib Sb')]}]},
}


def patch(sections):
    for s in sections:
        n = NEW.get(s['id'])
        if n:
            s.update(n)
        if s['id'] == 's2-people':
            b = s['blocks']
            # order: Organogram (Old), Organogram (Wajid Sb Proposed), Organogram (DAO Proposed), Create organogram; then the existing tables
            dao = next(x for x in b if x['t'] == 'orgp'); b.remove(dao)
            dao['h'], dao['sub'] = 'Organogram (DAO Proposed)', 'Proposed earlier by DAO PropTech Consultants'
            b[1:1] = [{'t': 'otree', 'h': 'Organogram (Old)', 'sub': 'As it stands: administration and academic blocks', 'org': 'existing', 'doc': 'org-existing', 'old': True},
                      {'t': 'odoc', 'h': 'Organogram (Wajid Sb Proposed)', 'sub': 'For Board approval', 'org': 'wajid', 'changes': WAJID_CHANGES,
                       'read': 'Read as: the Registrar reports to the VC and heads every administrative department. Pharmacy and Lab and Library were not in the list and are kept as they are. Responsibilities are drafts for discussion.',
                       'leaf': {'t': 'Academic departments', 'x': 'Report to the VC or Campus Director', 'i': 'graduation-cap'}},
                      dao, {'t': 'builder'}]
            # each organogram, and the payroll structure, is a view of its own; the overview links to them and they still print with the item
            olds, wajd, payroll = b[1], b[2], next(x for x in b if x['t'] == 'orgcur')
            for x in (olds, wajd, dao, payroll):
                x['po'] = True
            b.remove(payroll); b.insert(b.index(dao) + 1, payroll)
            V = [('org-old', 'Organogram (Old)', 'history', 'As it stands: administration and academic blocks', olds, 'existing', '#7B5BBF'),
                 ('org-wajid', 'Organogram (Wajid Sb Proposed)', 'badge-check', 'For Board approval', wajd, 'wajid', '#452974'),
                 ('org-dao', 'Organogram (DAO Proposed)', 'network', 'Proposed earlier by DAO PropTech Consultants', dao, 'dao', '#0A7C93'),
                 ('payroll', 'Payroll structure', 'users', 'Departments and posts on the payroll, 26 November', payroll, 'current', '#C47A12')]
            s['pages'] = [{'id': k, 't': tt, 'i': ii, 'x': xx, 'blocks': [{**blk, 'po': False}], 'full': f'org.html?o={o}', 'edit': f'orgbuilder.html#t={o}'} for k, tt, ii, xx, blk, o, c in V] + [
                {'id': 'builder', 't': 'Create organogram', 'i': 'workflow', 'src': 'orgbuilder.html?embed=1#t=blank', 'x': 'Drag positions, duties and people; change any reporting line; print or save.'}]
            b.insert(1, {'t': 'onav', 'wo': True, 'sec': 's2-people', 'h': 'The organograms', 'sub': 'Each in its own view',
                         'items': [{'id': k, 't': tt, 'i': ii, 'sub': xx, 'org': o, 'c': c, 'full': f'org.html?o={o}'} for k, tt, ii, xx, blk, o, c in V]})
            for blk in b:
                if blk['t'] == 'await':
                    for a in blk['items']:
                        if a['k'] == 's2p-view':
                            a.update(t='Organogram as proposed by Wajid Sb', st='in')
                if blk['t'] == 'orgcur':
                    blk['h'] = 'Departments and posts on the payroll, 26 November'
            s['lede'] = "The old organogram, Wajid Sb's proposal for approval, the DAO proposal, and a builder to create any structure."
            s['docs'] = ['org-existing'] + s['docs']
    return sections
