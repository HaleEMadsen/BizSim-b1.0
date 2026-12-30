#!/usr/bin/env python3
"""Turn the smaller print of the 10-Qs and 10-Ks into assets/detail.js, for the spreadsheets.

    python3 tools/build_detail.py                 # download from data.sec.gov
    python3 tools/build_detail.py --facts-dir DIR # use saved CIK##########.json

assets/ledger.js has the main lines of 20 quarters. This adds the lines below them, and the
four quarters before the first day, so that there is something to compare with from the
start. Scaled the same way, in thousands of game dollars. No company names, as in the ledger.
"""
import argparse, json
from datetime import date, timedelta
from pathlib import Path
import build_histories as h
from build_ledger import POINTS, points

ROOT = Path(__file__).resolve().parent.parent
FLOWS = {
    "operations": h.TAGS["operating_cash_flow"],
    "investing": ["NetCashProvidedByUsedInInvestingActivities", "NetCashProvidedByUsedInInvestingActivitiesContinuingOperations"],
    "financing": ["NetCashProvidedByUsedInFinancingActivities", "NetCashProvidedByUsedInFinancingActivitiesContinuingOperations"],
    "shareBased": ["ShareBasedCompensation", "AllocatedShareBasedCompensationExpense"],
    "depreciation": ["DepreciationDepletionAndAmortization", "DepreciationAndAmortization", "Depreciation"],
    "capex": ["PaymentsToAcquirePropertyPlantAndEquipment"],
    "tax": ["IncomeTaxExpenseBenefit"],
    "rent": ["OperatingLeaseCost", "LeaseAndRentalExpense", "OperatingLeasesRentExpenseNet"],
}
MORE_POINTS = {
    "payroll": [["EmployeeRelatedLiabilitiesCurrent"]],
    "prepaid": [["PrepaidExpenseAndOtherAssetsCurrent", "PrepaidExpenseCurrent"]],
    "goodwill": [["Goodwill"]],
}
YEARLY = {"advertising": ["AdvertisingExpense"], "rent": FLOWS["rent"]}
# Headcounts before the first day, from the filings' text: they are not in the XBRL data.
BEFORE = json.loads((ROOT / "data" / "histories" / "before.json").read_text())


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--facts-dir")
    args = p.parse_args()
    POINTS.update(MORE_POINTS)
    out = {}
    for c in h.COMPANIES:
        gaap = h.load(c, args.facts_dir)["facts"]["us-gaap"]
        history = json.loads((h.OUT / f"{c['id']}.json").read_text())
        k = lambda v: None if v is None else round(v * history["scale"] / 1000)
        at = points(gaap)
        opening = date.fromisoformat(c["opening"])
        first = {}  # each tag by itself, so that the first with a figure for a period wins
        for tag in {t for tags in [*h.TAGS.values(), *FLOWS.values(), *YEARLY.values()] for t in tags}:
            for f in gaap.get(tag, {}).get("units", {}).get("USD", []):
                if "start" in f:
                    key = tag, f["start"], f["end"]
                    if key not in first or f["filed"] < first[key]["filed"]:
                        first[key] = f

        def flow(tags, end, q):
            start = lambda n: (h.shift(end, -n) + timedelta(1)).isoformat()
            for tag in tags:
                one = first.get((tag, start(1), end.isoformat()))
                if one:
                    return one["val"]
                ytd = first.get((tag, start(q), end.isoformat()))
                before = first.get((tag, start(q), h.shift(end, -1).isoformat()))
                if ytd and before:
                    return ytd["val"] - before["val"]
            return None

        quarters, missing = [], []
        head = {**c["headcount"], **BEFORE[c["id"]]["headcount"]}
        for n in range(-3, h.ROUNDS + 1):
            end, fq = h.shift(opening, n), (n - 1) % 4 + 1
            year_end = h.shift(opening, 4 * ((n + 3) // 4))
            row = {}
            for name, tags in FLOWS.items():
                row[name] = k(flow(tags, end, fq))
            year = lambda tags: next((first[t, (h.shift(year_end, -4) + timedelta(1)).isoformat(), year_end.isoformat()]["val"]
                                      for t in tags if (t, (h.shift(year_end, -4) + timedelta(1)).isoformat(), year_end.isoformat()) in first), None)
            if row["rent"] is None and year(YEARLY["rent"]):
                row["rent"] = k(year(YEARLY["rent"]) / 4)
            # Advertising is only given once a year. Spread it as the selling costs were spread.
            selling = [flow(h.TAGS["sales_marketing"], h.shift(year_end, -i), 4 - i) for i in range(4)]
            this = flow(h.TAGS["sales_marketing"], end, fq)
            row["advertising"] = k(year(YEARLY["advertising"]) * this / sum(selling)) if year(YEARLY["advertising"]) and all(selling) else None
            for name in MORE_POINTS:
                row[name] = k(at(name, end.isoformat()))
            if n < 1:  # the year before the first day needs its main lines too
                rev = flow(h.TAGS["revenue"], end, fq)
                gross, cost = flow(h.TAGS["gross_profit"], end, fq), flow(h.TAGS["cost_of_revenue"], end, fq)
                cost = cost if cost is not None else rev - gross
                lines = {"revenue": rev, "service": cost, "selling": this, "research": flow(h.TAGS["research_development"], end, fq),
                         "admin": flow(h.TAGS["general_admin"], end, fq), "operating": flow(h.TAGS["operating_income"], end, fq), "net": flow(h.TAGS["net_income"], end, fq)}
                row.update({m: k(v) for m, v in lines.items()})
                row["other"] = k(rev - cost - this - lines["research"] - lines["admin"] - lines["operating"])
                for name in ("cash", "securities", "receivables", "equipment", "assets", "payables", "deferred", "debt", "liabilities"):
                    row[name] = k(at(name, end.isoformat()))
                row["headcount"] = round(h.headcount(head, end)[0] * history["scale"])
            row = {"n": n, "end": end.isoformat(), **row}
            missing += [(n, m) for m, v in row.items() if v is None]
            quarters.append(row)
        out[c["id"]] = quarters
        print(c["id"], "missing:", missing)
        for q in quarters[:5]:
            print("  ", q)
    (ROOT / "assets" / "detail.js").write_text(
        "// Written by tools/build_detail.py. Do not edit by hand. Thousands of game dollars.\n"
        "// Quarters -3 to 20 of each history: 0 is the last one before the first day.\n"
        "globalThis.DETAIL = " + json.dumps(out, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    main()
