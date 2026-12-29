#!/usr/bin/env python3
"""Turn the company histories into assets/ledger.js, the figures the rounds play through.

    python3 tools/build_ledger.py                 # download from data.sec.gov
    python3 tools/build_ledger.py --facts-dir DIR # use saved CIK##########.json

Adds the balance sheet and the rest of the cash flow statement to what is in
data/histories, scaled the same way. Everything is in thousands of game dollars. The file
holds no company names: those are in src/epilogue.js, for the end of a run.
"""
import argparse, json
from datetime import date, timedelta
from pathlib import Path
import build_histories as h

ROOT = Path(__file__).resolve().parent.parent
# What a balance sheet line is called has changed over the years. The first tag with a
# figure for the date wins; a list of lists is added together.
POINTS = {
    "cash": [["CashAndCashEquivalentsAtCarryingValue", "CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents"]],
    "securities": [["AvailableForSaleSecuritiesDebtSecuritiesCurrent", "AvailableForSaleSecuritiesCurrent", "ShortTermInvestments"]],
    "receivables": [["AccountsReceivableNetCurrent"]],
    "equipment": [["PropertyPlantAndEquipmentNet"]],
    "assets": [["Assets"]],
    "payables": [["AccountsPayableCurrent"]],
    "deferred": [["ContractWithCustomerLiabilityCurrent", "DeferredRevenueCurrent"],
                 ["ContractWithCustomerLiabilityNoncurrent", "DeferredRevenueNoncurrent"]],
    "debt": [["ConvertibleLongTermNotesPayable", "LongTermDebtNoncurrent"], ["ConvertibleNotesPayableCurrent"]],
    "liabilities": [["Liabilities"]],
}
FLOWS = {
    "investing": ["NetCashProvidedByUsedInInvestingActivities"],
    "financing": ["NetCashProvidedByUsedInFinancingActivities"],
    "shareBased": ["ShareBasedCompensation"],
}


def points(gaap):
    first = {}
    for tag in {t for groups in POINTS.values() for g in groups for t in g}:
        for f in gaap.get(tag, {}).get("units", {}).get("USD", []):
            if "start" not in f and ((tag, f["end"]) not in first or f["filed"] < first[tag, f["end"]]["filed"]):
                first[tag, f["end"]] = f
    def at(name, end):
        total, found = 0, False
        for group in POINTS[name]:
            f = next((first[t, end] for t in group if (t, end) in first), None)
            if f:
                total, found = total + f["val"], True
        return total if found else None
    return at


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--facts-dir")
    args = p.parse_args()
    h.TAGS.update(FLOWS)
    out = {}
    for c in h.COMPANIES:
        gaap = h.load(c, args.facts_dir)["facts"]["us-gaap"]
        facts, at = h.Facts(gaap), points(gaap)
        history = json.loads((h.OUT / f"{c['id']}.json").read_text())
        scale = history["scale"]
        k = lambda v: None if v is None else round(v * scale / 1000)
        opening = date.fromisoformat(c["opening"])
        quarters, missing = [], []
        for r in history["rounds"]:
            end, n = r["actual"]["period_end"], r["round"]
            s = r["scaled"]
            q = {"end": end, "revenue": k(r["actual"]["revenue"]), "service": k(r["actual"]["cost_of_revenue"]),
                 "selling": k(r["actual"]["sales_marketing"]), "research": k(r["actual"]["research_development"]),
                 "admin": k(r["actual"]["general_admin"]), "other": k(r["actual"]["other_operating_costs"]),
                 "operating": k(r["actual"]["operating_income"]), "net": k(r["actual"]["net_income"]),
                 "operations": k(r["actual"]["operating_cash_flow"]), "yoy": r["ratios"]["revenue_growth_yoy"],
                 "headcount": s["headcount"]}
            for m in FLOWS:
                got = facts.quarter(m, date.fromisoformat(end), r["quarter"])
                q[m] = k(got[0]) if got else None
            for m in POINTS:
                q[m] = k(at(m, end))
            missing += [(n, m) for m in q if q[m] is None]
            quarters.append(q)
        before = [k(facts.quarter("revenue", h.shift(opening, n), (n - 1) % 4 + 1)[0]) for n in range(-3, 1)]
        start = {m: k(at(m, c["opening"])) for m in POINTS}
        out[c["id"]] = {"before": before, "opening": start, "quarters": quarters}
        print(c["id"], "missing:", missing, start)
        for q in quarters:
            print("  ", q["end"], *(f"{m}={q[m]}" for m in ("cash", "securities", "receivables", "deferred", "debt", "assets", "liabilities", "operations", "investing", "financing", "shareBased")))
    (ROOT / "assets" / "ledger.js").write_text(
        "// Written by tools/build_ledger.py. Do not edit by hand. Thousands of game dollars.\n"
        "globalThis.LEDGER = " + json.dumps(out, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    main()
