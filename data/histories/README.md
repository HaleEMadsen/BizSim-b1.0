# Company histories

Three real companies, 20 consecutive quarters each, one quarter per game round.

| File | Company | Quarters |
| --- | --- | --- |
| `winner.json` | HubSpot | Jan 2015 to Dec 2019 |
| `plodder.json` | Box | Feb 2016 to Jan 2021 |
| `cautionary-tale.json` | LivePerson | Jan 2019 to Dec 2023 |

Rebuild with `python3 tools/build_histories.py`. It stops if any company lacks 20
consecutive quarters, or if four quarters do not add up to the annual figure.

Each round has:

- `scaled`: dollars and headcount for the 46-person company. Use these in the game.
- `ratios`: growth, margins and spending mix, as fractions of revenue. Identical to the real company's.
- `actual`: the real figures in US dollars.
- `derived`: figures calculated from cumulative or annual totals, because that quarter was not tagged on its own.
- `filings`: SEC accession numbers the figures came from.

The real name is only under `reveal`. `actual` also gives the game away, so do not
send either to the player before the end of a run.

## Limits

- One constant scales each company, so headcount grows as it really did. The company
  has 46 people just before round 1 and ends with 198 (winner), 65 (plodder) or 46
  (cautionary tale, after a peak of 74).
- Headcount is from secondary sites, listed under `headcount_sources`, not checked
  against the 10-Ks. `headcount_estimated` marks quarters filled in on a straight line.
- `other_operating_costs` is what is left after the named costs, such as amortization,
  restructuring and impairments. It can be negative when a gain was booked there.
- Figures are as first reported, so later restatements are not included.
- LivePerson's 2022 quarterly operating losses add up to $942k more than its annual
  figure, because its second-quarter filing disagrees with itself.
