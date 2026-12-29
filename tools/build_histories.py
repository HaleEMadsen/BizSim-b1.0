#!/usr/bin/env python3
"""Build BizSim's 20-quarter company histories from SEC XBRL data.

    python3 tools/build_histories.py                 # download from data.sec.gov
    python3 tools/build_histories.py --facts-dir DIR # use saved CIK##########.json

Figures are as first reported in 10-Qs and 10-Ks. A fourth quarter that was not
reported on its own is the annual figure minus the nine-month figure.

Every dollar and head is multiplied by one constant per company (46 / opening
headcount), so growth rates, margins and spending mix are the real ones.
"""
import argparse, calendar, json, time, urllib.request
from datetime import date, timedelta
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "histories"
START_HEADCOUNT = 46
ROUNDS = 20

# Headcounts are not in the XBRL data. They come from the listed pages, keyed by
# quarter-end; quarters without an entry are straight-line estimates.
COMPANIES = [
    {"id": "winner", "name": "HubSpot, Inc.", "cik": 1404655, "opening": "2014-12-31",
     "headcount": {"2014-12-31": 785, "2015-12-31": 1157, "2016-12-31": 1597,
                   "2017-12-31": 2081, "2018-12-31": 2638, "2019-12-31": 3387},
     "headcount_sources": ["https://stockanalysis.com/stocks/hubs/employees/",
                           "https://www.macrotrends.net/stocks/charts/HUBS/hubspot/number-of-employees"]},
    {"id": "plodder", "name": "Box, Inc.", "cik": 1372612, "opening": "2016-01-31",
     "headcount": {"2016-01-31": 1370, "2017-01-31": 1495, "2018-01-31": 1784,
                   "2019-01-31": 1980, "2020-01-31": 2046, "2021-01-31": 1934},
     "headcount_sources": ["https://www.macrotrends.net/stocks/charts/BOX/box/number-of-employees"]},
    {"id": "cautionary-tale", "name": "LivePerson, Inc.", "cik": 1102993, "opening": "2018-12-31",
     "headcount": {"2018-12-31": 1106, "2019-12-31": 1341, "2020-12-31": 1201,
                   "2021-12-31": 1540, "2022-03-31": 1787, "2022-06-30": 1739,
                   "2022-09-30": 1655, "2022-12-31": 1301, "2023-03-31": 1232,
                   "2023-06-30": 1187, "2023-09-30": 1119, "2023-12-31": 1095},
     "headcount_sources": ["https://www.macrotrends.net/stocks/charts/LPSN/liveperson/number-of-employees",
                           "https://stockanalysis.com/stocks/lpsn/employees"]},
]

# LivePerson's 2022 quarterly operating losses add up to $942k more than its own
# annual figure. Its 10-Q for Q2 disagrees with itself (three-month vs six-month
# column). The quarterly figures are kept because they match the cost lines.
KNOWN_GAPS = {("cautionary-tale", 4, "operating_income"): -942000}

TAGS = {
    "revenue": ["Revenues", "RevenueFromContractWithCustomerExcludingAssessedTax"],
    "cost_of_revenue": ["CostOfRevenue"],
    "gross_profit": ["GrossProfit"],
    "sales_marketing": ["SellingAndMarketingExpense"],
    "research_development": ["ResearchAndDevelopmentExpense"],
    "general_admin": ["GeneralAndAdministrativeExpense"],
    "operating_income": ["OperatingIncomeLoss"],
    "net_income": ["NetIncomeLoss"],
    "operating_cash_flow": ["NetCashProvidedByUsedInOperatingActivities",
                            "NetCashProvidedByUsedInOperatingActivitiesContinuingOperations"],
}


def shift(end, quarters):
    y, m = divmod(end.year * 12 + end.month - 1 + 3 * quarters, 12)
    return date(y, m + 1, calendar.monthrange(y, m + 1)[1])


def load(company, facts_dir):
    name = f"CIK{company['cik']:010d}.json"
    if facts_dir:
        return json.loads((Path(facts_dir) / name).read_text())
    req = urllib.request.Request("https://data.sec.gov/api/xbrl/companyfacts/" + name,
                                 headers={"User-Agent": "research-client/1.0"})
    time.sleep(0.5)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


class Facts:
    def __init__(self, gaap):
        self.first = {}
        for metric, tags in TAGS.items():
            for tag in tags:
                for f in gaap.get(tag, {}).get("units", {}).get("USD", []):
                    if "start" not in f:
                        continue
                    key = (metric, f["start"], f["end"])
                    if key not in self.first or f["filed"] < self.first[key]["filed"]:
                        self.first[key] = f

    def quarter(self, metric, end, fiscal_q):
        """(value, derived, filings) for the quarter ending `end`, or None."""
        get = lambda a, b: self.first.get((metric, (a + timedelta(1)).isoformat(), b.isoformat()))
        f = get(shift(end, -1), end)
        if f:
            return f["val"], False, [f["accn"]]
        if fiscal_q == 1:
            return None
        ytd, before = get(shift(end, -fiscal_q), end), get(shift(end, -fiscal_q), shift(end, -1))
        if ytd and before:
            return ytd["val"] - before["val"], True, [ytd["accn"], before["accn"]]
        return None


def headcount(known, end):
    if end.isoformat() in known:
        return known[end.isoformat()], False
    dates = sorted(date.fromisoformat(d) for d in known)
    a = max(d for d in dates if d < end)
    b = min(d for d in dates if d > end)
    va, vb = known[a.isoformat()], known[b.isoformat()]
    return va + (vb - va) * (end - a).days / (b - a).days, True


def build(company, facts):
    opening = date.fromisoformat(company["opening"])
    scale = START_HEADCOUNT / company["headcount"][company["opening"]]
    revenue = {n: facts.quarter("revenue", shift(opening, n), (n - 1) % 4 + 1)[0]
               for n in range(-3, ROUNDS + 1)}
    rounds = []
    for n in range(1, ROUNDS + 1):
        end, fq = shift(opening, n), (n - 1) % 4 + 1
        got = {m: facts.quarter(m, end, fq) for m in TAGS}
        val = {m: g[0] for m, g in got.items() if g}
        # Companies report either cost of revenue or gross profit in some years.
        if "gross_profit" not in val:
            val["gross_profit"] = val["revenue"] - val["cost_of_revenue"]
        val["cost_of_revenue"] = val["revenue"] - val["gross_profit"]
        # What is left: amortization, restructuring, impairments and the like.
        val["other_operating_costs"] = (val["gross_profit"] - val["sales_marketing"]
            - val["research_development"] - val["general_admin"] - val["operating_income"])
        rev = val["revenue"]
        heads, estimated = headcount(company["headcount"], end)
        ratio = lambda x: round(x / rev, 4)
        rounds.append({
            "round": n, "year": (n - 1) // 4 + 1, "quarter": fq,
            "scaled": {**{k: round(v * scale) for k, v in val.items()},
                       "headcount": round(heads * scale)},
            "ratios": {
                "revenue_growth_qoq": round(rev / revenue[n - 1] - 1, 4),
                "revenue_growth_yoy": round(rev / revenue[n - 4] - 1, 4),
                "gross_margin": ratio(val["gross_profit"]),
                "sales_marketing_share": ratio(val["sales_marketing"]),
                "research_development_share": ratio(val["research_development"]),
                "general_admin_share": ratio(val["general_admin"]),
                "other_operating_costs_share": ratio(val["other_operating_costs"]),
                "operating_margin": ratio(val["operating_income"]),
                "net_margin": ratio(val["net_income"]),
                "operating_cash_flow_margin": ratio(val["operating_cash_flow"]),
            },
            "actual": {"period_end": end.isoformat(), **val, "headcount": round(heads)},
            "derived": sorted(m for m, g in got.items() if g and g[1]),
            "headcount_estimated": estimated,
            "filings": sorted({a for g in got.values() if g for a in g[2]}),
        })
    return {"id": company["id"], "rounds_total": ROUNDS, "scale": scale,
            "reveal": {"name": company["name"], "cik": company["cik"],
                       "headcount_sources": company["headcount_sources"]},
            "rounds": rounds}


def check(history, facts):
    rs = history["rounds"]
    ends = [date.fromisoformat(r["actual"]["period_end"]) for r in rs]
    assert len(rs) == ROUNDS and all(shift(a, 1) == b for a, b in zip(ends, ends[1:]))
    for y in range(5):  # four quarters must add up to the annual figure in the 10-K
        four = rs[4 * y:4 * y + 4]
        start = (shift(ends[4 * y], -1) + timedelta(1)).isoformat()
        for m in TAGS:
            annual = facts.first.get((m, start, ends[4 * y + 3].isoformat()))
            if annual:
                total = sum(r["actual"][m] for r in four)
                gap = total - annual["val"] - KNOWN_GAPS.get((history["id"], y + 1, m), 0)
                assert abs(gap) <= 5000, (history["id"], y + 1, m, total, annual["val"])
            else:
                assert m in ("cost_of_revenue", "gross_profit"), (history["id"], y + 1, m)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--facts-dir")
    args = p.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    for c in COMPANIES:
        facts = Facts(load(c, args.facts_dir)["facts"]["us-gaap"])
        h = build(c, facts)
        check(h, facts)
        (OUT / f"{c['id']}.json").write_text(json.dumps(h, indent=1) + "\n")
        a, b = h["rounds"][0], h["rounds"][-1]
        print(c["id"], len(h["rounds"]), a["actual"]["period_end"], "to", b["actual"]["period_end"],
              a["scaled"], b["scaled"], sep="\n  ")


if __name__ == "__main__":
    main()
