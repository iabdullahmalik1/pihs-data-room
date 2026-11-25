"""Visual summaries for each document. Every figure is taken from the document itself; 'find' points the
"Open in document" link at the page or sheet that holds the text. Run before build.py writes the manifest."""
import json, pathlib

V = {}

V['notes-23nov'] = [{'t': 'meeting', 'id': 'notes-23nov'}]
V['notes-24nov'] = [{'t': 'meeting', 'id': 'notes-24nov'}]

V['budget-fy27'] = [
    {'t': 'kpis', 'items': [
        {'v': 'Rs 248.7M', 'l': 'Net revenue, after doubtful debts and scholarships'},
        {'v': 'Rs 274.0M', 'l': 'Operating costs'},
        {'v': '(Rs 25.3M)', 'l': 'Operating deficit', 'c': 'red'},
        {'v': '(Rs 69.5M)', 'l': 'Funding needed after capex of Rs 44.2M', 'c': 'red'}],
     'find': 'Funding surplus / (requirement)'},
    {'t': 'groups', 'title': 'Budget and projection, Rs M', 'cats': ['FY 2026-27', 'FY 2027-28', 'FY 2028-29'],
     'series': [{'n': 'Net revenue', 'c': 'pihs', 'v': [248.7, 296.7, 337.1]},
                {'n': 'Operating costs', 'c': 'mt', 'v': [274.0, 289.6, 316.8]}],
     'foot': [('Operating result', ['(25.3)', '7.2', '20.3']), ('Cumulative funding position', ['(69.5)', '(67.2)', '(51.8)'])],
     'find': 'Projection for FY2027-28'},
    {'t': 'bars', 'title': 'Where the FY 2026-27 costs go, Rs M', 'items': [
        {'l': 'Salaries', 'v': 96.4}, {'l': 'Rent', 'v': 55.4}, {'l': 'Marketing heads 51000 to 51050', 'v': 23.3},
        {'l': 'Accreditation and quality assurance', 'v': 21.2}, {'l': 'Building maintenance', 'v': 16.3},
        {'l': 'Utilities and internet', 'v': 15.3}, {'l': 'Gifts and donations head 51320', 'v': 12.0}, {'l': 'All other heads', 'v': 34.1}],
     'note': 'The workbook summary sums rows 126 to 190 and leaves out the Rs 12M on row 193, so the reviewed deficit is Rs 25.3M, not Rs 13.3M.',
     'find': 'Summary formula leaves out'},
    {'t': 'table', 'title': 'Q1 (July to September 2026): budget against cash actuals, Rs M',
     'head': ['Line', 'Q1 budget', 'Q1 actual', 'Reading'],
     'rows': [['Fees collected', '62.2', '69.7', 'Ahead; Q1 is the heavy collection quarter'],
              ['Salaries (accrual basis)', '24.1', '14.8', 'Below budget; the one genuine saving'],
              ['Rent (accrual basis)', '13.2', '13.2', 'On budget; cash paid only 7.75'],
              ['Marketing, admissions and events', '6.4', '0.7', 'The Rs 16M top-up is unspent'],
              ['Cafeteria, meals and hostel', '1.2', '3.3', 'Over budget; no cafe income recorded'],
              ['Capital expenditure', '11.0', '0.0', 'No works started'],
              ['Items outside the budget', '0.0', '23.9', 'Related institutions, loans, drawings']],
     'find': 'Budget variance report, Q1'},
    {'t': 'points', 'title': 'Review findings in the workbook', 'items': [
        'Gross fees of Rs 364.9M compare with Rs 205.6M posted in FY 2025-26; net revenue is 21% above last year.',
        'Salaries of Rs 96.4M are HR payroll of Rs 78.4M for 98 staff plus Rs 18M for three senior posts. Pay actually made runs well below budget.',
        'Rs 15.5M of accreditation is the 5% fee on BSN, Post-RN and DPT gross fees, so it moves with revenue.',
        'Rs 39.8M of building works is on leased premises, of which Rs 13.1M of renovation is one-off.',
        'Audit, tax adviser, bank charges and professional fees carry no budget.',
        'Loan repayments and owner-side outflows from July to October run at about Rs 89M a year outside the budget.'],
     'find': 'Findings'},
]

V['funds-report-jul-oct26'] = [
    {'t': 'kpis', 'items': [
        {'v': 'Rs 75.81M', 'l': 'Fees that reached PIHS accounts'},
        {'v': 'Rs 77.18M', 'l': 'Paid out in the period'},
        {'v': 'Rs 5.97M', 'l': 'Growth in rent arrears', 'c': 'red'},
        {'v': '75%', 'l': 'Of payments made in cash', 'c': 'red'}], 'find': 'Summary'},
    {'t': 'bars', 'title': 'Where fees were received, Rs M', 'items': [
        {'l': 'UBL', 'v': 23.62}, {'l': 'Cash', 'v': 23.22}, {'l': 'Meezan', 'v': 14.96}, {'l': 'HBL', 'v': 12.48},
        {'l': 'Soneri', 'v': 1.22}, {'l': 'BOP', 'v': 0.31}, {'l': 'Kept outside PIHS accounts', 'v': 3.65, 'c': 'red'}],
     'find': 'Income: fees through bank and cash'},
    {'t': 'stack', 'title': 'Where the money went, Rs M', 'items': [
        {'l': 'Operating costs', 'v': 51.94}, {'l': 'Related institutions', 'v': 10.58}, {'l': 'Loan repayments', 'v': 9.18},
        {'l': 'Family drawings', 'v': 4.59}, {'l': 'Student refunds', 'v': 0.73}, {'l': 'Laptops', 'v': 0.16}],
     'find': 'Where the money went'},
    {'t': 'groups', 'title': 'Operating payments by month, Rs M', 'cats': ['Jul', 'Aug', 'Sep', 'Oct to 26th'],
     'series': [{'n': 'All operating payments', 'c': 'mt', 'v': [18.26, 15.20, 9.67, 8.82]},
                {'n': 'Rent paid (Rs 4.4M due each month)', 'c': 'pihs', 'v': [4.30, 3.45, 0.0, 3.88]}],
     'find': 'Expenses paid by category'},
    {'t': 'points', 'title': 'Matters the report raises', 'items': [
        'Rs 18.69M, or 23.5% of fees collected, went to the owner side through related institutions, drawings and fees kept directly.',
        'Three related-institution payments exceed the Rs 1.5M limit that needs full Board approval; no approval is referenced.',
        'Rs 8.18M of bank receipts are not matched to any student.',
        '112 cash payments were above Rs 100,000, although the Accounts Manual allows cash only for petty cash.',
        'PIHS repaid Rs 9.11M of loans and borrowed Rs 1.28M, reducing debt by about Rs 7.8M.',
        'No opening balances were supplied, so the report shows movements rather than closing balances.'],
     'find': 'Drawings and related institutions'},
]

V['annual-accounts-fy26'] = [
    {'t': 'kpis', 'items': [
        {'v': 'Rs 263.8M', 'l': 'Revenue'}, {'v': 'Rs 92.6M', 'l': 'Surplus, 35.1% of revenue'},
        {'v': 'Rs 1.39M', 'l': 'Cash at 30 June 2026', 'c': 'red'}], 'find': 'Summary'},
    {'t': 'stack', 'title': 'Revenue, Rs M', 'items': [
        {'l': 'Tuition', 'v': 215.8}, {'l': 'Admission fees', 'v': 37.0}, {'l': 'Examination fees', 'v': 10.9}],
     'find': 'Income statement'},
    {'t': 'bars', 'title': 'Operating costs, Rs M', 'items': [
        {'l': 'Salaries and wages', 'v': 53.2}, {'l': 'Building rent', 'v': 50.45}, {'l': 'Utilities', 'v': 14.7},
        {'l': 'Provision for doubtful fees', 'v': 14.4}, {'l': 'Examinations and accreditation', 'v': 12.1}, {'l': 'All other costs', 'v': 25.5}],
     'find': 'Salaries & wages'},
    {'t': 'flow2', 'title': 'Cash for the year, Rs M',
     'in': [{'l': 'Fees collected', 'v': 228.2}, {'l': 'Loans received', 'v': 57.3}],
     'out': [{'l': 'Running costs', 'v': 143.3}, {'l': 'Lenders', 'v': 68.0}, {'l': 'Owners and related parties', 'v': 65.8}, {'l': 'Fixed assets', 'v': 7.6}],
     'note': 'Operations produced Rs 84.9M of cash; Rs 133.7M went to lenders, owners and related parties.', 'find': 'Collections and expenses'},
    {'t': 'points', 'title': 'Points for the board', 'items': [
        'Rent charged was Rs 50.45M against Rs 40.7M paid, leaving Rs 19.5M owed at 30 June 2026.',
        'Owner drawings were Rs 42.0M. A separate statement goes to the principal owner for line-by-line verification.',
        'Two thirds of assets (Rs 56.7M) are debit balances in loan accounts whose recovery is not established.',
        'Rs 26.4M of tuition was still owed by students at 30 June, and Rs 28.4M of rent and salaries was owed by PIHS.',
        'The audited statements filed for the same year report revenue of Rs 57.0M.'], 'find': 'Balance sheet'},
]

V['wajid-statement-fy26'] = [
    {'t': 'kpis', 'items': [
        {'v': 'Rs 26.67M', 'l': 'Drawings for the year, 313 entries'},
        {'v': 'Rs 15.22M', 'l': 'Loan balance owed to him at 30 June'},
        {'v': 'Rs 11.45M', 'l': 'Net taken out', 'c': 'red'}], 'find': 'Position at 30 June 2026'},
    {'t': 'bars', 'title': 'Loan account for the year, Rs M', 'items': [
        {'l': 'Received on loan account (20 entries)', 'v': 31.60}, {'l': 'Paid out on loan account (28 entries)', 'v': 16.38},
        {'l': 'Balance owed at 30 June', 'v': 15.22}, {'l': 'Drawings', 'v': 26.67, 'c': 'red'}], 'find': 'Received on loan account'},
    {'t': 'points', 'title': 'What the statement asks him to confirm', 'items': [
        'Each drawings entry was money taken by him, paid for him or paid on his order.',
        'Each loan receipt was his own money lent to PIHS, and each payment a repayment to him or on his behalf.',
        'Whether the bank credit, vehicle and third-party items on the loan account are personal obligations or PIHS borrowings.',
        'The entries on the Other Entries tab that name him but sit in other accounts.',
        'Each line is to be marked Agreed, Not agreed or Query, with a remark where not agreed.'], 'find': 'What Wajid Sb is asked to confirm'},
]

V['ncapital-performance-review'] = [
    {'t': 'phases', 'title': 'The programme proposed', 'items': [
        {'l': 'Diagnostic', 'd': '14 days, paid', 'x': 'Readiness and performance diagnostic with defined access, a named sponsor and a fixed decision date.'},
        {'l': 'Stabilise', 'd': '30 days', 'x': 'Cash control, reconciliations and decision rights.'},
        {'l': 'Transform', 'd': '90 days', 'x': 'Operating model, academic delivery and reporting.'},
        {'l': 'Institutionalise', 'd': '12 months', 'x': 'Embed, measure and hand over.'}], 'find': 'The decision requested'},
    {'t': 'table', 'title': 'What is visible, and what remains to be established', 'head': ['Visible', 'To be established'],
     'rows': [['Fee-generating operations and a reported accounting surplus', 'Reconciled cash, receivables, related-party balances and cash forecasts'],
              ['Academic calendars, timetables and LMS attendance', 'Consistent adoption, verified attendance, faculty coverage and outcomes'],
              ['Draft policy suites and department roles', 'Formal approval, enforcement, decision rights and exceptions'],
              ['Exam pre-registration and eligibility controls', 'Consistent application, independent checks and auditability']],
     'find': 'Scale is evident'},
    {'t': 'points', 'title': 'Conditions in the paper', 'items': [
        'The review is a preliminary advisory paper, not an audit, forensic report or legal opinion.',
        'Management-reported figures need independent reconciliation before use as certified measures.',
        'The adviser is also the landlord, so its own paper requires disclosure, Board approval and recusal.'], 'find': 'Financial capacity must translate'},
]

AUD = {'cats': ['FY 2022-23', 'FY 2023-24', 'FY 2024-25', 'FY 2025-26'], 'v': [38.0, 38.1, 45.3, 57.0]}
V['fs-2026'] = [
    {'t': 'kpis', 'items': [
        {'v': 'Rs 57.0M', 'l': 'Audited revenue, FY 2025-26'}, {'v': 'Rs 98K', 'l': 'Net profit'},
        {'v': 'Rs 263.8M', 'l': 'Management accounts revenue, same year', 'c': 'red'}], 'ref': {'p': 5}},
    {'t': 'bars', 'title': 'Revenue reported in audited statements, Rs M', 'items': [
        {'l': c, 'v': v} for c, v in zip(AUD['cats'], AUD['v'])] + [{'l': 'FY 2025-26, management accounts', 'v': 263.8, 'c': 'red'}],
     'note': 'The two sets of figures for FY 2025-26 differ by about Rs 206.8M and need to be reconciled.', 'ref': {'p': 5}},
    {'t': 'points', 'title': 'Structure of the statements', 'items': [
        'Audited by Ijaz Ahmad & Co., Chartered Accountants; report dated 7 August 2026.',
        'Statement of financial position, income statement and statement of cash flows.'], 'ref': {'p': 2}},
]
V['fs-2025'] = [
    {'t': 'kpis', 'items': [{'v': 'Rs 45.3M', 'l': 'Audited revenue, FY 2024-25'}, {'v': 'Rs 38.1M', 'l': 'Prior year'}], 'ref': {'p': 5}},
    {'t': 'bars', 'title': 'Revenue reported in audited statements, Rs M', 'items': [
        {'l': c, 'v': v} for c, v in zip(AUD['cats'][:3], AUD['v'][:3])], 'ref': {'p': 5}},
    {'t': 'points', 'title': 'Structure of the statements', 'items': [
        'Audited by Ijaz Ahmad & Co., Chartered Accountants.',
        'Statement of financial position, income statement and notes.'], 'ref': {'p': 2}},
]

V['refund-cases'] = [
    {'t': 'kpis', 'items': [{'v': '29', 'l': 'Refund cases on the register'}, {'v': '10', 'l': 'Still pending', 'c': 'red'},
                            {'v': 'Rs 0.63M', 'l': 'Refundable on pending cases'}], 'ref': {'s': 'Refund Cases'}},
    {'t': 'stack', 'title': 'Cases by programme', 'unit': 'cases', 'items': [
        {'l': 'Pharmacy and Pharm-D', 'v': 15}, {'l': 'BSN, GBSN and Post-RN', 'v': 11}, {'l': 'DPT', 'v': 1}, {'l': 'AHS', 'v': 1}, {'l': 'Not stated', 'v': 1}],
     'ref': {'s': 'Refund Cases'}},
    {'t': 'bars', 'title': 'Refundable amounts, Rs M', 'items': [
        {'l': 'Closed cases (19)', 'v': 0.82}, {'l': 'Pending cases (10)', 'v': 0.63, 'c': 'red'}],
     'note': 'Students on the register paid about Rs 2.75M in total; Rs 1.44M is refundable.', 'ref': {'s': 'Refund Cases'}},
]

V['pending-salaries'] = [
    {'t': 'kpis', 'items': [{'v': 'Rs 1.49M', 'l': 'Salary arrears on the schedule'}, {'v': '30', 'l': 'Faculty members with arrears'}],
     'ref': {'s': 'Pending Salaries'}},
    {'t': 'bars', 'title': 'Arrears by month of salary, Rs M', 'items': [
        {'l': 'Apr 2025', 'v': 0.146}, {'l': 'May 2025', 'v': 0.041}, {'l': 'Jul 2025', 'v': 0.149}, {'l': 'Aug 2025', 'v': 0.223},
        {'l': 'Sep 2025', 'v': 0.735, 'c': 'red'}, {'l': 'Oct 2025', 'v': 0.007}, {'l': 'Nov 2025', 'v': 0.187}, {'l': 'Dec 2025', 'v': 0.173}],
     'ref': {'s': 'Pending Salaries'}},
]

if __name__ == '__main__':
    out = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'visuals.json'
    out.write_text(json.dumps(V, ensure_ascii=False, indent=1))
    print('wrote', out, len(V))
