"""Structured content for the two meeting records. No person is named; points are attributed by side."""
import json, pathlib

SIDES = {
  "pihs": "PIHS side",
  "sh": "Shareholder side",
  "mt": "Management team",
}

M23 = {
  "id": "notes-23nov",
  "title": "Meeting notes: premises visit and discussion, 23 November 2026",
  "short": "Premises visit and discussion",
  "date": "2026-11-23",
  "venue": "PIHS campus, Islamabad",
  "format": "Hospital round, walkthrough of the building, solar plant and hostel, then a discussion in the main office",
  "present": "Representatives of the PIHS side and of the shareholder side. Hospital clinical staff joined the site round. A tax consultant was introduced.",
  "purpose": "To review where the institution stands after the 2026 admissions cycle, hear each side's concerns, and agree how the board sittings will run.",
  "matters": [
    {"h": "Programmes and enrolment", "doc": None, "p": [
      "Allied Health Sciences has 18 of 100 seats filled. About 45 applicants are waiting for a second university entry test that was not held.",
      "Nursing (BSN) has 200 seats per intake. The new intake admitted 30 to 40 students, leaving 160 seats vacant, of which 100 are offered to an institutional contract. The existing cohort holds 120 of 200 students after refunds.",
      "Pharmacy has 4 students remaining of 175 admitted across three batches. Refund calls still arrive daily and a list is kept.",
      "About 400 students are enrolled on the sponsored two-year FSc Medical Technology programme, including food and lodging. A first MBBS intake of 100 is planned for January 2027, subject to the NOC.",
      "The institution has about 1,600 core students and about 400 sponsored students. The hostel houses about 800 residents."]},
    {"h": "Why admissions fell in 2026", "doc": None, "p": [
      "No marketing ran in the peak admissions window. The earlier marketing set-up was released in mid 2025 and the replacement was delayed.",
      "The affiliated university admits only students who pass its own entry test. The pass rate was 10% to 20%, and the second test was not held.",
      "Fees that had been agreed cohort by cohort were standardised. Students read this as a large increase, went on strike and blocked the road, and the district administration became involved. Refunds followed in Pharmacy and BSN.",
      "Departing students posted about the institution on social media, which reduced direct admissions.",
      "The nursing market is saturated. About five years ago Pakistan had 40 to 50 nursing colleges and Islamabad had one; there are now more than 1,200 and 36 respectively. Rivals charge Rs 30,000 to Rs 1 lakh a semester against about Rs 1.5 lakh at PIHS. The location also deters students and staff."]},
    {"h": "Marketing and admissions", "doc": None, "p": [
      "An external agency was engaged, ran for one to two months with an approach unsuited to an education institution, and was released.",
      "Content is now produced and posted by one outsourced person. There is no dedicated marketing team.",
      "IT built an in-house admissions CRM that replaced the Excel tracker. Each lead receives five follow-up attempts, logged by call, WhatsApp and email.",
      "Both sides accepted that marketing and sales were left too late in the cycle. No individual owner was named for the period from mid 2025."]},
    {"h": "Medical college and hospital", "doc": None, "p": [
      "The hospital is functional, with 24/7 emergency, OT, NICU and ICU and about 350 staff.",
      "The first inspection found two deficiencies: hospital clinical functionality and faculty numbers. The second inspection had not been requested at the time of the meeting.",
      "The targets are an NOC by end December 2026 and a first MBBS batch of 100 in January 2027."]},
    {"h": "Contracts and new revenue", "doc": None, "p": [
      "Sponsored FSc programme: Rs 5 lakh per student over two years for about 400 students, roughly Rs 20 crore, paid in quarterly tranches. No payment had been received at the time of the meeting. The PIHS side regards the programme as break-even with branding value; the shareholder side regards it as a loss.",
      "BSN institutional contract: 100 seats at Rs 15 lakh per student over four years, Rs 15 crore in total. About 80% agreed and pending."]},
    {"h": "Premises and rent", "doc": "annual-accounts-fy26", "p": [
      "Four years of the lease were completed in April 2026. The PIHS side said the institution has about one year to settle a 5 to 10 year plan for the premises.",
      "The rate discussed was about Rs 27 per sq ft a month against a nearby market rate of Rs 30 to 35. A monthly figure of about Rs 70 lakh was cited; the accounts carry Rs 4.0M to Rs 4.4M a month, and the difference is to be confirmed.",
      "Rent has been paid irregularly, at times up to six months late. A discount was given earlier.",
      "The shareholder side's benchmark is rent at about 10% of revenue, with 20% as the upper limit, and it can carry four to six months of shortfall but not an open-ended one."]},
    {"h": "Finance, reporting and governance", "doc": "budget-fy27", "p": [
      "Financial management was identified as the main problem. Financial reporting has not been delivered.",
      "A two-year budget was requested around May 2026 and had not been delivered at the time of the meeting. The PIHS side undertook to explain the position at the next sitting.",
      "A share valuation promised four years ago has not been shared.",
      "An organogram was drawn but not implemented. In August 2026 roles and contracts were requested for every staff member. Proposed senior salaries were capped below the amount proposed.",
      "A written report of what the management team achieved in the past year was requested."]},
    {"h": "Campus use and new lines of business", "doc": None, "p": [
      "Ideas raised, none decided: new programmes chosen through a market survey; institutional seat contracts; remote work for resident students using campus facilities; BPO and medical billing through a licensed partner; premium home nursing; local and international nursing placements; an AI course; international university tie-ups; leasing space directly, for example as a hostel; and repurposing the premium room."]},
  ],
  "grievances": [
    {"by": "pihs", "t": "The nursing market is saturated and fees have compressed.", "doc": None},
    {"by": "pihs", "t": "About one year remains to settle a 5 to 10 year plan for the premises.", "doc": None},
    {"by": "pihs", "t": "Student volume is too small for the cost base.", "doc": "annual-accounts-fy26"},
    {"by": "pihs", "t": "The faculty gap and road access put the medical college NOC at risk.", "doc": None},
    {"by": "pihs", "t": "The remote location deters accreditation teams, faculty and staff.", "doc": None},
    {"by": "pihs", "t": "The finance function is weak and the operation runs on ad hoc arrangements.", "doc": "funds-report-jul-oct26"},
    {"by": "pihs", "t": "Fee standardisation was imposed against the PIHS side's view and led to refunds.", "doc": "refund-cases"},
    {"by": "sh", "t": "Rent is paid irregularly and late.", "doc": "annual-accounts-fy26"},
    {"by": "sh", "t": "The sponsored batch runs at a loss.", "doc": None},
    {"by": "sh", "t": "No owner has been named for last year's failures, and there are no KPIs.", "doc": None},
    {"by": "sh", "t": "The budget, financial reporting and the share valuation are outstanding.", "doc": "budget-fy27"},
    {"by": "sh", "t": "The premium space earns no revenue.", "doc": None},
    {"by": "sh", "t": "There has been no diversification despite 800 resident students.", "doc": None},
    {"by": "sh", "t": "Decisions rest with one person, with no second line of management.", "doc": "ncapital-performance-review"},
  ],
  "agreed": [
    {"t": "Hold an official board sitting on Thursday 26 November, two to three hours.", "own": "Both sides", "when": "26 Nov"},
    {"t": "Keep the first sessions internal, with no external educationists yet.", "own": "Both sides", "when": "26 Nov"},
    {"t": "Run two to four sessions over seven to ten days and reach a conclusion, with the time needed to execute, by the third.", "own": "Both sides", "when": "Early Dec"},
    {"t": "Explain the position on the two-year budget at the next sitting.", "own": "PIHS side", "when": "26 Nov"},
    {"t": "Meet the management lead on the points raised.", "own": "PIHS side", "when": "Before 26 Nov"},
    {"t": "Share content channels and contacts for the market survey of new programmes.", "own": "PIHS side", "when": "This week"},
    {"t": "Write the minutes of the sittings and circulate them.", "own": "Shareholder side", "when": "After each sitting"},
  ],
  "confirm": [
    "Monthly rent: Rs 70 lakh as cited against Rs 4.0M to Rs 4.4M in the accounts, and whether the larger figure includes medical college and hospital space.",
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
  "present": "Six participants from the shareholder side and the management team.",
  "purpose": "To review the FY 2025-26 accounts and the record of 23 November, set out the management team's position, and prepare the agenda for the board sittings.",
  "matters": [
    {"h": "FY 2025-26 accounts", "doc": "annual-accounts-fy26", "p": [
      "The management accounts, with 22 Board adjustments approved on 11 November 2026, show revenue of Rs 263.8M, operating costs of Rs 170.4M and a surplus of Rs 92.6M.",
      "The year closed with Rs 1.39M in hand because Rs 133.7M went to lenders, owners and related parties.",
      "Monthly revenue fell from Rs 22M to Rs 33M in Fall 2025 to about Rs 15.1M from April 2026."]},
    {"h": "Rent", "doc": "funds-report-jul-oct26", "p": [
      "Rent charged in FY 2025-26 was Rs 50.45M against Rs 40.7M paid, leaving Rs 19.5M owed at 30 June 2026. Almost all rent was paid in cash.",
      "From July to October 2026, Rs 17.6M fell due against Rs 11.63M paid, so arrears grew by about Rs 5.97M.",
      "Rate positions: Rs 35 per sq ft from the shareholder side and Rs 27 from the PIHS side. A market reference of about Rs 100 per sq ft on a short term was reported and is to be verified."]},
    {"h": "Owner accounts and related parties", "doc": "wajid-statement-fy26", "p": [
      "Owner drawings were Rs 42.0M in FY 2025-26. The principal owner drew Rs 26.7M against Rs 15.2M shown as owed to him on loan account, a net Rs 11.45M taken out. His statement has been prepared for line-by-line verification.",
      "Rs 56.7M of debit balances on loan accounts are not yet verified. A bank facility of Rs 21.2M used for two vehicles awaits a Board decision on whose liability it is.",
      "From July to October 2026, Rs 18.69M (23.5% of fees collected) went to the owner's side through related institutions, drawings and fees kept directly."]},
    {"h": "Governance and authority", "doc": "ncapital-performance-review", "p": [
      "The management team said reforms cannot hold while its decisions can be overruled, and that it had been sidelined for about two months.",
      "It proposed a governance role at board level, a written charter limiting executive authority, a mandate of 12 to 18 months, a finance manager, and outsourced marketing.",
      "The shareholder side asked for the session with the PIHS side to start from the two-year budget and its variances, and for a written account of what the team delivered."]},
    {"h": "Work in progress", "doc": None, "p": [
      "The accounting set-up needs at least three more months.",
      "A budget was prepared but not taken forward.",
      "About 50 scholarship applications are pending. A procedure and a tracking measure were built, with reviews at 10 days, 90 days and six months.",
      "About 400 sponsored students were taken in and no payment had arrived. Salaries for the quarter come first."]},
    {"h": "Options presented", "doc": None, "p": [
      "Three options were presented. Two are built on a board seat for the shareholder side with the management team running operations. The third settles past matters, including unpaid profits on existing equity. The final wording is to be confirmed."]},
  ],
  "grievances": [
    {"by": "mt", "t": "Management decisions are overruled or vetoed.", "doc": None},
    {"by": "mt", "t": "The team has been sidelined for about two months.", "doc": None},
    {"by": "mt", "t": "Key appointments were made without the team.", "doc": None},
    {"by": "mt", "t": "The prepared budget was not taken forward.", "doc": "budget-fy27"},
    {"by": "mt", "t": "There is no written mandate, contract or authority for the team.", "doc": None},
    {"by": "mt", "t": "It is unclear how much of the year's profit was taken out.", "doc": "wajid-statement-fy26"},
    {"by": "mt", "t": "Billing for one international student group is unresolved.", "doc": None},
    {"by": "sh", "t": "The accounts show a surplus of Rs 92.6M but cash of Rs 1.39M at year end.", "doc": "annual-accounts-fy26"},
    {"by": "sh", "t": "Rent is below the market rate and arrears are rising.", "doc": "funds-report-jul-oct26"},
    {"by": "sh", "t": "The share value has not been established.", "doc": None},
    {"by": "sh", "t": "Most payments are made in cash, against the Accounts Manual.", "doc": "funds-report-jul-oct26"},
  ],
  "agreed": [
    {"t": "Circulate the agenda with grievances from both sides, answers and options.", "own": "Shareholder side", "when": "Wed 25 Nov evening"},
    {"t": "Hold two board sittings.", "own": "Both sides", "when": "Thu 26 and Sat 28 Nov"},
    {"t": "Each lead presents work done for 15 minutes, with evidence.", "own": "Management team", "when": "26 Nov"},
    {"t": "Present the budget against actuals.", "own": "Finance Office", "when": "26 Nov"},
    {"t": "Share pre-reads: budgets, the deal and rent agreements, and decisions to date.", "own": "Both sides", "when": "Before 26 Nov"},
    {"t": "Submit grievances in writing before the sitting.", "own": "Both sides", "when": "Before 26 Nov"},
  ],
  "confirm": [
    "The wording of the three options and the figures referenced in them.",
    "The market rent reference: source, area and term.",
    "Who holds the Rs 21.2M bank facility, and the opening balances at 1 July 2025.",
    "Revenue: the audited statements filed show Rs 57.0M for FY 2025-26 against Rs 263.8M in the management accounts.",
  ],
}

MEETINGS = [M23, M24]

if __name__ == "__main__":
    out = pathlib.Path(__file__).resolve().parent.parent / "data" / "meetings.json"
    out.write_text(json.dumps({"sides": SIDES, "meetings": MEETINGS}, indent=1, ensure_ascii=False))
    print("wrote", out)
