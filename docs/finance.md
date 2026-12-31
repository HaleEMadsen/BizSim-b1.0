# The finance career

Spoilers from here on. `src/finance.js` runs it. Months, marking, gossip, reviews and saving are shared with the CEO's
track, and so are the three companies. [How the five years work](rounds.md) covers those.

## The ladder

| Stage | When | Built |
| --- | --- | --- |
| Finance Associate | From the start | Yes, one year |
| FP&A Manager | From the end of year one | No |
| Deputy CFO | Late, hard to earn, and some careers end without it | No |

After month 12 the run stops in the phase called "paused". Its save is kept, and later stages go on from it.

## The work

One large job a quarter, and two or three small ones round it: about 14 a year, against the CEO's 25 or so. The first month
has only small ones.

| Quarter | Large job |
| --- | --- |
| 1 | Closing the books, or a thirteen-week cash forecast |
| 2 | A budget taken apart, or the cash forecast |
| 3 | Two investments compared, or a small company valued |
| 4 | Next year's plan, with three cases and a switch between them |

About 60% is management accounting and corporate finance, and the rest is financial accounting. It's what an owner would
want to know. `tests/finance.test.js` builds every sheet in every quarter and history that it can come up in, and checks
that the CFO's own version earns full marks.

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

One of five temperaments, all willing to teach. One-on-ones come twice a month in the first quarter and monthly after that, 15 in all. Each
has a short lesson, a question back, the player's own questions, and one line to keep. None is marked, and missing one costs a
little trust.

## Standing up

There's one presentation in the year, sometimes two, on something a CFO would send an apprentice to explain. It's to the CFO and the
other heads, and the quarter it falls in has one small job fewer. Big news may bring a two-minute briefing: what happened, what it does to our
money, and what everybody should do about it. One-on-ones, incidents, meetings and the review are face to face, and can be spoken.

## The office

Five incidents in the year, one of them only somebody being odd. The choices are marked, and the CFO says what the
lesson was. Quarters 1 to 3 end with Finance's own staff meeting, and quarter 4 with the board.
