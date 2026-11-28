"""Sitting II of the board meeting, Saturday 28 November 2026.
Content for the agenda and its sections. Amounts in PKR. Figures come from the documents named on each card:
the FY 2025-26 accounts workbook as updated with the Finance Office entries of 28 November, the owner statement,
the loans and liabilities lists, the budget, the decision brief and paper, the landscape research and the manuals.
Imported by board.py."""

DATE = '2026-11-28'

AGENDA = [
    {'t': 'Opening: the 26 November decisions and the signed notes', 'by': 'Chair', 's': 's2-opening', 'docs': ['notes-26nov']},
    {'t': 'Accounts FY 2025-26: the adjustments of 28 November', 'by': 'Finance Office', 's': 's2-accounts', 'docs': ['annual-accounts-fy26', 'wajid-statement-fy26']},
    {'t': 'Loans and creditors: what PIHS owes and how to settle it', 'by': 'Finance Office, with Amir and Yasir', 's': 's2-loans', 'docs': ['wajid-liabilities']},
    {'t': 'Budget FY 2026-27: funding the gap and the controls', 'by': 'Finance Office', 's': 's2-budget', 'docs': ['budget-fy27']},
    {'t': 'Organisation: roles, reporting lines and the organogram', 'by': 'Management team', 's': 's2-people', 'docs': ['payroll-oct26', 'hr-vacancies-nov26']},
    {'t': 'Marketing and admissions: rebuilding the intake', 'by': 'Najib Sb and DAO PropTech Consultants', 's': 's2-marketing', 'docs': ['marketing-plan', 'ambassador-proposal', 'ambassador-sop']},
    {'t': 'Policies and manuals for approval', 'by': 'Management team', 's': 's2-policies', 'docs': ['manual-conduct', 'manual-admin', 'manual-admissions']},
    {'t': 'Way forward: institutional options and the landscape', 'by': 'Fawad Sb and DAO PropTech Consultants', 's': 's2-options', 'docs': ['options-brief', 'options-paper', 'landscape-research']},
    {'t': 'Close: decisions, owners, signatures and the next meeting', 'by': 'Chair', 's': None, 'docs': []},
]
FLOW = [
    {'t': 'Close the year', 'i': 'book-open', 'x': 'Confirm the decisions of 26 November and settle the accounts.', 'items': [1, 2]},
    {'t': 'Fund the year', 'i': 'wallet', 'x': 'What PIHS owes, the budget gap and the money controls.', 'items': [3, 4]},
    {'t': 'Organise and grow', 'i': 'network', 'x': 'Roles and reporting, then marketing and admissions.', 'items': [5, 6]},
    {'t': 'Set the rules and the direction', 'i': 'target', 'x': 'Manuals for approval and the institutional options.', 'items': [7, 8]},
]

# ------------------------------------------------------------------ 1. opening
DECISIONS = [
    ('D1', 'Admissions owns each student to the second semester; Student Affairs takes over from then.', 'Built into the organogram, item 5'),
    ('D2', 'The Board and the CEO recommend; they do not execute.', 'Built into the roles, item 5'),
    ('D3', 'Policies are re-checked and listed for signature.', 'Listed for approval, item 7'),
    ('D4', 'Discretionary finance decisions end, and every liability is documented.', 'Controls, item 4; register, item 3'),
    ('D5', 'Finance releases nothing outside the approved budget without the Board.', 'Controls, item 4'),
    ('D6', 'A creditor register in a set format: name, when taken, period, amount returned and terms.', 'Format and status, item 3'),
    ('D7', 'Amir (Finance Manager) and Yasir are called in on liabilities and loans.', 'Item 3'),
    ('D8', 'A decision matrix on the four university and affiliation options.', 'Decision brief and paper, item 8'),
    ('D9', 'Research on the future of education comes to the Board.', 'Landscape research, item 8'),
    ('D10', 'The notes are circulated and signed.', 'For signature at this item'),
    ('D11', 'The fee standardisation claim is shown in data.', 'Awaited, item 2'),
]

# ------------------------------------------------------------------ 2. accounts (workbook values after the 28 Nov entries)
BA = [  # label, before, after (Rs M)
    ('Surplus for the year', 92.59, 89.93),
    ('Wajid Sb drawings', 26.67, 19.01),
    ('All drawings', 41.98, 34.62),
    ('Owed to Wajid Sb on his loan account', 15.22, 19.41),
    ('Loan accounts in credit (owed by PIHS)', 18.60, 59.84),
    ('Loan accounts in debit', 56.67, 34.10),
    ('Total liabilities', 49.20, 90.44),
    ('Total equity', 36.23, -32.57),
]
DRAW_WALK = [('Wajid Sb drawings as listed', 26.67, 'open'), ('Less: moved to the accounts below (J1)', -13.81, 'less'),
             ('Add: car instalment moved from the loan account (J2)', 1.15, 'add'), ('Add: Rs 5.0M paid to Dr Wajid, no longer a loan to PMC (J3)', 5.00, 'add'),
             ('Wajid Sb drawings after the entries', 19.01, 'total')]
LOAN_WALK = [('Owed to Wajid Sb as listed', 15.22, 'open'), ('Add: payments to Iftikhari / Dr Ashraf taken off his account', 1.70, 'add'),
             ('Add: car instalment moved to drawings', 1.15, 'add'), ('Add: University of Sargodha and other compliance payments moved to expenses', 0.84, 'add'),
             ('Add: payment moved to other loans', 0.50, 'add'), ('Owed to Wajid Sb after the entries', 19.41, 'total')]
MOVED = [('Soneri transfers, to be investigated', 10.78), ('Miscellaneous expenses', 1.37), ('Iftikhari / Dr Ashraf', 0.48), ('Marketing and promotion', 0.45),
         ('Aiman Iqbal NUST fee', 0.43), ('Najeeb Sb drawings', 0.30)]
K_ROWS = {  # loans brought forward from before July 2025 (entries K1)
    'cols': ['Lender', 'Brought forward', 'Ledger before', 'Ledger after', 'Basis given'],
    'rows': [['Izaz Hussain and Shoukat (G-Hope)', '28.10', '10.30 Dr', '17.80 Cr', 'Investment in the canteen during the Palestinian students\' stay'],
             ['Atta Ullah', '25.09', '21.39 Dr', '3.70 Cr', 'Taken when PIHS was set up in 2020'],
             ['Waqas Ajmal', '18.00', '4.30 Dr', '13.70 Cr', 'Rs 18M at set-up in 2020, per Wajid Sb'],
             ['Nizam Sb', '2.00', '0.46 Cr', '2.46 Cr', 'Rs 2,457,500 outstanding, per Yasir Sb'],
             ['Mukammil Shah', '0.46', '0.46 Dr', 'Nil', 'Nothing outstanding, per Wajid Sb'],
             ['Imran Café', 'Settled', '0.15 Cr', 'Nil', 'Settled before July 2025']],
    'foot': ['Net brought forward', '73.65', '', '', 'Other side: opening accumulated fund'],
}
ACC_FLAGS = [
    ('gavel', 'Entry J3 reverses the Board\'s 11 November decision on D1. The Rs 5.0M paid to Dr Wajid moves from a loan to PMC into his drawings. This needs the Board\'s approval today.'),
    ('trending-down', 'Bringing the old loans onto the books turns equity negative: total equity moves from Rs 36.2M to (Rs 32.6M), so the books now show PIHS owing more than it holds.'),
    ('search', 'Rs 13.4M now sits in three accounts that still have to be explained: Soneri transfers Rs 10.8M, Iftikhari / Dr Ashraf Rs 2.2M and the NUST fee Rs 0.4M.'),
    ('scale', 'Waqas Ajmal: the ledger now shows Rs 13.7M owed, while the handwritten list of 26 November reads Rs 65 to 75 lakh. The creditor register has to settle which is right.'),
    ('file-text', 'Atta Ullah: the note on the entry says Rs 18M was originally due, but the amount posted is Rs 25.09M (Rs 23.89M plus Rs 1.2M). The Finance Office to confirm.'),
]

# ------------------------------------------------------------------ 3. loans and creditors
LEDGER_CR = [('Wajid Sb', 19.41), ('Izaz Hussain and Shoukat (G-Hope)', 17.80), ('Waqas Ajmal', 13.70), ('Atta Ullah', 3.70), ('Nizam Sb', 2.46),
             ('PIHS Hostel', 1.18), ('Najeeb Sb', 0.98), ('Ikram Sb', 0.45)]
HAND_LIST = [('Afreen Khan, ex MNA', 75.0), ('Naseer', 40.0), ('Iftikhar', 17.5), ('Malik Misbah', 7.6), ('Waqas Ajmal (Rs 6.5M to 7.5M)', 7.0), ('Col Tufail', 3.7)]
SETTLE = [
    {'i': 'banknote', 't': 'Pay out from new money', 'x': 'Raise outside funding and repay lenders in full.',
     'good': ['Clears the books and ends the pressure from lenders', 'Keeps the shareholding as it is'],
     'bad': ['The budget already needs Rs 69.5M this year', 'Only realistic for the smaller balances']},
    {'i': 'layers', 't': 'Convert to shares', 'x': 'Settle part of the debt through 20% to 30% of the shares, as raised on 26 November.',
     'good': ['No cash leaves PIHS', 'Ties the largest lenders to the institute\'s success'],
     'bad': ['Dilutes the present shareholders', 'Needs an agreed valuation; the landscape paper gives Rs 12.6, 24.2 or 49.4 crore depending on the case', 'Lenders may not want a minority stake']},
    {'i': 'calendar-check', 't': 'Roll forward on a schedule', 'x': 'Agree a written repayment schedule with each lender.',
     'good': ['Keeps control and cash in PIHS this year', 'Every lender gets a date in writing'],
     'bad': ['The budget shows no surplus until FY 2027-28 (Rs 7.2M projected)', 'Each lender has to agree']},
]
REGISTER_COLS = ['Lender', 'When taken', 'Period', 'Amount taken', 'Returned', 'Outstanding', 'Terms', 'Evidence', 'Per books', 'Difference']

# ------------------------------------------------------------------ 4. budget
CONTROLS = [
    ('gavel', 'The Board approves the budget. Any spending outside it is approved by the Board before any debit or credit is made.'),
    ('pen-line', 'A finance committee, and two signatures on every payment.'),
    ('landmark', 'Fees are received in the bank and payments are made from the bank; cash is for petty items only.'),
    ('chart-column', 'The Finance Office reports budget against actual to the Board every month.'),
    ('zap', 'Urgent items that cannot wait go to an emergency meeting of the Board, recorded in writing.'),
    ('file-text', 'Every liability and loan is written into the creditor register before it is paid.'),
]
FUND = [
    {'i': 'calendar-clock', 't': 'Phase the capital works', 'x': 'Split the Rs 44M of capital spending into what is needed this year and what can wait.',
     'good': ['Cuts this year\'s need straight away'], 'bad': ['Some works support inspections and student numbers']},
    {'i': 'wallet', 't': 'Collect what is billed', 'x': 'The budget expects a quarter of gross fees to go uncollected.',
     'good': ['Every 5 points of collection is worth about Rs 18M on Rs 364.9M of gross fees'], 'bad': ['Needs bank-only collection and follow-up through Student Affairs']},
    {'i': 'handshake', 't': 'Bring in funding', 'x': 'Shareholder funding, a partner or a lender, on terms the Board approves.',
     'good': ['Covers what phasing and collection cannot'], 'bad': ['Adds to what PIHS already owes, or dilutes ownership']},
]

# ------------------------------------------------------------------ 5. organisation
# Proposed structure. Holders are the management side's proposals from the voice notes of 27 November; to be confirmed.
ORGP = {
    'board': {'t': 'Board of Directors', 's': 'Approves policy, the budget, the organogram and any spending outside the budget', 'i': 'landmark'},
    'committees': [('Finance committee', 'Budget, two-signature payments, the creditor register', 'wallet'),
                   ('Academic and examinations committee', 'Academic calendar, results and appointments', 'graduation-cap'),
                   ('Discipline and appeals', 'Applies the Code of Conduct', 'scale')],
    'chair': {'t': 'Chairman of the Board', 'h': 'Proposed: Wajid Sb', 's': 'Advisory and non-executive: regulators, universities and outside relationships. No authority over finance or day-to-day decisions.', 'i': 'crown'},
    'mc': {'t': 'Management committee', 's': 'The heads below meet weekly and report to the Board monthly. The Board names one of them to chair it.', 'i': 'users'},
    'heads': [
        {'k': 'fin', 't': 'Finance and IT', 'h': 'Proposed: Fawad Sb as head, with Talha on the accounts, systems and reporting', 'i': 'banknote',
         'r': ['Ledger, bank reconciliations and month-end close', 'Budget, monthly budget against actual and cash flow', 'Payments with two signatures; the creditor register', 'LMS and ERP, fee vouchers and system access'],
         'units': [('Finance', 'Finance Manager (Amir)'), ('IT', 'IT Manager')], 'kpi': ['Books closed by the 10th of each month', 'No payment outside the budget', 'Fees collected through the bank']},
        {'k': 'ops', 't': 'Administration and HR', 'h': 'Proposed: Fawad Anjum Sb', 'i': 'building-2',
         'r': ['Campus operations, procurement, stores, security, maintenance, hostel and transport', 'HR: hiring, contracts, attendance and payroll inputs', 'Student Affairs, from the second semester (D1)'],
         'units': [('Administration', 'Head of Administration'), ('HR', 'HR Manager'), ('Student Affairs', 'Head of Student Affairs')], 'kpi': ['Posts filled against the approved organogram', 'Complaints closed within the set time', 'Campus checklists completed daily']},
        {'k': 'mkt', 't': 'Marketing and admissions', 'h': 'Proposed: Najib Sb, advised by Fawad Nayyar Sb', 'i': 'megaphone',
         'r': ['Brand, digital channels and content', 'Outreach, events and the ambassador programme', 'Admissions to the second semester (D1), through the CRM'],
         'units': [('Digital marketing', 'On-campus team of 4'), ('Outreach', 'Outreach officers and the ambassador lead'), ('Admissions', 'Admissions Manager')], 'kpi': ['Leads, applications and confirmed admissions each month', 'Cost per enrolled student', 'Response to every enquiry within a day']},
        {'k': 'acad', 't': 'Academics', 'h': 'Proposed: Muzaffar Sb as Dean', 'i': 'graduation-cap',
         'r': ['Heads of department and faculty', 'Academic calendar, timetables and attendance', 'Quality (QEC) and programme approvals'],
         'units': [('Departments', 'Nursing, Allied Health, DPT, Pharm-D, FSc'), ('Quality', 'QEC')], 'kpi': ['Classes held against the timetable', 'Faculty against PNMC and HEC norms', 'Pass rates by programme']},
        {'k': 'exam', 't': 'Examinations', 'h': 'Proposed: Controller of Examinations, from inside or hired from outside', 'i': 'clipboard-check',
         'r': ['Exam registration, eligibility and conduct to the exam manual', 'Results and records, kept apart from teaching'],
         'units': [('Exam office', 'Controller and exam staff')], 'kpi': ['Results on the published date', 'No eligibility exceptions without a record']},
        {'k': 'clin', 't': 'Clinical affairs', 'h': 'Proposed: Sarwar Sb, clinical work only', 'i': 'heart-pulse',
         'r': ['Clinical placements and hospital rotations', 'Clinical hours against PNMC requirements'],
         'units': [('Clinical', 'Placements and rotations')], 'kpi': ['Clinical hours completed by every student']},
    ],
}
HOLDERS = {'cols': ['Role', 'Proposed holder', 'Reports to'],
           'rows': [['Chairman of the Board (non-executive)', 'Wajid Sb', 'Board'],
                    ['Head, Finance and IT', 'Fawad Sb; Talha on accounts and systems', 'Board, through the finance committee'],
                    ['Head, Administration and HR', 'Fawad Anjum Sb', 'Management committee'],
                    ['Head, Marketing and admissions', 'Najib Sb, advised by Fawad Nayyar Sb', 'Management committee'],
                    ['Dean', 'Muzaffar Sb', 'Board, through the academic committee'],
                    ['Controller of Examinations', 'To be decided: inside or outside hire', 'Board, through the academic committee'],
                    ['Clinical affairs', 'Sarwar Sb', 'Dean'],
                    ['Finance Manager', 'Amir', 'Head, Finance and IT']],
           'note': 'From the management side\'s voice notes of 27 November. The Board confirms or changes each name today.'}
RHYTHM = {'cols': ['What', 'Who', 'To whom', 'When'],
          'rows': [['Cash position and payments made', 'Finance Office', 'Finance committee', 'Weekly'],
                   ['Leads, applications and admissions', 'Marketing and admissions', 'Management committee', 'Weekly'],
                   ['Management committee meeting and minutes', 'The heads', 'Board', 'Weekly; minutes within two days'],
                   ['Budget against actual, with the creditor register', 'Finance Office', 'Board', 'Monthly, by the 15th'],
                   ['Attendance, classes held and results', 'Dean and Controller of Examinations', 'Academic committee', 'Monthly'],
                   ['Staff movements, open posts and payroll inputs', 'HR', 'Management committee', 'Monthly'],
                   ['Complaints, discipline and student issues', 'Student Affairs', 'Management committee', 'Monthly'],
                   ['Policy and SOP changes', 'Owner of the document', 'Board', 'As needed, with version and date']]}
COSTS = {'cols': ['New post', 'Team', 'Number', 'Per month (Rs)', 'A year (Rs M)'],
         'rows': [['Content and social media lead', 'Digital marketing', '1', '80,000', '0.96'],
                  ['Video and photo editor', 'Digital marketing', '1', '60,000', '0.72'],
                  ['Graphic designer', 'Digital marketing', '1', '50,000', '0.60'],
                  ['Ads and community executive', 'Digital marketing', '1', '50,000', '0.60'],
                  ['Outreach officer (schools and colleges)', 'Outreach', '2', '90,000', '1.08'],
                  ['Ambassador programme coordinator', 'Outreach', '1', '45,000', '0.54'],
                  ['Student Affairs officer (counselling and complaints)', 'Student Affairs', '2', '90,000', '1.08'],
                  ['Careers and placement officer', 'Student Affairs', '1', '60,000', '0.72']],
         'foot': ['Total', '', '10', '525,000', '6.30'],
         'note': 'Salary levels are planning estimates for the budget; HR confirms them against the market before hiring. Paid media, production and events come from the marketing budget of Rs 23.3M.'}
ORG_FLAGS = [
    ('git-fork', 'The Dean would report to two people (Fawad Anjum Sb and Fawad Nayyar Sb) under the voice-note proposal. We propose one line, to the Board through the academic committee, so that accountability is clear.'),
    ('user-round', 'There is no single executive head. The management committee works only if the Board names who chairs it and who decides when the heads disagree.'),
    ('clipboard-check', 'Examinations sit outside the Dean, so that results are kept apart from teaching. This matches the examination manual and HEC practice.'),
    ('banknote', 'Finance moves to Fawad Sb with Talha on the back end. The handover, the bank mandates and the two signatories should be named today.'),
]

# ------------------------------------------------------------------ 7. policies
PMAP_LEVELS = [('Policy', 'What the Board approves', 'landmark'), ('SOP', 'How each process runs', 'list-checks'), ('Work instruction', 'Step by step at the desk', 'clipboard-list'),
               ('Forms and checklists', 'What is filled in', 'file-text'), ('Records and registers', 'What is kept as evidence', 'library')]
PMAP = [  # owner, documents, status
    {'o': 'Board', 'i': 'landmark', 'docs': [('Code of Conduct and Disciplinary Rules 2026, v2.3', 'manual-conduct', 'For approval'),
                                              ('Delegation of authority and the organogram', None, 'Item 5')]},
    {'o': 'Administration and HR', 'i': 'building-2', 'docs': [('Administration Operations Manual, PIHS-OPS-MAN-001 (5 policies, SOPs, checklists)', 'manual-admin', 'For approval'),
                                                               ('Faculty and Staff Handbook; Support and Contract Staff Handbook', 'manual-conduct', 'For approval'),
                                                               ('HR policy manual', None, 'Awaited')]},
    {'o': 'Marketing and admissions', 'i': 'user-plus', 'docs': [('Admissions Policy and Operations Manual, ADM-01, with the SOP book and desk guide', 'manual-admissions', 'For approval'),
                                                                 ('Ambassador programme SOP', 'ambassador-sop', 'For approval')]},
    {'o': 'Finance and IT', 'i': 'banknote', 'docs': [('Scholarship and Financial Aid Manual, SFA-01, with guides, forms and register', 'manual-admissions', 'For approval'),
                                                      ('Accounts manual', None, 'Awaited')]},
    {'o': 'Student Affairs', 'i': 'users', 'docs': [('Student Handbook, Code of Conduct', 'manual-conduct', 'For approval')]},
    {'o': 'Academics and examinations', 'i': 'graduation-cap', 'docs': [('Examination manual', None, 'Awaited'), ('Academic calendar and attendance policy', None, 'Awaited')]},
]
SIGN = {'cols': ['Document', 'Reference', 'Owner', 'Board action'],
        'rows': [['Code of Conduct and Disciplinary Rules 2026, with three handbooks and the review note', 'v2.3', 'Board; Student Affairs; HR', 'Approve'],
                 ['Administration Operations Manual: campus operations, procurement, assets and stores, security, maintenance', 'PIHS-OPS-MAN-001', 'Head of Administration', 'Approve'],
                 ['Admissions Policy and Operations Manual, SOP book, desk guide, applicant guide, form and merit workbook', 'ADM-00 to ADM-07', 'Head of Admissions', 'Approve'],
                 ['Scholarship and Financial Aid Manual, with guides, forms and the register and budget', 'SFA-01 to SFA-06, v1.1', 'Finance; scholarship committee', 'Approve']]}

# ------------------------------------------------------------------ 8. options
ROUTES = {'cols': ['Route', 'What it offers', 'Main risk', 'Time'],
          'rows': [['SZABMU affiliation', 'An established affiliation; little capital up front', 'Intake and revenue shrink; outside control', '3 to 9 months'],
                   ['Prime degree-awarding institute (DAI)', 'Keeps the Prime name and awards its own degrees', 'Charter, land, funding and programme scope', '12 to 24 months'],
                   ['PUNST university', 'A full university and room to expand', 'The bill\'s status; the most capital and execution', '18 to 36 months or more'],
                   ['Partner university campus', 'Could hold the intake; shared resources', 'Brand, royalties, control and campus approval', '6 to 18 months']],
          'note': 'Timelines are the paper\'s planning assumptions, not regulatory guarantees.'}
SCORES = {'cats': ['SZABMU', 'DAI', 'PUNST', 'Partner'], 'series': [('Balanced', [64.8, 65.4, 60.4, 63.8]), ('Survival', [66.3, 62.1, 53.1, 65.3]), ('Ownership', [59.0, 74.2, 74.5, 60.6])]}
STRESS = [('Restrictive', 280, 75.84), ('Negotiated', 370, 48.54), ('Favourable', 540, -3.06)]
LANDSCAPE = [
    ('shield-check', 'PMDC has stopped new medical colleges, and PNMC has paused new nursing institutions for six months.'),
    ('gavel', 'The PUNST bill passed the Senate on 7 August 2023 and appears to have lapsed; its status has to be confirmed before anything is planned on it.'),
    ('building-2', 'HEC norms: about 10 acres and Rs 200M for a university, and about 3⅓ acres and Rs 50M for a degree-awarding institute.'),
    ('handshake', 'IUHT and Federal Ziauddin are the most likely university partners for a campus arrangement.'),
    ('route', 'The research recommends renewing SZABMU, leading with a partner campus and preparing the case for a DAI.'),
    ('calculator', 'Indicative value of PIHS: Rs 12.6, 24.2 or 49.4 crore, depending on the case.'),
]
MILESTONES = [('4 Dec 2026', 'Regulatory position, seats, legacy students and the PUNST status', 'Registrar, legal, HEC liaison'),
              ('11 to 22 Dec 2026', 'Partner offers, the financial model, land and terms', 'Management, finance, legal'),
              ('31 Dec 2026', 'Evidence-based final matrix and the decision', 'Board strategy group')]

# ------------------------------------------------------------------ awaited items: each can take a note and a document when it arrives
AW = lambda key, t, frm: {'k': key, 't': t, 'from': frm}

D = lambda *ids: list(ids)
SECTIONS = [
    {'id': 's2-agenda', 'sit': 's2', 'n': 0, 'nav': 'Agenda', 'i': 'clipboard-list', 'title': 'Agenda, Sitting II',
     'lede': 'Nine items, under three hours. The first sitting looked back; this one settles the accounts, the money, the organisation and the direction.',
     'docs': [], 'blocks': [{'t': 'flow', 'items': FLOW}, {'t': 'agenda', 'sit': 's2'},
                            {'t': 'note', 'x': 'Items marked Awaited are listed where they belong. When one arrives, it can be added against its line with a note and the document.'}]},
    {'id': 's2-opening', 'sit': 's2', 'nav': 'Opening', 'i': 'history', 'title': 'Opening: the 26 November decisions',
     'lede': 'Read back the eleven decisions of the first sitting, see where each is taken up today, and sign the notes.',
     'docs': D('notes-26nov'),
     'blocks': [{'t': 'kpis', 'items': [{'v': '11', 'l': 'Decisions on 26 November'}, {'v': '38', 'l': 'Actions, by department'}, {'v': '15', 'l': 'Items carried to today'}, {'v': '8', 'l': 'Signatures on the notes'}]},
                {'t': 'table', 'h': 'Decisions of 26 November and where each stands', 'cols': ['', 'Decision', 'Today'], 'rows': [list(x) for x in DECISIONS], 'doc': 'notes-26nov', 'cls': 'dec'},
                {'t': 'await', 'h': 'To complete at this item', 'items': [AW('s2o-sign', 'Signed copy of the notes of 26 November', 'All signatories')]}]},
    {'id': 's2-accounts', 'sit': 's2', 'nav': 'Accounts adjustments', 'i': 'book-open', 'title': 'Accounts FY 2025-26: the adjustments of 28 November',
     'lede': 'Entries agreed with Wajid Sb on his drawings and loan account, and loans brought forward from before July 2025, posted to the accounts workbook for the Board\'s approval.',
     'docs': D('annual-accounts-fy26', 'wajid-statement-fy26'),
     'blocks': [{'t': 'kpis', 'items': [{'v': 'Rs 89.9M', 'l': 'Surplus, was Rs 92.6M'}, {'v': 'Rs 19.0M', 'l': 'Wajid Sb drawings, was Rs 26.7M'},
                                        {'v': 'Rs 19.4M', 'l': 'Owed to Wajid Sb, was Rs 15.2M'}, {'v': 'Rs 73.6M', 'l': 'Old loans brought onto the books', 'tone': 'red'}],
                 'note': '56 entries in four groups: J1 drawings reclassified (33 lines), J2 loan account reclassified (16 lines), J3 the D1 reversal (1 line) and K1 loans brought forward (6 lines). Expenses rise by Rs 2.67M; everything else moves between balance sheet accounts.'},
                {'t': 'ba', 'h': 'Before and after the 28 November entries', 'unit': 'Rs M', 'items': BA, 'doc': 'annual-accounts-fy26'},
                {'t': 'recon', 'w': 'half', 'h': 'Wajid Sb drawings', 'unit': 'Rs M', 'rows': DRAW_WALK, 'doc': 'wajid-statement-fy26'},
                {'t': 'recon', 'w': 'half', 'h': 'Owed to Wajid Sb on his loan account', 'unit': 'Rs M', 'rows': LOAN_WALK, 'doc': 'wajid-statement-fy26'},
                {'t': 'hbars', 'h': 'Where the Rs 13.8M taken out of drawings went', 'unit': 'Rs M', 'items': MOVED},
                {'t': 'table', 'h': 'Loans brought forward from before July 2025', 'sub': 'Rs M', **K_ROWS},
                {'t': 'ilist', 'tone': 'bad', 'h': 'For the Board\'s decision before these entries are final', 'items': ACC_FLAGS},
                {'t': 'await', 'h': 'Still to come from the Finance Office', 'items': [
                    AW('s2a-soneri', 'Soneri bank moves marked on the loan account sheet but not yet in the entries (seven lines)', 'Finance Office'),
                    AW('s2a-bazai', 'Loan return to Senator Naseebullah Bazai on the loan account: the other side of the entry', 'Finance Office'),
                    AW('s2a-postrn', 'Post-RN fee receipts used for payments: the details', 'Finance Office'),
                    AW('s2a-fees', 'Fee standardisation data, to show the claim in figures (D11)', 'Finance Office'),
                    AW('s2a-prior', 'Treatment of the profit or loss of past years and the FY 2024-25 closing balance sheet', 'Finance Office')]}]},
    {'id': 's2-loans', 'sit': 's2', 'nav': 'Loans and creditors', 'i': 'scale', 'title': 'Loans and creditors: what PIHS owes and how to settle it',
     'lede': 'Three lists of what PIHS owes do not yet agree. The creditor register settles them line by line; the Board then chooses how each lender is paid.',
     'docs': D('wajid-liabilities', 'annual-accounts-fy26'),
     'blocks': [{'t': 'kpis', 'items': [{'v': 'Rs 59.8M', 'l': 'Owed on the ledger after 28 Nov'}, {'v': 'Rs 150.3M+', 'l': 'On the handwritten list, four names blank', 'tone': 'red'},
                                        {'v': 'Rs 75.0M', 'l': 'Largest single lender, handwritten list'}, {'v': 'Rs 107.2M', 'l': 'Repaid, printed list'}]},
                {'t': 'hbars', 'w': 'half', 'h': 'Owed on the ledger, after the 28 November entries', 'unit': 'Rs M', 'items': LEDGER_CR},
                {'t': 'hbars', 'w': 'half', 'h': 'Handwritten list of 26 November', 'unit': 'Rs M', 'items': HAND_LIST},
                {'t': 'note', 'tone': 'warn', 'x': 'The ledger, the handwritten list and the printed list do not agree, and only two names (Afreen Khan and Waqas Ajmal) appear on more than one. No lender should be paid, or offered shares, until its line in the register is agreed with the evidence.'},
                {'t': 'opts', 'h': 'How lenders could be settled', 'items': SETTLE,
                 'rec': 'Complete the register first. Then offer shares only to the largest lenders and only at a valuation the Board approves, and put the rest on written schedules. Nothing is paid outside the budget (D5).'},
                {'t': 'chips', 'h': 'Creditor register: the columns agreed on 26 November (D6)', 'items': REGISTER_COLS,
                 'note': 'One line per lender, largest first. Where no record exists, the amount is taken from memory as a range and marked for confirmation.'},
                {'t': 'await', 'h': 'Awaited', 'items': [AW('s2l-register', 'Creditor register in the agreed format', 'Amir (Finance Manager) and Yasir'),
                                                         AW('s2l-feelist', 'Fee list: cheque, cash and enrolled students', 'Finance Office')]}]},
    {'id': 's2-budget', 'sit': 's2', 'nav': 'Budget and controls', 'i': 'calculator', 'title': 'Budget FY 2026-27: funding the gap and the controls',
     'lede': 'The budget shows an operating shortfall of about Rs 2.5 crore and about Rs 4.4 crore of capital works. The Board approves the budget and how the gap is funded, and the controls on spending start today.',
     'docs': D('budget-fy27'),
     'blocks': [{'t': 'kpis', 'items': [{'v': '(Rs 25.3M)', 'l': 'Operating result', 'tone': 'red'}, {'v': 'Rs 44.2M', 'l': 'Capital works'},
                                        {'v': 'Rs 69.5M', 'l': 'Funding needed', 'tone': 'red'}, {'v': 'Rs 248.7M', 'l': 'Net revenue'}]},
                {'t': 'recon', 'w': 'half', 'h': 'What has to be funded this year', 'unit': 'Rs M', 'doc': 'budget-fy27',
                 'rows': [('Net revenue', 248.7, 'open'), ('Less: operating costs', -274.0, 'less'), ('Operating result', -25.3, 'total'), ('Add: capital works', -44.2, 'less'), ('Funding needed', -69.5, 'total')]},
                {'t': 'ilist', 'w': 'half', 'h': 'Controls on spending from today', 'tone': 'good', 'items': CONTROLS},
                {'t': 'opts', 'h': 'Ways to close the gap', 'items': FUND, 'rec': 'Use all three in this order: phase the works, collect what is billed, then fund the remainder on terms the Board approves.'},
                {'t': 'await', 'h': 'Awaited', 'items': [AW('s2b-consol', 'Consolidated budget sheet with the working of each department and section', 'Finance Office'),
                                                         AW('s2b-committee', 'Finance committee members and the two signatories', 'Board'),
                                                         AW('s2b-payroll', 'Payroll plan for the year, against the approved organogram', 'HR and Finance Office')]}]},
    {'id': 's2-people', 'sit': 's2', 'nav': 'Organisation', 'i': 'network', 'title': 'Organisation: roles, reporting lines and the organogram',
     'lede': 'Who does what, who reports to whom and when, and the posts to add. The Board recommends and approves; the heads run the institute.',
     'docs': D('payroll-oct26', 'hr-vacancies-nov26'),
     'blocks': [{'t': 'lead', 'x': 'One owner for every function, one line of reporting for every head, and nothing spent outside the budget without the Board.'},
                {'t': 'orgp', 'org': ORGP},
                {'t': 'table', 'w': 'half', 'h': 'Proposed holders', **HOLDERS},
                {'t': 'ilist', 'w': 'half', 'tone': 'bad', 'h': 'Points to settle', 'items': ORG_FLAGS},
                {'t': 'table', 'h': 'Who reports what, to whom and when', **RHYTHM},
                {'t': 'table', 'h': 'New cost heads: marketing team and Student Affairs', 'sub': 'Planning estimates', **COSTS},
                {'t': 'orgcur'},
                {'t': 'await', 'h': 'Awaited', 'items': [AW('s2p-jd', 'Job descriptions and KPIs for each head', 'Talha'),
                                                         AW('s2p-view', 'The organogram as discussed with Wajid Sb', 'Talha'),
                                                         AW('s2p-continuity', 'Continuity of the management team (raised on 26 November)', 'Board')]}]},
    {'id': 's2-marketing', 'sit': 's2', 'nav': 'Marketing', 'i': 'megaphone', 'title': 'Marketing and admissions: rebuilding the intake',
     'lede': 'Rebuild trust first, then reach. The landscape and plan, the ambassador programme and its SOP.',
     'docs': D('marketing-plan', 'ambassador-proposal', 'ambassador-sop'),
     'blocks': [{'t': 'kpis', 'items': [{'v': '1.9%', 'l': 'Marketing as % of revenue, FY 2025-26', 'tone': 'red'}, {'v': 'Rs 0.7M', 'l': 'Spent in Q1 of Rs 6.4M budgeted', 'tone': 'red'},
                                        {'v': 'Rs 23.3M', 'l': 'Marketing budget FY 2026-27'}, {'v': '4', 'l': 'On-campus digital team proposed'}]},
                {'t': 'mktplan'},
                {'t': 'ilist', 'w': 'half', 'h': 'Ambassador programme, as proposed', 'tone': 'good', 'items': [
                    ('id-card', 'Each ambassador is registered with Admissions and gets a referral code.'),
                    ('graduation-cap', 'Training on the programmes, the fees and what may not be promised.'),
                    ('badge-check', 'Commission for each confirmed admission, paid after the student pays.'),
                    ('trending-up', 'Levels: Bronze (1 to 4 admissions), Silver (5 to 9), Gold (10 or more) and Elite.'),
                    ('shield-check', 'No fee collection by ambassadors and no discount promises.')]},
                {'t': 'ilist', 'w': 'half', 'h': 'Before it starts', 'tone': 'bad', 'items': [
                    ('calculator', 'Set the commission per admission inside the marketing budget.'),
                    ('monitor', 'Track every referral code in the admissions CRM.'),
                    ('users', 'Name the coordinator and the approval of each payout.')]},
                {'t': 'await', 'h': 'Awaited', 'items': [AW('s2m-report', 'First marketing report (on the 26 November list)', 'Najib Sb'),
                                                         AW('s2m-costs', 'Marketing cost heads: monthly and yearly budgets for the team, digital, outreach and the ambassador programme', 'Najib Sb')]}]},
    {'id': 's2-policies', 'sit': 's2', 'nav': 'Policies and manuals', 'i': 'file-text', 'title': 'Policies and manuals for approval',
     'lede': 'Four sets are ready for signature. Each document has an owner, sits at one level of the hierarchy and is kept with a version and date.',
     'docs': D('manual-conduct', 'manual-admin', 'manual-admissions'),
     'blocks': [{'t': 'kpis', 'items': [{'v': '4', 'l': 'Sets for approval'}, {'v': '27', 'l': 'Documents in the sets'}, {'v': '5', 'l': 'Administration policies'}, {'v': '4', 'l': 'Still awaited'}]},
                {'t': 'levels', 'h': 'How the documents fit together', 'items': PMAP_LEVELS},
                {'t': 'pmap', 'h': 'Who owns which document', 'items': PMAP},
                {'t': 'table', 'h': 'For approval today', **SIGN},
                {'t': 'await', 'h': 'Awaited', 'items': [AW('s2x-hr', 'HR policy manual', 'HR'), AW('s2x-acc', 'Accounts manual', 'Finance Office'),
                                                         AW('s2x-exam', 'Examination manual', 'Examinations'), AW('s2x-doa', 'Delegation of authority', 'Board')]}]},
    {'id': 's2-options', 'sit': 's2', 'nav': 'Way forward', 'i': 'route', 'title': 'Way forward: institutional options and the landscape',
     'lede': 'Four routes to a lasting degree-awarding position. The decision asked for today is a time-bound review, not a commitment.',
     'docs': D('options-brief', 'options-paper', 'landscape-research'),
     'blocks': [{'t': 'lead', 'x': 'Approve parallel due diligence to protect current students and revenue while finding the most viable route to independent degree-awarding authority. No binding commitment at this stage.'},
                {'t': 'launch', 'href': 'landscape/', 'k': 'Research for this item, 28 Nov 2026',
                 'h': 'Future of education and the PIHS landscape',
                 'x': 'How education is changing worldwide and in Pakistan, an interactive map of 40 competitors, possible partners and benchmarks, a programme matrix, an earnings calculator and a suggested two-arm structure.',
                 'stats': [['762,499', 'Pakistanis registered for jobs abroad in 2025'], ['-11.8%', 'University enrolment, 2020-21 to 2023-24'], ['40', 'Players profiled on the map'], ['10', 'Programme lines scored']]},
                {'t': 'table', 'h': 'The four routes', **ROUTES, 'doc': 'options-brief'},
                {'t': 'gbars', 'w': 'half', 'h': 'Weighted scores by priority', 'sub': 'Points out of 100', **SCORES, 'doc': 'options-brief',
                 'note': 'Survival favours SZABMU; ownership favours PUNST and the DAI. The scores are close and preliminary.'},
                {'t': 'stress', 'w': 'half', 'h': 'SZABMU intake stress test', 'items': STRESS, 'base': 530, 'doc': 'options-brief'},
                {'t': 'ilist', 'h': 'What the landscape research found', 'items': LANDSCAPE},
                {'t': 'miles', 'h': 'Milestones proposed', 'items': MILESTONES},
                {'t': 'await', 'h': 'Awaited', 'items': [AW('s2w-model', 'Ten-year cohort and cash-flow model', 'Finance Office'),
                                                         AW('s2w-reg', 'Written confirmations from the regulators and non-binding partner offers', 'Registrar and legal'),
                                                         AW('s2w-premises', 'Premises and rent: the five to ten year plan for the space', 'Board')]}]},
]

# ------------------------------------------------------------------ 6. marketing (summary of the landscape and plan paper; sources listed in the paper)
MKT = {
    'comp': {'cols': ['College', 'BSN tuition a semester', 'Teaching hospital', 'Degree from', 'Spring 2027 cycle'],
             'rows': [['Shifa College of Nursing', 'Rs 165,000', 'Shifa International', 'Shifa Tameer-e-Millat University', 'Applications closed 26 Sep; test in Oct'],
                      ['Foundation University College of Nursing', 'Rs 157,000', 'Fauji Foundation Hospital', 'Foundation University', 'Closed 16 Nov; test 28 Nov'],
                      ['Rawal College of Nursing', 'Rs 150,000 to 155,000', 'Rawal General and Dental', 'Affiliated', 'Fees published to 2029'],
                      ['Riphah College of Nursing', 'About Rs 128,000', 'Riphah teaching hospitals', 'Riphah International University', '60 seats, spring intake'],
                      ['Smaller private colleges', 'Rs 30,000 to 100,000', 'Mostly none of their own', 'Affiliated', 'Rolling'],
                      ['PIHS', 'About Rs 150,000', 'Hospital on site', 'SZABMU affiliation', 'No campaign in the last window']],
             'note': 'Islamabad has 36 nursing colleges. Fees are the published first-year tuition, before admission and other charges.'},
    'stage': [('smartphone', 'Social media pages are thin and irregular, and recent posts are AI-made images rather than real students and staff.'),
              ('star', 'Google and community reviews are poor, and none are answered. The main admissions portal lists no reviews, no phone number and no notice since 2025.'),
              ('users', 'Students talk about the fee standardisation strike and the refunds, so word of mouth works against PIHS.'),
              ('calendar-clock', 'No marketing ran in the April to July 2026 window; Rs 0.7M of the Rs 6.4M first-quarter budget was spent.')],
    'rebuild': [('heart', 'Fix what students complain about first: fees made clear, complaints closed on time, classes held to the timetable.'),
                ('camera', 'Show real people: students, faculty, labs and the hospital. No AI-made posts.'),
                ('message-circle', 'Answer every review and comment in public within two days, the good and the bad.'),
                ('badge-check', 'Prove outcomes: pass rates, clinical placements, licences and jobs, including overseas nursing.'),
                ('file-text', 'Publish fees, scholarships and the refund policy in one place, so nothing is promised that is not written.')],
    'channels': [('smartphone', 'Social media, reactivated', 'Instagram, Facebook, TikTok and YouTube, with a weekly plan. Short video first.'),
                 ('camera', 'Students as creators', 'Students film their day, labs and clinicals; small monthly prizes, approved before posting.'),
                 ('id-card', 'Ambassador programme', 'Referral codes for students and alumni, commission after the student pays.'),
                 ('printer', 'Physical outreach', 'Visits to FSc colleges and schools, banners on the routes in, and admission desks at events.'),
                 ('calendar-check', 'Open days and health camps', 'Campus open days each intake, and free health camps run by students in nearby areas.'),
                 ('search', 'Search and portals', 'Google business profile, the website and the admissions portals kept current, with the fee and the phone number.'),
                 ('message-circle', 'WhatsApp and the CRM', 'Every enquiry logged and answered within a day, followed up in five steps.'),
                 ('handshake', 'Hospitals and employers', 'Placement and hiring partners named in every campaign; the overseas nursing pathway.')],
    'targets': {'cols': ['FY 2026-27', 'Conservative', 'Base', 'Target'],
                'rows': [['New students admitted (budget assumes 530)', '400', '530', '600'],
                         ['Leads logged in the CRM', '3,300', '4,400', '5,000'],
                         ['Applications completed', '800', '1,060', '1,200'],
                         ['Admissions through ambassadors', '10%', '15%', '20%'],
                         ['Marketing cost per new student', 'Rs 58,000', 'Rs 44,000', 'Rs 39,000'],
                         ['New Google reviews, every one answered', '60', '100', '150']],
                'note': 'Leads and applications assume 12% of leads and half of completed applications become admissions; the CRM replaces these with actual rates after the spring intake. Cost per student uses the Rs 23.3M marketing budget.'},
    'mix': [('BSN', 150), ('FSc and diploma', 150), ('Post-RN', 100), ('Allied Health', 50), ('DPT', 40), ('Pharm-D (40 needed to keep the affiliation)', 40)],
}
