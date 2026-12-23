"""The meeting on the hospital and the medical college, 23 December 2026 (space s3).
The starting agenda, the topics in detail, and the points sent by Iqbal Sb. Neutral content only."""
DATE = '2026-12-23'
AW = lambda key, t, frm: {'k': key, 't': t, 'from': frm, 'st': '', 'doc': ''}
LED = ['ll-summary', 'll-rental-ledger', 'll-civil-ledger', 'll-bills']
IQP = 'll-proposal-22dec'
TRACKS = [
    {'k': 'ours', 'n': 'Topics for discussion', 'i': 'clipboard-list', 'home': 'll-agenda', 'x': 'PMDC, the buildings, working together and the campus'},
    {'k': 'iq', 'n': "Iqbal Sb's points", 'i': 'user-round', 'home': 'll-iq', 'x': 'The points he sent on 22 December, in his order'},
]

def S(id, trk, n, nav, i, title, lede, docs, blocks, st='open', by=''):
    for b in blocks:
        if b['t'] in ('pts', 'ask'): b['sec'] = id
    return {'id': id, 'n': n, 'sit': 's3', 'trk': trk, 'nav': nav, 'i': i, 'title': title, 'lede': lede, 'docs': docs, 'blocks': blocks, '_st': st, '_by': by}

GO = ['Yes', 'Not yet', 'Another way']
SECTIONS = [
    # ------------------------------------------------------------ starting agenda
    S('st-agenda', 'start', 0, 'Agenda', 'flag', 'Agenda and documents', 'Wednesday 23 December 2026, 6 PM, Nayyer Complex.', ['st-paper', 'st-mind', 'st-map-pdf', 'st-gates-pdf', 'st-run-pdf', 'st-days-pdf', IQP] + LED + ['ll-pmdc-sheet', 'll-ways', 'll-twoagr', 'll-worksheet', 'll-agenda-23dec'], []),
    # ------------------------------------------------------------ our agenda
    S('ll-agenda', 'ours', 0, 'Agenda', 'clipboard-list', 'One campus, one plan', 'A working hospital and medical college on a settled campus, with terms that are fair to everyone in the room.', ['ll-agenda-23dec'], [
        {'t': 'agx', 'k': 'ours'}]),
    S('ll-status', 'ours', 1, 'Where we stand', 'flag', 'Where we stand', 'What has been achieved, what is moving and what is still open, so that all of us start from the same place.', [], [
        {'t': 'prog', 'cols': [
            ['done', 'Achieved', 'Work that is complete and can be built on', [
                ['hospital', 'The hospital is open', 'Emergency, operating theatre and intensive care are in place beside the institute.', ''],
                ['file-text', 'The medical college has its lease', 'It was signed in February 2026 for 33 years at Nayyer Complex.', 'll-lease'],
                ['users', 'All sides have met', 'On 21 December everyone agreed to write the options down and look at them together.', ''],
                ['receipt', "Iqbal Sb's papers are in", 'His proposal and statements are in writing, and the statements add up correctly.', 'll-iq-papers']]],
            ['go', 'In progress', 'Work that has started and has a next date', [
                ['stethoscope', 'PMDC preparation', 'A practice inspection is expected on 26 or 27 December, as Wajid Sb has told us.', 'll-pmdc'],
                ['list-checks', 'Checking the papers', 'A worksheet is ready, so that both accountants can go through the same entries.', 'll-check'],
                ['pen-line', 'The two agreements', 'The points each paper has to cover are written down for the lawyers.', 'll-iq-stamp']]],
            ['open', 'Open', 'Questions that need an answer from this table', [
                ['award', 'The PMDC result', 'Medical students can be admitted only after the college is approved.', 'll-pmdc'],
                ['scale', 'One agreed balance', 'Rent, building work and payments need one statement that both sides accept.', 'll-check'],
                ['key-round', 'The hospital lease', 'The hospital buildings need a clear, long lease, as the college already has.', 'll-lease'],
                ['handshake', 'How we work together', 'As partners now, as partners later, or as owner and tenant.', 'll-together']]]]},
        {'t': 'pts', 'h': 'What matters to each side', 'n': 1, 'x': 'A good outcome tonight gives each person something firm to take home.', 'items': [
            ['user-round', 'Iqbal Sb', 'Relief on his bank loan, clear dates for what is due, and a fair place in what his buildings help to create.'],
            ['heart-pulse', 'Wajid Sb', 'Room to finish the PMDC work, terms the hospital can carry, and a settled home for the college.'],
            ['building-2', 'Jawad Sb', 'One plan for the whole campus, commitments in writing, and good management as the group grows.']]}], st='info', by='Abdullah'),
    S('ll-pmdc', 'ours', 2, 'PMDC and hospital', 'stethoscope', 'PMDC and the hospital', 'The approval that opens the medical college, and the hospital that the approval depends on.', ['ll-pmdc-sheet'], [
        {'t': 'now', 'st': 'go', 'x': 'The practice inspection comes first. The official inspection and the Council decision follow it.'},
        {'t': 'pts', 'h': 'To discuss', 'items': [
            ['folder', 'One shared folder', 'Every letter, form and reply to PMDC is kept in one place, so that no side is surprised by news.'],
            ['clipboard-check', 'One list of gaps', 'After the practice inspection, each missing item is written down with the person who will complete it.'],
            ['hospital', 'The hospital is looked at too', 'PMDC looks at beds, patients, staff and records together with the college, so both are prepared as one.', '?doc=ll-pmdc-sheet', 'See what PMDC looks at'],
            ['badge-check', 'Approval on merit', 'All work goes through the official process, so that the approval stands for as long as the college does.'],
            ['calendar-days', 'If the answer takes longer', 'The first class moves to the next admission season. The work done until then keeps its value.', 'll-campus', 'See the uses for each building']]},
        {'t': 'dec', 'k': 'pmdc', 'q': 'Shall we keep one PMDC folder and one list of gaps, with one person responsible?', 'y': 'The list reaches everyone two days after the practice inspection.', 'l': 'The principal keeps the folder until a person is named.', 'n': 'Each owner receives a copy of every PMDC letter and reply.'},
        {'t': 'await', 'h': 'Papers that will help', 'items': [AW('ll-w-pmdc', 'PMDC file number and first inspection report', 'Wajid Sb'), AW('ll-p-beds', 'Beds, daily patients and staff list of the hospital', 'Wajid Sb')]}], st='go', by='Wajid Sb'),
    S('ll-check', 'ours', 3, 'One agreed account', 'list-checks', 'One agreed account', 'A joint check of rent, building work and payments, so that both sides work from the same page.', ['ll-worksheet'], [
        {'t': 'now', 'st': 'go', 'x': 'The statements add up. Proper data collection comes next, so that every entry has its supporting paper beside it.'},
        {'t': 'pts', 'h': 'What the check looks at', 'x': 'Each entry is marked agreed, agreed in part, or open with a reason.', 'items': [
            ['file-text', 'The first agreement', 'It shows which buildings and which works were agreed at the start, so that each entry sits in the right place.'],
            ['receipt', 'Bills and measurements', 'Signed bills show the work done, and separate the work of the building from work ordered for the hospital.', 'll-iq-papers?doc=ll-bills', 'Open the bills'],
            ['wallet', 'Payments already made', 'Receipts from every person and every account are added, so that nothing paid is left out.', 'll-iq-papers?doc=ll-rental-ledger', 'Open the rental ledger'],
            ['landmark', 'Bank charges', 'Any bank mark-up in the account is shown on a line of its own, with the letter from the bank.']]},
        {'t': 'dec', 'k': 'check', 'q': 'Shall each side name one person to check the papers together?', 'y': 'Papers are exchanged by 29 December. The first statement is signed on 8 January.', 'l': 'Papers are exchanged by 29 December, and the names are given with them.', 'n': 'One outside accountant, accepted by both sides, carries out the check.'},
        {'t': 'await', 'h': 'Papers that will help', 'items': [AW('ll-w-agreement', 'First agreement for Buildings 1 and 2', 'Iqbal Sb'), AW('ll-w-pay', 'Payment records of the hospital and the institute', 'Wajid Sb')]}], st='go', by='Both accountants'),
    S('ll-lease', 'ours', 4, 'A long lease', 'key-round', 'A long lease for the hospital buildings', 'For how long the hospital can use the buildings, and what this gives to the owner, the hospital and PMDC.', ['ll-twoagr'], [
        {'t': 'now', 'st': 'open', 'x': 'The college has a long lease at Nayyer Complex. The hospital buildings need the same clarity.'},
        {'t': 'pts', 'h': 'To discuss', 'items': [
            ['calendar-range', 'Why 33 years', "PMDC's checklist asks for a lease of this length when the hospital building is not owned by the college side.", 'll-pmdc?doc=ll-pmdc-sheet', 'See the checklist'],
            ['shield-check', 'Ownership stays with the owner', 'The buildings remain in his name. A lease gives the right to use them, on written terms.'],
            ['landmark', "The owner's bank", 'If a building is pledged to a bank, its written consent comes before a long lease.'],
            ['users', 'The other hospital partners', 'They see the terms and agree in writing, so that the lease is safe for everyone.'],
            ['gavel', 'Cost and registration', 'The lawyer confirms the stamp duty, the registration and who pays, before anything is signed.']]},
        {'t': 'dec', 'k': 'lease', 'q': 'Do we agree in principle on a long lease for the hospital buildings?', 'y': 'The lawyer prepares a draft. The bank and the partners are asked for their consent.', 'l': 'The lawyer first explains the cost and the steps to everyone.', 'n': 'A shorter lease is written, with a planned date for returning the buildings in good order.'},
        {'t': 'await', 'h': 'Papers that will help', 'items': [AW('ll-w-title', 'Ownership papers and drawings of Buildings 1 and 2', 'Iqbal Sb'), AW('ll-w-draw2', 'Drawings of Nayyer Complex', 'Jawad Sb')]}], by='Iqbal Sb and Wajid Sb'),
    S('ll-together', 'ours', 5, 'Working together', 'handshake', 'Ways to work together', 'Three roads are possible. Each one can be reviewed when the PMDC result is known, before anything is final.', ['ll-ways'], [
        {'t': 'opts', 'need': 1, 'h': 'Three roads', 'items': [
            {'i': 'users', 't': 'Partners now', 'x': 'The building owner joins as a shareholder.', 'good': ['Everyone shares the result', 'One group plans and raises funds'], 'bad': ['Accounts are opened to all, and an outside valuer sets the shares']},
            {'i': 'calendar-check', 't': 'Partners later', 'x': 'A lease and payments start now, with a written right to join after PMDC.', 'good': ['Work starts at once', 'Shares are priced when the result is known'], 'bad': ['The date and the method are written down now']},
            {'i': 'key-round', 't': 'Owner and tenant', 'x': 'No shares. The lease, the rent and a voice in the campus carry the relationship.', 'good': ['Simple to write and quick to start', 'Each side keeps what it owns'], 'bad': ['Growth is shared only if the rent is linked to it']}]},
        {'t': 'pts', 'h': 'If shares are not the preference', 'x': 'There are several fair arrangements, and they can be combined.', 'items': [
            ['banknote', 'Payments and lease', 'The owner receives agreed dues on fixed dates and rent on time. The partners keep all shares.'],
            ['trending-up', 'Rent that grows with income', 'A firm base rent, and a small part of the income as the college grows.'],
            ['notebook-pen', 'Dues recorded as an advance', 'The agreed balance is treated as money lent, with its own dates and security.'],
            ['message-square', 'A seat without shares', 'The owner sits on a campus committee and sees the accounts every quarter.'],
            ['calendar-clock', 'A planned return', 'The buildings come back in good order on a date that gives everyone time to move.', '?doc=ll-ways', 'Compare all the ways']]},
        {'t': 'dec', 'k': 'road', 'o': ['Partners now', 'Partners later', 'Owner and tenant'], 'q': 'Which road shall we prepare first?', 'y': 'Accounts are opened, a valuer is chosen and present shareholders are asked in writing.', 'l': 'The right to join is written into the lease papers, with a date and a method.', 'n': 'The lease, the security for payments and a seat on the campus committee are prepared.'}], by='Jawad Sb'),
    S('ll-campus', 'ours', 6, 'The whole campus', 'building-2', 'The whole campus', 'A good use for every building, so that no owner has to wait for a single result.', [], [
        {'t': 'table', 'h': 'Each building, in each case', 'cols': ['Building', 'PMDC approves', 'PMDC needs more time', 'PMDC does not approve'], 'rows': [['Hospital, Building 1', 'Teaching hospital', 'Hospital grows step by step and trains nurses', 'Community hospital'], ['Hospital, Building 2', 'More beds, clinics and laboratories', 'Clinics, laboratory and rehabilitation', 'A health partner, or returned to the owner'], ['Nayyer Complex, college half', 'Medical college', 'Shared laboratories, exams and short courses', 'Skills, languages, IT and corporate training'], ['Nayyer Complex, institute half', 'The institute, with shared teachers', 'The institute, with morning and evening classes', 'The institute, in a smaller and fuller space'], ['Hostel', 'Students of the campus', 'Students of the campus', 'Also students of nearby colleges']]},
        {'t': 'pts', 'h': 'What can start before the PMDC result', 'items': [
            ['graduation-cap', 'Entry-test and language classes', 'For nursing applicants, and for graduates who plan to work abroad.'],
            ['heart-pulse', 'Short health courses', 'Taught in the college rooms, with practice in the hospital.'],
            ['briefcase', 'Skills training', 'Started once the government registration is complete.'],
            ['landmark', 'The university path', 'SZABMU for nursing and therapy, a partner university once HEC agrees, and our own degrees prepared alongside.']]},
        {'t': 'dec', 'k': 'campus', 'q': 'Shall we start two uses that do not depend on PMDC?', 'y': 'One person is named for each, and both start in February.', 'l': 'Rooms and costs are written down by 31 January, and then we choose.', 'n': 'The rooms stay as they are until the review day.'}], by='Jawad Sb'),
    S('ll-record', 'ours', 7, 'Decisions and dates', 'pen-line', 'Decisions and dates', 'What was decided on both agendas, who will do it, and when we meet again.', ['ll-agenda-23dec'], [
        {'t': 'dec', 'k': 'review', 'q': 'Shall we all review the plan together on 31 March 2027?', 'y': 'One meeting, with the PMDC result on the table.', 'l': 'The review moves once, to 30 June 2027.', 'n': 'A short review is held every month instead.'},
        {'t': 'drec', 'h': 'Record of the meeting', 'x': 'The answers chosen on each page appear here. Add the person and the date, read it aloud, then sign the printed page. Answers stay on this device until they are copied. It is a note of the discussion and does not bind anyone.'},
        {'t': 'steps', 'h': 'The next dates', 'items': [['26 or 27 December', 'Practice inspection', 'For PMDC, as Wajid Sb has told us'], ['29 December', 'Papers exchanged', 'By both sides, for the joint check'], ['5 January', 'Hospital partners', 'A meeting on the lease and their consent'], ['8 January', 'First statement', 'Signed after the joint check'], ['31 March', 'Review day', 'With the PMDC result']]}], by='Abdullah'),
    # ------------------------------------------------------------ Iqbal Sb's agenda
    S('ll-iq', 'iq', 0, 'Agenda', 'clipboard-list', "Iqbal Sb's agenda", 'The points sent by Ch. Muhammad Iqbal Sb, with what will help us answer each one.', [IQP], [
        {'t': 'agx', 'k': 'iq'}]),
    S('ll-iq-dues', 'iq', 1, 'Pending dues', 'calendar-days', 'Pending dues and a payment schedule', 'How and when the outstanding balance is paid.', [IQP, 'll-summary'], [
        {'t': 'ask', 'p': 'Proposal 1, points 1 and 3', 'items': ['A clear monthly schedule for the dues of the last five years, which he states at about Rs 161.38 million.', 'The full balance to be cleared within six months.']},
        {'t': 'pts', 'h': 'What will help us answer', 'items': [
            ['scale', 'A balance both sides accept', 'The schedule is built on the signed statement from the joint check.', 'll-check', 'Go to the joint check'],
            ['chart-column', 'What the hospital can pay', 'Its monthly accounts show an amount that can be kept up every month.'],
            ['shield-check', 'Security for both', 'The paper says what secures each payment, and what happens if one is late.'],
            ['file-text', 'A final receipt', 'When the last payment clears, a written receipt closes the account.']]},
        {'t': 'dec', 'k': 'dues', 'q': 'Shall we write a payment schedule as soon as the balance is agreed?', 'y': "The schedule is drafted from the signed statement and the hospital's accounts.", 'l': 'The present monthly payments continue while the check is completed.', 'n': 'Both views are written down, and a person accepted by both sides helps to settle them.'},
        {'t': 'await', 'h': 'Papers that will help', 'items': [AW('ll-w-hacc', 'Monthly accounts of the hospital', 'Wajid Sb')]}], by='Iqbal Sb'),
    S('ll-iq-loan', 'iq', 2, 'The bank loan', 'landmark', 'The bank loan', 'How the loan can be reduced early, so that the bank mark-up comes down.', [IQP], [
        {'t': 'ask', 'p': 'Proposal 1, point 2', 'items': ['Rs 40 million towards the bank loan to be released at once, to avoid further monthly mark-up.']},
        {'t': 'pts', 'h': 'What will help us answer', 'items': [
            ['file-text', 'A letter from the bank', 'It gives the balance, the monthly mark-up and the account to be paid.'],
            ['arrow-right-left', 'Payment straight to the bank', 'The relief is immediate, and the payment is recorded for both sides.'],
            ['calculator', 'Counted in the account', 'Each amount paid to the bank is taken off the agreed balance.'],
            ['circle-dollar-sign', 'A first step that can be met', "The first amount fits the hospital's income, and further steps follow."]]},
        {'t': 'dec', 'k': 'loan', 'q': 'Shall the bank loan come first in the payments?', 'y': "The bank's letter is shared, and the first step is set with the statement of 8 January.", 'l': "The bank's letter is shared now, and the order of payments is decided on 8 January.", 'n': 'The loan stays within the general schedule, and rent on time gives monthly relief.'},
        {'t': 'await', 'h': 'Papers that will help', 'items': [AW('ll-w-loan', 'Letter or statement from the bank', 'Iqbal Sb')]}], by='Iqbal Sb'),
    S('ll-iq-rent', 'iq', 3, 'Rent from January', 'building-2', 'Rent from January 2027', 'The rate, the area it applies to, and the day on which it is paid.', [IQP, 'll-rental-ledger'], [
        {'t': 'ask', 'p': 'Proposal 1, points 4 and 5', 'items': ['Rs 50 a square foot for both buildings from 1 January 2027.', 'Rent to be paid in advance every month.']},
        {'t': 'pts', 'h': 'What will help us answer', 'items': [
            ['calendar-check', 'A fixed date, by bank', 'Rent on the same day each month gives the owner certainty and leaves a clear record.'],
            ['maximize', 'One measured area', 'Both sides measure the buildings in the same way, so that the rate gives one result.'],
            ['trending-up', 'The yearly step', 'The new rate is read beside the yearly increase in the present agreement.'],
            ['building', 'Each building on its own line', 'The start date and the terms are written for each building separately.'],
            ['receipt', 'Tax on rent', 'The paper says who deducts it and when the receipt is given.']]},
        {'t': 'dec', 'k': 'rent', 'q': 'Shall rent be paid on a fixed date, through the bank, from January?', 'y': 'The date is written tonight. The new rate is settled with the measured area.', 'l': 'The present rent continues while the date and the rate are settled together.', 'n': 'The present rent continues, and we meet again on 5 January.'}], by='Iqbal Sb'),
    S('ll-iq-stamp', 'iq', 4, 'Two e-stamp papers', 'pen-line', 'Two agreements on e-stamp paper', 'The papers that will carry the new rent and the payment schedule.', [IQP, 'll-twoagr'], [
        {'t': 'ask', 'p': 'Proposal 1, point 6', 'items': ['Two e-stamp papers from Dr Wajid Ali Sahab: one for the revised rental agreement, and one for the payment schedule agreement.']},
        {'t': 'pts', 'h': 'What will help us answer', 'items': [
            ['users', 'Names first', 'The legal name of each owner and tenant is settled, because both names are printed on the stamp.'],
            ['list-checks', 'Terms next', 'Each paper follows one list of points, so that nothing is left to memory.', '?doc=ll-twoagr', 'See the points for each paper'],
            ['gavel', 'Read by both lawyers', 'Each side has the text read before the paper is bought.'],
            ['landmark', 'Registration', 'A lease of more than one year is registered, which protects the owner and the tenant.']]},
        {'t': 'dec', 'k': 'stamp', 'q': 'Shall the lawyers start on both agreements now?', 'y': 'Names and terms are settled first, and the papers are bought after that.', 'l': 'The rental agreement starts now. The payment agreement waits for the signed statement.', 'n': 'The present agreement continues, and the points stay in the record of the meeting.'}], by='Iqbal Sb'),
    S('ll-iq-partner', 'iq', 5, 'Future partnership', 'handshake', 'A future partnership', 'A share for the three parties in the institutions that work on the campus.', [IQP], [
        {'t': 'ask', 'p': 'Proposal 2', 'items': ['A partnership by a sharing formula, decided by Ch. Muhammad Iqbal Sahab, Dr Wajid Ali Sahab and Mr Fawad Nayyar Akmal Sahab.', 'The share to cover all three institutions: PIHS, Prime General Hospital and Prime Medical College.']},
        {'t': 'pts', 'h': 'What will help us answer', 'items': [
            ['network', 'Three separate institutions', 'Each has its own shareholders, papers and accounts, so each is looked at on its own.'],
            ['users', 'The present shareholders', 'Their written consent comes before any new share.'],
            ['scale', 'What each side brings', 'Buildings, money, work and licences are valued in the same way, by one outside valuer.'],
            ['arrow-right-left', 'Each amount counted once', 'What is turned into a share is taken out of the dues or the rent.'],
            ['message-square', 'A voice from the start', 'A seat on the campus committee can begin before any share is agreed.', 'll-together', 'See the three roads']]},
        {'t': 'dec', 'k': 'scope', 'o': ['All three', 'Hospital and college first', 'Keep them separate'], 'q': 'Which institutions shall we look at for a partnership?', 'y': 'Share registers and accounts of all three are opened to the valuer.', 'l': 'The hospital and the college are valued now. The institute is considered on the review day.', 'n': 'Each institution stays as it is. The lease and a seat on the committee carry the relationship.'},
        {'t': 'await', 'h': 'Papers that will help', 'items': [AW('ll-w-reg', 'Share registers of the hospital and the medical college', 'Wajid Sb')]}], by='All three'),
    S('ll-iq-papers', 'iq', 6, 'His papers', 'folder', 'Papers sent by Iqbal Sb', 'Everything received from his side so far. Choose a paper above, or from the list below, to open it here.', [IQP] + LED, [
        {'t': 'pts', 'h': 'What each paper shows', 'items': [
            ['banknote', 'His proposal', 'The payment points, the new rent, the two agreements and the partnership.', '?doc=ll-proposal-22dec', 'Open the proposal'],
            ['sigma', 'The summary', 'Building work and rent brought together into one total.', '?doc=ll-summary', 'Open the summary'],
            ['receipt', 'The rental ledger', 'Rent billed and received for Buildings 1 and 2, month by month.', '?doc=ll-rental-ledger', 'Open the rental ledger'],
            ['hospital', 'The civil work ledger', 'The bills raised for work on the hospital building.', '?doc=ll-civil-ledger', 'Open the civil work ledger'],
            ['file-text', 'Bills of Shaheen Enterprises', 'The first bills of 2022 and 2023, with measurements for each building.', '?doc=ll-bills', 'Open the bills']]}], st='ref', by='Iqbal Sb'),
]
AGENDA = [{'t': s['title'], 'x': s['lede'], 'by': s['_by'], 's': s['id'], 'trk': s['trk'], 'st': s['_st'], 'docs': s['docs']} for s in SECTIONS if s['n']]
for s in SECTIONS: s.pop('_st'); s.pop('_by')
FLOW = []
# the page of the meeting: [kind, id, icon, title, line]; kind 'd' is an open document, 'p' a paper that opens with the code
HUB = {'agenda': 'st-paper', 'groups': [
    {'h': 'Documents for the meeting', 'x': 'Open a document to read it here, or download it.', 'items': [
        ['d', 'st-mind', 'network', 'Mind map', 'The whole picture on one page'],
        ['d', 'st-map-pdf', 'map', 'What collaboration can create', 'The collaboration map, and where the value comes from'],
        ['d', 'st-gates-pdf', 'key-round', 'The gates to cross', 'Six gates, the papers for each, and what follows from each answer'],
        ['d', 'st-run-pdf', 'shield-check', 'How it will be run', 'The board, one page of authority and the first steps'],
        ['d', 'st-days-pdf', 'calendar-check', 'The next seven days', 'The plan for each day, and the data collection list']]},
    {'h': 'Valuation and position', 'x': 'These papers open with the code.', 'items': [
        ['p', 'valuation', 'trending-up', 'Valuation', 'What the hospital, medical college and PIHS can be worth'],
        ['p', 'cases', 'users', 'Cases and shares', 'Who holds what in each path'],
        ['p', 'model', 'calculator', 'Valuation model', 'The live sheet. Change a number and see the result'],
        ['p', 'position', 'file-text', 'Position paper', 'Hospital and medical college: where things stand and what is to be decided']]},
    {'h': 'Documents from Iqbal Sb', 'x': 'As received from his side.', 'items': [
        ['d', 'll-proposal-22dec', 'banknote', 'His proposal', '22 December 2026'],
        ['d', 'll-summary', 'sigma', 'Summary of the outstanding amount', 'Statement of 21 December 2026'],
        ['d', 'll-rental-ledger', 'receipt', 'Rental ledger', 'Buildings 1 and 2, statement of 21 December 2026'],
        ['d', 'll-civil-ledger', 'hospital', 'Civil work ledger', 'Building 1, statement of 21 December 2026'],
        ['d', 'll-bills', 'file-text', 'Bills of Shaheen Enterprises', '2022 and 2023']]},
    {'h': 'Working papers', 'x': 'For use during the talk and after it.', 'items': [
        ['d', 'll-worksheet', 'list-checks', 'Worksheet for the joint check', 'For both accountants'],
        ['d', 'll-pmdc-sheet', 'clipboard-check', 'What PMDC looks at', 'Steps and checklist'],
        ['d', 'll-ways', 'handshake', 'Ways to work together', 'Seven arrangements side by side'],
        ['d', 'll-twoagr', 'pen-line', 'Points for the two agreements', 'Rent and payment schedule'],
        ['d', 'll-agenda-23dec', 'notebook-pen', 'Record of the meeting', 'Both sets of points, with the page to fill in and sign']]}]}
SITTING = {'id': 's3', 'n': 'Hospital and college', 'title': 'Meeting on the hospital and medical college', 'limit': 'Agenda and documents', 'date': DATE, 'home': 'st-agenda', 'agenda': AGENDA, 'flow': FLOW, 'tracks': TRACKS, 'hub': HUB, 'x': "6 PM, Nayyer Complex. The agenda, the valuation, the position paper and Iqbal Sb's documents."}
CAT = {'k': 'landlords', 'n': 'Hospital and college', 'i': 'hospital', 'd': "The meeting of 23 December: both agendas, Iqbal Sb's papers and the working papers."}
EVENTS = [
    {'d': '2026-12-10', 't': 'Meeting on the use of the premises', 's': 'Short courses and skills training.', 'k': 'landlords', 'link': '#/m'},
    {'d': '2026-12-21', 't': 'Meeting with Iqbal Sb', 's': 'The hospital buildings and the medical college.', 'k': 'landlords', 'doc': 'll-summary'},
    {'d': '2026-12-22', 't': "Iqbal Sb's proposal received", 's': 'Dues, the bank loan, rent, two agreements and partnership.', 'k': 'landlords', 'doc': 'll-proposal-22dec'},
    {'d': DATE, 't': 'Meeting on the hospital and medical college', 's': '6 PM, Nayyer Complex. Agenda and documents.', 'k': 'landlords', 'now': True},
]
doc = lambda id, party, by, title, kind, date, summary, name: {'id': id, 'party': party, 'by': by, 'cat': 'landlords', 'title': title, 'kind': kind, 'date': date, 'period': '', 'access': 'board', 'summary': summary, 'topics': ['rent'], 'files': [{'name': name, 'label': 'PDF'}], 'sections': []}
DOCS = [
    doc('st-paper', 'dao', 'DAO PropTech Consultants', 'Starting agenda, 23 December 2026', 'Agenda', DATE, 'Six items, where each side stands, six gates, the next seven days and the page to sign.', 'Starting Agenda 23 Dec 2026.pdf'),
    doc('st-mind', 'dao', 'DAO PropTech Consultants', 'Mind map', 'Map', DATE, 'The institutions, the property, what each side brings, the gates and the work ahead, on one page.', 'Mind Map 23 Dec 2026.pdf'),
    doc('st-map-pdf', 'dao', 'DAO PropTech Consultants', 'What collaboration can create', 'Map and explainer', DATE, 'What the sides can build together, step by step, where the value comes from, and the four paths side by side.', 'What Collaboration Can Create 23 Dec 2026.pdf'),
    doc('st-gates-pdf', 'dao', 'DAO PropTech Consultants', 'The gates to cross', 'Guide', DATE, 'Six gates, with the papers, the people and the dates for each, and what follows from each answer.', 'The Gates to Cross 23 Dec 2026.pdf'),
    doc('st-run-pdf', 'dao', 'DAO PropTech Consultants', 'How it will be run', 'Proposal', DATE, 'The board, who decides what, the monthly page and the first steps. A starting proposal.', 'How It Will Be Run 23 Dec 2026.pdf'),
    doc('st-days-pdf', 'dao', 'DAO PropTech Consultants', 'The next seven days', 'Plan', DATE, 'Each day from 24 to 30 December, and the data collection list with space to mark what is received and checked.', 'The Next Seven Days 23 Dec 2026.pdf'),
    doc('ll-agenda-23dec', 'dao', 'DAO PropTech Consultants', 'Agenda and record, 23 December 2026', 'Agenda', DATE, 'Our agenda, Iqbal Sb\'s agenda, and the page to fill in and sign.', 'Agenda and Record 23 Dec 2026.pdf'),
    doc('ll-pmdc-sheet', 'dao', 'DAO PropTech Consultants', 'What PMDC looks at', 'Guide', DATE, 'The steps to approval and the main points of the checklist for the hospital and the college.', 'What PMDC Looks At 23 Dec 2026.pdf'),
    doc('ll-ways', 'dao', 'DAO PropTech Consultants', 'Ways to work together', 'Comparison', DATE, 'Seven arrangements side by side: what the owner receives, what the partners keep, and what each one needs.', 'Ways to Work Together 23 Dec 2026.pdf'),
    doc('ll-twoagr', 'dao', 'DAO PropTech Consultants', 'Points for the two agreements', 'Checklist', DATE, 'What the revised rental agreement and the payment schedule agreement each have to say.', 'Points for the Two Agreements 23 Dec 2026.pdf'),
    doc('ll-worksheet', 'dao', 'DAO PropTech Consultants', 'Worksheet for the joint check', 'Worksheet', DATE, 'What the ledgers show by period and by building, with thirteen points to confirm and space for the agreed answers.', 'Joint Check Worksheet 23 Dec 2026.pdf'),
    doc('ll-proposal-22dec', 'll', 'Iqbal Sb', 'Proposal of Ch. Muhammad Iqbal Sb', 'Proposal', '2026-12-22', 'Pending dues, the bank loan, the balance in six months, rent of Rs 50 a sq ft in advance, two e-stamp papers, and a partnership in PIHS, PGH and PMC.', 'Iqbal Sb Proposal 22 Dec 2026.pdf'),
    doc('ll-rental-ledger', 'll', 'Iqbal Sb', 'Rental ledger, Buildings 1 and 2', 'Ledger', '2026-12-21', 'Rent billed and received from February 2022 to December 2026. Closing balance Rs 77.70M. Unsigned.', 'Iqbal Sb Rental Ledger Buildings 1 and 2, 21 Dec 2026.pdf'),
    doc('ll-civil-ledger', 'll', 'Iqbal Sb', 'Civil work ledger, Building 1', 'Ledger', '2026-12-21', 'Nineteen entries from April 2022 to December 2026. Balance Rs 83.68M. Unsigned.', 'Iqbal Sb Civil Work Ledger Building 1, 21 Dec 2026.pdf'),
    doc('ll-summary', 'll', 'Iqbal Sb', 'Summary of the outstanding amount', 'Statement', '2026-12-21', 'Civil work and rent together: Rs 161.38M. Unsigned.', 'Iqbal Sb Summary of Outstanding Amount, 21 Dec 2026.pdf'),
    doc('ll-bills', 'll', 'Iqbal Sb', 'Bills of Shaheen Enterprises, 2022 and 2023', 'Bills', '2023-07-01', 'Ledger to July 2023, and four bills with measurements for each building. Phone numbers are masked and bank papers are left out.', 'Shaheen Enterprises Bills 2022 to 2023 (from Iqbal Sb).pdf'),
]
SHORT = {'st-paper': 'Agenda (PDF)', 'st-mind': 'Mind map', 'st-map-pdf': 'Collaboration map', 'st-gates-pdf': 'Gates', 'st-run-pdf': 'How it will be run', 'st-days-pdf': 'Next seven days', 'll-agenda-23dec': 'Record (PDF)', 'll-worksheet': 'Worksheet', 'll-pmdc-sheet': 'What PMDC looks at', 'll-ways': 'Compare the ways', 'll-twoagr': 'Points for both papers', 'll-proposal-22dec': 'His proposal', 'll-rental-ledger': 'Rental ledger', 'll-civil-ledger': 'Civil work ledger', 'll-summary': 'Summary', 'll-bills': 'Bills 2022 and 2023'}
