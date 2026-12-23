"""The meetings timeline of the home page and the Meetings page: summary, achievements, notes, documents and research for each meeting.
Writes data/outcomes.json and checks that every link has a target."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
D = lambda id, i, t, x='': ['d', f'#/d/{id}', i, t, x]
P = lambda id, i, t, x='': ['p', f'#/p/{id}', i, t, x]
B = lambda h, i, t, x='': ['b', f'#/board/{h}', i, t, x]
FUT = B('s2-options?doc=future', 'globe', 'The future of education', 'Map, competitors, partners and programmes')
UNI = D('uni-routes', 'graduation-cap', 'University routes compared', 'SZABMU, PUMHSW and own degree status')
KEY = [
    ['receipt', 'Accounts of 2025-26 reviewed', 'The first full set of accounts was put before the board, with each adjustment listed.'],
    ['network', 'Three organograms on one table', 'The existing structure and both proposals can be compared and edited.'],
    ['graduation-cap', 'A degree route chosen', 'SZABMU is the first choice, with own degree status prepared alongside.'],
    ['globe', 'The market studied', 'The future of education, competitors, partners and marketing are mapped.'],
    ['building-2', 'New uses for the premises found', 'Short courses and skills training can fill rooms that stand empty.'],
    ['users', 'All sides at one table', 'Iqbal Sb, Wajid Sb and N Capital met and agreed to write the options down.']]
IT = [
 dict(d='2026-12-21', t='Iqbal Sb, Wajid Sb and N Capital', k='First meeting of all three sides', note='notes-21dec', s='Iqbal Sb named two roads: payment of his dues, or a share in the institutions. Wajid Sb was open to either one for the college and the hospital. It was agreed to write the options down. Accounts are opened and an outside valuer reports before any share is discussed.',
      a=['Everyone agreed to write the options down', 'Two roads were named: payment of dues, or partnership', 'PMDC preparation was explained to all', 'His proposal and statements came in writing the next day'], o=['A long lease for the hospital buildings', 'A joint plan for the campus'], n=['Papers beside each entry, and a joint check', 'Consent of the other partners', 'Legal position of the site in writing'],
      docs=[D('ll-proposal-22dec', 'banknote', "Iqbal Sb's proposal", '22 December'), D('ll-summary', 'sigma', 'Summary of the outstanding amount'), D('ll-rental-ledger', 'receipt', 'Rental ledger'), D('ll-civil-ledger', 'hospital', 'Civil work ledger'), D('ll-ways', 'handshake', 'Ways to work together'), D('ll-pmdc-sheet', 'clipboard-check', 'What PMDC looks at'), P('pmdc', 'stethoscope', 'PMDC and the medical college', 'Workstream paper'), B('ll-iq', 'user-round', 'His points, one by one')]),
 dict(d='2026-12-10', t='Use of the premises', k='With two outside advisers', note='notes-10dec', s='The advice was to fill the space by scale, with many programmes at a low fee. Skills training, languages and courses for present students are the nearest to start.',
      a=['Eleven uses were discussed and put in order', 'Skills training, languages and student courses came first', 'The law college idea was checked: 2029 at the earliest'], o=['Evening classes, language and IT courses', 'Hostel beds for outside students', 'Corporate training and testing'], n=['Costs, rooms and one person for each use'],
      docs=[P('growth', 'building-2', 'Growth and premises', 'Workstream paper'), B('ll-campus', 'layout-grid', 'A use for each building'), FUT]),
 dict(d='2026-12-04', t='Accounts, shares and rent', k='PIHS side and shareholder side', note='notes-4dec', s='A full record of loans was made the first task. Three routes were set out for the campus: PMDC, own degree status, or a smaller space. Each side is to put its position on shares and rent in writing.',
      a=['A full record of loans was set as the first task', 'Four heads were set out for reading every payment', 'Three routes for the campus were set out'], o=['PMDC and own degree status can move side by side'], n=['Loan record with terms', 'Written positions on shares and rent'],
      docs=[B('rent', 'building-2', 'Premises and rent'), D('affidavit-feb2026', 'file-text', 'Affidavit of February 2026'), D('lease-pmdc-2026', 'key-round', 'Medical college lease'), D('wajid-liabilities', 'landmark', 'Loans and liabilities'), P('accounts', 'receipt', 'Accounts and loans', 'Workstream paper'), P('structure', 'network', 'Structure and shares', 'Workstream paper')]),
 dict(d='2026-11-30', t='The university behind our degrees', k='Follow-up meeting', note='notes-30nov', s='SZABMU and PUMHSW were set side by side. After the comparison and a test of the numbers, SZABMU was taken as the first choice, with own degree status prepared alongside.',
      a=['Two universities were compared side by side', 'The effect of the SZABMU entry test was worked out', 'SZABMU was taken as the first choice'], o=['Own degree status, prepared alongside', 'Federal Board diplomas', 'Hostel places for other colleges'], n=['Written status from both universities'],
      docs=[UNI, P('degree', 'graduation-cap', 'Degree route', 'Workstream paper, with numbers'), D('options-brief', 'file-text', 'Institutional options: brief'), D('options-paper', 'file-text', 'Institutional options: full paper'), D('landscape-research', 'map', 'Education landscape and charters')]),
 dict(d='2026-11-28', t='Roles, rent and the way forward', k='Second board meeting', note='notes-28nov', s='The organograms were placed side by side and responsibilities were opened for discussion. The research on marketing, institutional options and the future of education was shown. All sides confirmed the wish to continue together.',
      a=['Three organograms were placed side by side', 'Research on options, marketing and education was presented', 'Manuals and policies were put forward for approval', 'All sides confirmed the wish to continue together'], o=['Roles agreed with a budget and an owner for each'], n=['Responsibility list with titles', 'Rent proposal in writing'],
      docs=[B('s2-agenda', 'presentation', 'Agenda and all sections'), B('s2-people?doc=org-old', 'network', 'Organogram: existing'), B('s2-people?doc=org-wajid', 'network', 'Organogram: Wajid Sb proposed'), B('s2-people?doc=org-dao', 'network', 'Organogram: DAO proposed'), B('s2-people?doc=builder', 'pencil', 'Organogram builder', 'Draw and compare a structure'), FUT, D('landscape-research', 'map', 'Education landscape and charters'), D('options-paper', 'route', 'Institutional options'), D('marketing-plan', 'megaphone', 'Marketing landscape and plan'), B('s2-marketing?doc=directory', 'globe', 'Marketing directory', '33 institutions'), D('ambassador-proposal', 'users', 'Ambassador programme'), D('accounts-review-28nov', 'receipt', 'Revised accounts 2025-26'), B('s2-policies', 'file-text', 'Policies and manuals')]),
 dict(d='2026-11-26', t='The year in review', k='First board meeting', note='notes-26nov', s='The accounts of 2025-26, the admissions year and the points raised by both sides were reviewed. Eleven decisions were recorded, with actions for each department.',
      a=['Accounts of 2025-26 were reviewed', 'Eleven decisions were recorded', 'Spending outside the budget now goes to the board', 'Admissions looks after a student until the second semester, then Student Affairs'], o=['Four university and affiliation options for comparison'], n=['Register of lenders in the agreed format', 'Policies ready for signature'],
      docs=[B('agenda', 'presentation', 'Agenda and all sections'), D('annual-accounts-fy26', 'receipt', 'Annual accounts 2025-26'), D('budget-fy27', 'calculator', 'Budget 2026-27'), D('funds-report-jul-oct26', 'banknote', 'Funds report, July to October'), D('hr-vacancies-nov26', 'users', 'Staff requirement and open posts')]),
 dict(d='2026-11-24', t='Management working session', k='Management side', note='notes-24nov', s='The accounts and the discussion of the day before were reviewed, and the agenda of the board meeting was prepared.',
      a=['The accounts of 2025-26 were gone through', 'The board agenda was prepared from the points of both sides'], o=['Each lead presents work done, with evidence'], n=['Governance, budget and marketing taken to the board'],
      docs=[D('annual-accounts-fy26', 'receipt', 'Annual accounts 2025-26'), D('budget-fy27', 'calculator', 'Budget 2026-27'), D('exec-delivery-brief', 'clipboard-list', 'Executive delivery brief')]),
 dict(d='2026-11-23', t='Site visit and discussion', k='PIHS campus', note='notes-23nov', s='The hospital, the building, the solar plant and the hostel were visited. Enrolment, admissions, the medical college, rent and finance were discussed openly.',
      a=['The position of PIHS, the premises and the hospital was recorded', 'A market survey for new programmes was agreed', 'Regular board meetings were agreed'], o=['A five to ten year plan for the premises'], n=['Governance, budget and marketing taken to the board'],
      docs=[D('ncapital-performance-review', 'chart-column', 'Performance and opportunity review'), D('exec-delivery-brief', 'clipboard-list', 'Executive delivery brief')]),
]
RES = [FUT, UNI, D('landscape-research', 'map', 'Education landscape', 'Charters, partners and valuation'), D('options-paper', 'route', 'Institutional options', 'Four routes with risks and timelines'), B('s2-people?doc=org-dao', 'network', 'Organograms', 'Existing, two proposals and a builder'), D('marketing-plan', 'megaphone', 'Marketing landscape and plan', 'Seven institutions compared'), B('s2-marketing?doc=directory', 'globe', 'Marketing directory', '33 institutions, events and tactics'), D('ll-pmdc-sheet', 'clipboard-check', 'What PMDC looks at', 'Steps and checklist'), P('growth', 'building-2', 'Growth and premises', 'A use for each floor')]
DAYS = '#/d/st-days-pdf'
PLAN = [
    ['2026-12-24', 'Note of the meeting shared', 'Each side names one person.', DAYS], ['2026-12-25', 'PMDC folder opened', 'The file number and the first report are placed in it.', DAYS],
    ['2026-12-26', 'Practice inspection', 'On 26 or 27 December, for PMDC, as Wajid Sb has told us.', DAYS], ['2026-12-28', 'List of gaps shared', 'With a person and a date beside each item.', DAYS],
    ['2026-12-29', 'Data collection complete', 'Papers are listed and exchanged for the joint check.', DAYS], ['2026-12-30', 'Short check-in', 'The lawyer and the outside valuer are agreed.', DAYS],
    ['2027-01-05', 'Hospital partners', 'Meeting on the lease and their consent.', '#/d/st-gates-pdf'], ['2027-01-08', 'First statement', 'After the joint check of the account.', '#/d/st-gates-pdf'],
    ['2027-03-31', 'Review of the plan', 'With the PMDC result, if it has come.', '#/d/st-gates-pdf']]
if __name__ == '__main__':
    M = {d['id'] for d in json.loads((R / 'data/manifest.json').read_text())['docs']}; S = {s['id']: s for s in json.loads((R / 'data/board.json').read_text())['sections']}
    for it in IT:
        assert it['note'] in M, it['note']
    for l in [x for it in IT for x in it['docs']] + RES:
        h = l[1]
        if h.startswith('#/d/'): assert h[4:] in M, h
        if h.startswith('#/board/'):
            a, _, q = h[8:].partition('?doc='); assert a in S and (not q or q in S[a]['docs'] or q in [p['id'] for p in S[a].get('pages', [])]), h
    (R / 'data/outcomes.json').write_text(json.dumps({'key': KEY, 'items': IT, 'research': RES, 'plan': PLAN}, ensure_ascii=False, indent=1)); print('timeline', len(IT))
