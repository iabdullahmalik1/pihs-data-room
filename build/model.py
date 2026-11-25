"""Financial model for the board papers. Every input is taken from the documents in the room
(annual accounts FY 2025-26, budget FY 2026-27 workbook, funds report Jul to Oct 2026) or is a stated
assumption. Amounts in PKR millions unless stated."""

M = 1e6

# ---------------------------------------------------------------- FY 2025-26 actual (adjusted management accounts)
FY26 = dict(
    revenue=263.764, tuition=215.755, admission=37.003, exam=10.911,
    salaries=53.237, rent=50.450, utilities=14.747, exams_accr=12.068, provision=14.416,
    marketing=5.097, cafeteria=6.649, other=170.399 - (53.237 + 50.450 + 14.747 + 12.068 + 14.416 + 5.097 + 6.649),
    opex=170.399, surplus=92.593, dep=0.427,
    fees_collected=228.197, cash_ops=84.920, running_paid=143.277,
    lenders=67.982, owners=65.773, fixed_assets=7.604, total_paid=288.083, cash_end=1.395,
    owner_side_full=71.772, drawings=41.978, rent_payable=19.465, salaries_payable=8.924,
    loans_credit=18.604, loan_debits=56.665, equity=36.230, equity_sens=-20.435,
    receivables=26.357, cash_share_payments=0.72,
)
FY26['ebitda'] = FY26['surplus'] + FY26['dep'] + 0.771  # add back prior-year items
FY26_MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
FY26_REV = [22.49, 26.81, 27.84, 24.14, 33.09, 25.71, 20.08, 20.11, 18.24, 15.03, 15.09, 15.12]
FY26_SURPLUS_PRE = [10.45, 12.81, 16.52, 13.40, 18.47, 12.75, 7.44, 5.53, 3.80, 2.30, 2.93, 1.39]

# ---------------------------------------------------------------- FY 2026-27 budget (workbook, Final)
GROSS27_CONT, GROSS27_NEW = 280.410, 84.500          # continuing cohorts, FY27 intake
GROSS28_CONT, GROSS28_I27, GROSS28_I28 = 202.460, 140.030, 92.950
DOUBTFUL_B, SCHOL = 0.25, 0.0685
BUD27 = dict(gross=364.91, net=248.683, salaries=96.364, rent=55.44, marketing=23.30, accr=21.205,
             pumhsw=15.475, opex=274.009, result=-25.326, capex=44.158, funding=-69.485,
             loans_memo=-33.27, owner_memo=-56.07)
BUD27['other'] = BUD27['opex'] - BUD27['salaries'] - BUD27['rent'] - BUD27['marketing'] - BUD27['accr']
BUD28 = dict(gross=435.397, net=296.718, salaries=106.001, rent=60.984, marketing=29.674, accr=23.822,
             pumhsw=17.634, opex=289.553, result=7.165, capex=4.884)
BUD28['other'] = BUD28['opex'] - BUD28['salaries'] - BUD28['rent'] - BUD28['marketing'] - BUD28['accr']
BUD29 = dict(net=337.140, opex=316.835, result=20.306, rent=67.082)
PROG27 = [('BSN', 205.08, 638), ('Post-RN', 82.82, 442), ('FSc and diploma', 23.10, 268), ('DPT', 21.60, 136),
          ('AHS', 19.71, 152), ('Pharm-D', 12.60, 73)]

# ---------------------------------------------------------------- rent ladder (Rs M a month)
RENT_NOW = 4.40                      # contract rate in the accounts from Jan 2026
AREA_IMPLIED = RENT_NOW * M / 27     # sq ft implied by Rs 27 per sq ft
RENT_INCREASED = AREA_IMPLIED * 35 / M   # Rs 35 per sq ft on the same area
RENT_FULL = 7.00                     # Rs 70 lakh a month cited on 23 Nov for the premises
RENT27_INC = RENT_NOW * 6 + RENT_INCREASED * 6     # Jul-Dec 2026 at contract, Jan-Jun 2027 increased
RENT28_FULL = RENT_FULL * 12

# ---------------------------------------------------------------- scenarios
SCN = {
    'Conservative': dict(k27=0.30, k28=0.50, att=0.95, doubtful=0.25, bsn27=0.0, bsn28=0.0),
    'Base':         dict(k27=0.45, k28=0.75, att=1.00, doubtful=0.20, bsn27=18.75, bsn28=37.5),
    'Target':       dict(k27=0.65, k28=1.00, att=1.00, doubtful=0.12, bsn27=18.75, bsn28=37.5),
}


def scenario(name, rent27=RENT27_INC, rent28=RENT28_FULL):
    s = SCN[name]
    nf = 1 - s['doubtful'] - SCHOL
    g27 = GROSS27_CONT * s['att'] + GROSS27_NEW * s['k27']
    g28 = GROSS28_CONT * s['att'] + GROSS28_I27 * s['k27'] + GROSS28_I28 * s['k28']
    n27 = g27 * nf + s['bsn27'] * 0.95
    n28 = g28 * nf + s['bsn28'] * 0.95
    out = {}
    for yr, g, n, B, rent in ((27, g27, n27, BUD27, rent27), (28, g28, n28, BUD28, rent28)):
        accr = B['accr'] - B['pumhsw'] + B['pumhsw'] * (g / B['gross'])
        mkt = max(B['marketing'], 0.10 * n) if yr == 28 else B['marketing']
        opex = B['salaries'] + rent + mkt + accr + B['other']
        out[yr] = dict(gross=g, net=n, salaries=B['salaries'], rent=rent, marketing=mkt, accr=accr,
                       other=B['other'], opex=opex, result=n - opex, capex=B['capex'],
                       funding=n - opex - B['capex'], rent_pct=rent / n, sal_pct=B['salaries'] / n)
    return out


def breakeven_net(rent, other_fixed):
    return rent + other_fixed


# ---------------------------------------------------------------- valuation
PIB10 = 12.85      # 10-year PIB cut-off yield, 4 Nov 2026 (SBP)
ERP_MATURE = 4.17  # Damodaran July 2026 mature-market premium
COE = dict(Conservative=28.0, Base=25.0, Target=22.0)
MULT = dict(Conservative=3.0, Base=4.0, Target=5.0)
US_EDU_EV_EBITDA = 9.26   # Damodaran, US education, Jan 2026

NET_DEBT = FY26['rent_payable'] + FY26['loans_credit'] + FY26['salaries_payable'] - FY26['cash_end']


def improved_ebitda():
    """Target-state FY 2028-29 with the improvement levers, rent at full Rs 7.0M a month."""
    g29 = BUD29['net'] / (1 - DOUBTFUL_B - SCHOL)
    net = g29 * (1 - 0.12 - SCHOL) + 37.5 * 0.95
    opex = BUD29['opex'] - BUD29['rent'] + RENT28_FULL - 12.0 + max(0, 0.10 * net - 0.10 * BUD29['net'])
    return dict(gross=g29, net=net, opex=opex, ebitda=net - opex + 0.5)


if __name__ == '__main__':
    import json
    print('rent increased Rs M/month', round(RENT_INCREASED, 3), 'area', round(AREA_IMPLIED), 'FY27 rent', round(RENT27_INC, 2))
    for n in SCN:
        r = scenario(n)
        print(n, {y: {k: round(v, 1) if abs(v) > 1 else round(v, 3) for k, v in d.items()} for y, d in r.items()})
    print('budget rent version base', {y: round(d['result'], 1) for y, d in scenario('Base', BUD27['rent'], BUD28['rent']).items()})
    print('improved', {k: round(v, 1) for k, v in improved_ebitda().items()})
    print('net debt', round(NET_DEBT, 1), 'FY26 ebitda', round(FY26['ebitda'], 1))
    h2 = sum(FY26_SURPLUS_PRE[6:]); print('H2 surplus pre-provision', round(h2, 2), 'annualised', round(2 * h2, 1))
