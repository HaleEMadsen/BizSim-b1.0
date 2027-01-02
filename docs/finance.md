# The finance career

Spoilers from here on. `src/finance.js` runs it. Months, marking, gossip, reviews and saving are shared with the CEO's
track, and so are the three companies. [How the five years work](rounds.md) covers those.

## The ladder

| Stage | When | What changes |
| --- | --- | --- |
| Finance Associate | From the start | You're told what to do, and taught how |
| FP&A Manager | From the end of year one | An analyst of your own for the small jobs, a meeting to run about once a year, and other people's numbers to collect |
| Deputy CFO | From quarter 14, hard to earn | A meeting to run every third quarter, and the deals |

Somebody who's never promoted still gets the work, but no analyst and no meetings. The career ends after 60 months (36 in a Normal game, 12 in a Quick one), with a
verdict in the CFO's words. Games that stopped after year one, when that was all there was, go on from month 13.

## The work

One large job a quarter, with three light quarters that have none, and one to three small ones round it: 14 or so in the first
year and about 9 a year after that. The first month has only small ones. A presentation, a meeting to run or a negotiation takes the place of a
small job. Where the table gives a choice, the one that wasn't drawn may come later.

| Quarter | Large job |
| --- | --- |
| 1 | Closing the books, or a thirteen-week cash forecast |
| 2 | A budget taken apart, or the cash forecast |
| 3 | Two investments compared, or a small company valued |
| 4 | Next year's plan, with three cases and a switch between them |
| 5, 10 | What each kind of customer costs to serve, and a price rise |
| 6, 12, 18 | How long customers stay, a hiring plan, and everybody's forecast corrected for its lean |
| 7 | The other one from quarter 3 |
| 8 | The company's budget round |
| 9 | Three statements that hold together |
| 13 | Two bank loans, and what each promises |
| 14 | A launch, all at once or in steps |
| 16 | A founder's two offers from investors |
| 17 | Buying another company |
| 20 | Buying a small business with your own money |

About 60% is management accounting and corporate finance, and the rest is financial accounting. It's what an owner would
want to know. `tests/finance.test.js` builds every sheet in every quarter and history that it can come up in, and checks
that the CFO's own version earns full marks.

One small job a year is a case about judging figures, in `src/library/cases.js`: the average that describes nobody, which account
deserves a call, what 150 claims say about thousands, what the hosting bill should be, and how much cash to keep by.

## The sheet

It's a small spreadsheet of our own, because Google's can't be shown inside another page. It takes the usual formulas,
copying, filling and undo. With Google connected, a button makes a real Google Sheet of it. After that, whatever is typed in
the game goes to Google a moment later, and changes made in Google come back when the player returns to the game or hands it in.

## Marking

Each sheet is checked for what can only be right or wrong: a figure, a sign, a period, whether it's built from formulas. The checks say
which area is wrong and never the right figure. The CFO, played by Claude, reads the sheet and the reasoning and gives up to
three things to look at again. The checks count for 65 to 70% of a large job.

Nothing gives the right answer away until the player has had a second go, or done without it, or the month has ended. The
second go starts from the first. What it gains counts for 60%.

Quill explains what things mean and why they matter. It's told never to give a figure, a formula or a choice, and it only
sees the sheet when the player shows it.

## The CFO

One of five temperaments, all willing to teach. One-on-ones come twice a month in the first quarter and monthly for the rest
of the year. In years two and three they come every other month, and then once a quarter: 35 in all. Each
has a short lesson, a question back, the player's own questions, and one line to keep. None is marked, and missing one costs a
little trust.

## Standing up

There's one presentation a year, sometimes two, on something a CFO would send an apprentice to explain. It's to the CFO and the
other heads, and the quarter it falls in has one small job fewer. Big news may bring a two-minute briefing: what happened, what it does to our
money, and what everybody should do about it. One-on-ones, incidents, meetings and the review are face to face, and can be spoken.

## The office

Five incidents in the first year and three in each later one. One in each year is only somebody being odd. The choices are marked, and the CFO
says what the lesson was. Most quarters end with Finance's own staff meeting, and every fourth with the board.

From the second year the CFO sends the player to agree terms about once a year: a late payer, the hosting bill, the lease, a small company
or another department's budget. After each promotion there's the player's own pay to talk about. The rules are the CEO's
career's, in `src/negotiation.js`, `src/chairing.js` and `src/analyst.js`. The analyst can't be given a spreadsheet.

## What it shares with the CEO's career, and what it leaves out

- **People from outside.** Eleven callers and visitors of the CFO's own, in `src/library/finance-outside.js`: a changed bank
  account, money at 3%, a baker with a profit and no cash. About four in a career, and never in a month with an incident.
- **Advice that comes back.** For 21 pieces of work, about half a dozen times in a career. For a spreadsheet, the choice is how
  well the sheet held together. Nothing is taken up before its mark is final, and never what was plainly wrong.
- **The way out.** The same three questions, and a reference from the CFO.
- **Smaller things.** The trade paper's questions, long emails with a line in them that matters, and at most two
  jobs that the CFO thinks up from what the player wrote.

It leaves out crises, power plays, dismissals and the harder trouble at work, because it's meant to be calmer. The CEO's blind spot
and reading the room belong to the CEO's career too.
