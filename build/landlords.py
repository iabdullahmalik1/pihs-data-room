"""The meeting on the hospital buildings and the medical college, 23 December 2026 (space s3).
Neutral content only: what each party sent, what the ledgers show and what has to be agreed."""
DATE = '2026-12-23'
AW = lambda key, t, frm: {'k': key, 't': t, 'from': frm, 'st': '', 'doc': ''}
LED = ['ll-rental-ledger', 'll-civil-ledger', 'll-summary']
AGENDA = [
    {'t': 'Opening: who speaks for each party and what today should settle', 'by': 'All, 5 minutes', 's': None, 'docs': []},
    {'t': 'The three statements: summary, rent and civil work', 'by': 'Iqbal Sb, 10 minutes', 's': 'll-ledgers', 'docs': LED},
    {'t': 'Joint check of the amount due', 'by': 'Accountants of both sides, 20 minutes', 's': 'll-check', 'docs': ['ll-worksheet']},
    {'t': 'Bank loan: balance, markup and how it is met', 'by': 'Iqbal Sb and Wajid Sb, 15 minutes', 's': 'll-proposal', 'docs': ['ll-proposal-22dec']},
    {'t': 'Payment schedule for the balance', 'by': 'All, 20 minutes', 's': 'll-proposal', 'docs': []},
    {'t': 'Rent from January 2027 and payment in advance', 'by': 'Iqbal Sb and Wajid Sb, 15 minutes', 's': 'll-rent', 'docs': []},
    {'t': 'Hospital, PMDC and the lease', 'by': 'Wajid Sb, 10 minutes', 's': 'll-pmdc', 'docs': ['lease-pmdc-2026']},
    {'t': 'Future partnership: scope, consent, accounts and valuation', 'by': 'All, 20 minutes', 's': 'll-partner', 'docs': []},
    {'t': 'Ways forward and a gate date', 'by': 'N Capital, 10 minutes', 's': 'll-ways', 'docs': []},
    {'t': 'Close: read back what was agreed, with names and dates', 'by': 'N Capital, 5 minutes', 's': None, 'docs': []},
]
FLOW = [
    {'t': 'Agree the facts', 'i': 'search', 'x': 'The statements and how they are checked.', 'items': [1, 3]},
    {'t': 'Settle the payments', 'i': 'wallet', 'x': 'The bank loan, the schedule and the rent.', 'items': [4, 6]},
    {'t': 'Look ahead', 'i': 'route', 'x': 'PMDC, the partnership and the route to work on.', 'items': [7, 9]},
]
S = lambda id, n, nav, i, title, lede, docs, blocks: {'id': id, 'n': n, 'sit': 's3', 'nav': nav, 'i': i, 'title': title, 'lede': lede, 'docs': docs, 'blocks': blocks}
SECTIONS = [
    S('ll-agenda', 0, 'Agenda', 'clipboard-list', 'Agenda', 'Ten items, two hours and ten minutes. It brings together the points sent by Iqbal Sb on 22 December and the points the other parties need to settle.', ['ll-agenda-23dec'], [
        {'t': 'flow', 'items': FLOW}, {'t': 'agenda', 'sit': 's3'},
        {'t': 'ctiles', 'h': 'Who is at the table', 'items': [['building-2', 'Iqbal Sb', 'Owner of hospital Buildings 1 and 2'], ['hospital', 'Wajid Sb', 'PIHS, Prime General Hospital and the medical college'], ['landmark', 'N Capital', 'Landlord of PIHS and the medical college. Its own rent is taken separately']]},
        {'t': 'await', 'h': 'Papers to bring', 'items': [AW('ll-w-agreement', 'Agreement for Buildings 1 and 2', 'Iqbal Sb'), AW('ll-w-bills', 'Signed bills, with details of the "Micsl work" entries', 'Iqbal Sb'), AW('ll-w-loan', 'Bank loan statement', 'Iqbal Sb'), AW('ll-w-title', 'Title and area papers for the two buildings', 'Iqbal Sb'),
            AW('ll-w-pay', 'Payment records for both ledgers', 'Wajid Sb'), AW('ll-w-acc', 'Accounts of the hospital and the medical college', 'Wajid Sb'), AW('ll-w-pmdc', 'PMDC letters and the inspection result', 'Wajid Sb'), AW('ll-w-reg', 'Share registers of the hospital and the medical college', 'Wajid Sb')]}]),
    S('ll-ledgers', 2, 'The statements', 'receipt', 'The three statements', 'Sent by Iqbal Sb and dated 21 December 2026. All three add up correctly. None is signed.', LED, [
        {'t': 'tiles', 'items': [['sigma', 'Rs 161.38M', 'Total stated', '', ''], ['hospital', 'Rs 83.68M', 'Civil work', 'Building 1', ''], ['receipt', 'Rs 75.82M', 'Rent', 'billed, less received', ''], ['zap', 'Rs 1.88M', 'Other payments', 'WAPDA, demand notice, motor repair', '']]},
        {'t': 'table', 'h': 'Rent by period', 'sub': 'Rs M', 'cols': ['Period', 'Billed', 'Received', 'Difference'], 'rows': [['January to December 2022', '12.00', '7.50', '4.50'], ['January to July 2023', '12.60', '1.30', '11.30'], ['August to November 2023', '7.20', '0.50', '6.70'], ['December 2023 to July 2024', '17.20', '0.80', '16.40'], ['August to December 2024', '11.00', '6.00', '5.00'], ['2025', '29.04', '15.05', '13.99'], ['2026', '31.94', '14.01', '17.93']], 'foot': ['Total', '120.98', '45.16', '75.82'], 'doc': 'll-rental-ledger'},
        {'t': 'table', 'h': 'Civil work, Building 1', 'sub': 'Rs M', 'cols': ['Entries', 'Amount', 'Share'], 'rows': [['Running bills 1, 2, 3, 4 and 4A', '49.69', '59%'], ['"Micsl work", eleven entries', '33.69', '40%'], ['Water proofing, plumbing and guard', '0.30', '1%']], 'foot': ['Total', '83.68', '100%'], 'note': 'The ledger shows no payments against civil work.', 'doc': 'll-civil-ledger'}]),
    S('ll-check', 3, 'Joint check', 'list-checks', 'Joint check of the amount due', 'One person from each side goes through the papers behind the entries and signs one statement by 8 January 2027.', ['ll-worksheet'], [
        {'t': 'ctiles', 'h': 'How it runs', 'items': [['users', '23 December', 'One person named from each side'], ['file-text', '29 December', 'Papers exchanged'], ['list-checks', 'Each entry', 'Marked agreed, agreed in part, or open'], ['pen-line', '8 January', 'One statement signed by both sides']]},
        {'t': 'ctiles', 'h': 'Points to confirm', 'items': [['file-text', 'The agreement', 'Which agreement sets the rent, and is there one for each building?'], ['maximize', 'Area', 'Each building measured the same way.'], ['calendar', 'Start dates', 'Building 1 rent starts in January 2022. The first civil bill is dated 16 April 2022.'], ['wallet', 'Early receipts', 'Rs 7.5M received from February to July 2022: rent, advance or deposit?'],
            ['banknote', 'Monthly amounts', 'Were Rs 12 lakh and Rs 18.5 lakh agreed rents or part payments?'], ['receipt', 'Bills', 'Signed bills and measurements for the five running bills.'], ['circle-help', '"Micsl work"', 'Details for eleven entries. Seven carry no date.'], ['building-2', 'Building or hospital', 'Which works belong to the building, and which did the hospital order?'], ['calculator', 'Tax', 'Tax to be withheld on rent, and who has deposited it.'], ['landmark', 'The company', 'The ledgers are headed Prime General Hospital and the summary is headed PIHS.']]}]),
    S('ll-proposal', 4, 'Dues and bank loan', 'banknote', 'The bank loan and the payment schedule', 'Items 4 and 5. What Iqbal Sb has proposed and what is needed to agree it.', ['ll-proposal-22dec'], [
        {'t': 'tiles', 'items': [['landmark', 'Rs 40M', 'Bank loan', 'to be released at once', ''], ['calendar', '6 months', 'For the balance', 'at most', ''], ['receipt', 'Rs 161.38M', 'Total', 'as stated', '']]},
        {'t': 'table', 'h': 'To agree', 'cols': ['Point', 'As proposed', 'What is needed to agree it'], 'rows': [['Pending dues', 'Rs 161.38 million, with a clear monthly schedule', 'The joint check'], ['Bank loan', 'Rs 40 million released at once to stop further markup', 'The loan statement, the monthly markup, and whether payment can go straight to the bank'], ['Balance', 'Cleared within six months', 'What the hospital can pay each month, from its accounts'], ['Security', 'Not stated', 'Cheques or guarantees, and what follows a missed payment']]}]),
    S('ll-rent', 6, 'Rent from January', 'building-2', 'Rent from January 2027', 'Iqbal Sb proposes Rs 50 a sq ft for both buildings, paid monthly in advance.', [], [
        {'t': 'table', 'h': 'Monthly rent billed', 'sub': 'Rs lakh', 'cols': ['Building', '2022', '2023', '2024', '2025', '2026'], 'rows': [['Building 1', '5.00', '8.00', '12.00', '13.20', '14.52'], ['Building 2, from July 2022', '10.00', '10.00', '10.00', '11.00', '12.10']], 'foot': ['Both', '15.00', '18.00', '22.00', '24.20', '26.62'], 'note': 'The usual amount received was Rs 12 lakh a month from August 2024 and Rs 18.5 lakh from December 2025.', 'doc': 'll-rental-ledger'},
        {'t': 'ctiles', 'h': 'To agree', 'items': [['scale', 'The rate', 'Rs 50 as proposed, or the step in the present agreement'], ['maximize', 'The area', 'The measured area the rate applies to'], ['calendar-check', 'In advance', 'The day of the month from January'], ['calculator', 'Tax', 'Deducted and deposited by the tenant']]}]),
    S('ll-pmdc', 7, 'Hospital and PMDC', 'stethoscope', 'Hospital, PMDC and the lease', 'What the regulator looks at, and the dates that matter.', ['lease-pmdc-2026'], [
        {'t': 'ctiles', 'h': "From PMDC's 2024 hospital checklist for 100 seats", 'items': [['file-text', '33 years', 'Lease, when the recognised company does not own the hospital building'], ['hospital', '500 beds', 'Teaching beds for 100 students, half of them under the college'], ['history', '3 years', 'The hospital in operation']]},
        {'t': 'ctiles', 'h': 'Dates', 'items': [['clipboard-check', '26 or 27 December', 'Mock inspection, as stated by Wajid Sb'], ['calendar-days', '31 January 2027', 'Private MBBS admissions close for this session']]},
        {'t': 'await', 'h': 'Awaited', 'items': [AW('ll-p-beds', 'Bed count, occupancy and daily patients', 'Wajid Sb'), AW('ll-p-lease', 'Lease for the hospital buildings', 'Iqbal Sb and Wajid Sb')]}]),
    S('ll-partner', 8, 'Partnership', 'handshake', 'Future partnership', 'Iqbal Sb proposes a share for the three parties in PIHS, the hospital and the medical college, by a formula they agree.', ['ll-proposal-22dec'], [
        {'t': 'table', 'h': 'What has to be settled first', 'cols': ['Question', 'Position today'], 'rows': [['Which institutions?', 'Iqbal Sb: PIHS, PGH and PMC. Wajid Sb on 21 December: the hospital and the medical college'], ['Who must consent?', 'The existing shareholders of each institution'], ['At what value?', 'Audited accounts and an outside valuation are needed'], ['When?', "Before or after PMDC's decision"], ['What does each party bring?', 'Property, dues, rent or money, listed and valued the same way']]}]),
    S('ll-ways', 9, 'Ways forward', 'route', 'Ways forward and a gate date', 'Four routes to talk through. No route is agreed.', [], [
        {'t': 'opts', 'h': 'Routes', 'items': [
            {'i': 'banknote', 't': 'Settle and lease', 'x': 'The amount due is paid on a schedule and the hospital stays as tenant.', 'good': ['Clear for the owner', 'No change in shareholders'], 'bad': ['Needs cash from the first month']},
            {'i': 'handshake', 't': 'Partnership', 'x': 'The amount due, or part of the rent, becomes shares.', 'good': ['Less cash at the start', 'All sides share the result'], 'bad': ['Needs accounts, a valuation and consent', 'Does not repay the bank loan']},
            {'i': 'route', 't': 'In steps', 'x': 'Payments and the lease first, shares after PMDC approval.', 'good': ['The bank loan can come first', 'Shares are priced once approval is known'], 'bad': ['Takes longer', 'Needs security for the payments']},
            {'i': 'arrow-right-left', 't': 'Planned handback', 'x': 'The buildings return to the owner if approval does not come by an agreed date.', 'good': ['An end date for everyone'], 'bad': ['The hospital has to close or move']}]},
        {'t': 'note', 'x': 'A gate date is a day fixed in advance on which the parties decide between going ahead and handing back.'}]),
]
SITTING = {'id': 's3', 'n': 'Hospital buildings', 'title': 'Meeting on the hospital and medical college', 'limit': 'Ten items, two hours and ten minutes', 'date': DATE, 'home': 'll-agenda', 'agenda': AGENDA, 'flow': FLOW, 'x': 'The statements from Iqbal Sb, the bank loan, the rent from January, PMDC and the way forward.'}
CAT = {'k': 'landlords', 'n': 'Hospital buildings', 'i': 'hospital', 'd': 'Iqbal Sb: his proposal, the ledgers, the agenda of 23 December and the joint check.'}
EVENTS = [
    {'d': '2026-12-21', 't': 'Meeting with Iqbal Sb', 's': 'The hospital buildings and the medical college.', 'k': 'landlords', 'doc': 'll-summary'},
    {'d': '2026-12-22', 't': "Iqbal Sb's proposal received", 's': 'Dues, the bank loan, rent and partnership.', 'k': 'landlords', 'doc': 'll-proposal-22dec'},
    {'d': DATE, 't': 'Meeting on the hospital and medical college', 's': 'Ten items, with a joint check and a gate date.', 'k': 'landlords', 'now': True},
]
doc = lambda id, party, by, title, kind, date, summary, name: {'id': id, 'party': party, 'by': by, 'cat': 'landlords', 'title': title, 'kind': kind, 'date': date, 'period': '', 'access': 'board', 'summary': summary, 'topics': ['rent'], 'files': [{'name': name, 'label': 'PDF'}], 'sections': []}
DOCS = [
    doc('ll-agenda-23dec', 'dao', 'DAO PropTech Consultants', 'Agenda, 23 December 2026', 'Agenda', DATE, 'Ten items with times, where each point from Iqbal Sb is taken, and the papers each side brings.', 'Meeting Agenda 23 Dec 2026.pdf'),
    doc('ll-worksheet', 'dao', 'DAO PropTech Consultants', 'Worksheet for the joint check', 'Worksheet', DATE, 'What the ledgers show by period and by building, with thirteen points to confirm and space for the agreed answers.', 'Joint Check Worksheet 23 Dec 2026.pdf'),
    doc('ll-proposal-22dec', 'll', 'Iqbal Sb', 'Proposal of Ch. Muhammad Iqbal Sb', 'Proposal', '2026-12-22', 'Pending dues, the bank loan, the balance in six months, rent of Rs 50 a sq ft in advance, and a partnership in PIHS, PGH and PMC.', 'Iqbal Sb Proposal 22 Dec 2026.pdf'),
    doc('ll-rental-ledger', 'll', 'Iqbal Sb', 'Rental ledger, Buildings 1 and 2', 'Ledger', '2026-12-21', 'Rent billed and received from February 2022 to December 2026. Closing balance Rs 77.70M. Unsigned.', 'Iqbal Sb Rental Ledger Buildings 1 and 2, 21 Dec 2026.pdf'),
    doc('ll-civil-ledger', 'll', 'Iqbal Sb', 'Civil work ledger, Building 1', 'Ledger', '2026-12-21', 'Nineteen entries from April 2022 to December 2026. Balance Rs 83.68M. Unsigned.', 'Iqbal Sb Civil Work Ledger Building 1, 21 Dec 2026.pdf'),
    doc('ll-summary', 'll', 'Iqbal Sb', 'Summary of the outstanding amount', 'Statement', '2026-12-21', 'Civil work and rent together: Rs 161.38M. Unsigned.', 'Iqbal Sb Summary of Outstanding Amount, 21 Dec 2026.pdf'),
]
SHORT = {'ll-agenda-23dec': 'Agenda (PDF)', 'll-worksheet': 'Worksheet', 'll-proposal-22dec': "Iqbal Sb's proposal", 'll-rental-ledger': 'Rental ledger', 'll-civil-ledger': 'Civil work ledger', 'll-summary': 'Summary'}
