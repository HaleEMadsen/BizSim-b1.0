# BizSim-b1.0

Immersive RPG-style business simulator to learn business skills and strategic thinking in context.

You are the CEO's apprentice, at your own pace, for as long as you choose: Quick is one year and an afternoon, Normal is three years and about a week, and Long is five years and most of a month. The
CEO sends you what is really on their mind. You work it out, ask around, decide, and say why.
Some of it needs a spreadsheet: the company's workbooks and reports go back to the year before
you came, and in the version on claude.ai you can copy them to your own Google Drive, work on
them there, and hand the real file in. There are meetings, negotiations, surprises, reviews, perhaps a promotion, and a verdict that tells you
which real company you were in. [How the five years work](docs/rounds.md) (spoilers).

Or start as the CFO's apprentice instead: a Finance Associate with fewer jobs and harder ones. There are seventeen
large spreadsheet jobs in five years, from closing the books to buying a business of your own, and the CFO teaches you
across the desk the whole way. [How it works](docs/finance.md) (spoilers).

It all happens in a walkable office. You can explore the
lobby, executive office, conference room, break room and four departments. One of them
has a server room, and hides a storage closet. Every new game hires a different 46 colleagues, with characters,
politics, allies and enemies of their own. [How they work](docs/people.md) (spoilers).

## Play it

1. On this page, click the green **Code** button, then **Download ZIP**.
2. Unzip the download.
3. Double-click `index.html`. It opens in your browser; there is nothing to install.

Walk with **WASD** or the **arrow keys** (hold two for diagonals), hold **Shift** to
hurry, or click where you want to go. Walk into a doorway to change rooms. When a
small key floats over something (a seat, a chart, the coffee machine), press **Enter**.
Press **G** to greet whoever is nearest, and **E** to beg their pardon: after a bump, after
keeping somebody waiting, or before you break in on someone busy. Mean it, and don't wear it
out. If somebody has started on you and you haven't time, **E** excuses you, and nobody minds.
Press **C** to talk to them, or to answer someone who has spoken to you: type in the
bubble, **Enter** to say it, **Esc** to leave. Real conversation needs the version on
claude.ai; a downloaded copy only makes small talk, and marks your writing by rule.
Press **Enter** at your own desk to sit down at the computer, and **J** for your notebook. It's a desktop, with
an icon for each app; **Esc** goes back a step, and out of the chair from there.
**My money** is an app for your own pay: every paycheck with its taxes, what the job is worth in all, what you spend
and own, and where any job in the building would leave you in thirty years. Nothing at work depends on it. Press **O** to
ask the Oracle how you came across, or how you went about a piece of work. The game
saves itself after every month, every piece of work and every big event. There's no going
back to an earlier day. Press **K** to switch between careers, or
download a backup of them all. Click a save, there or on the title screen, and you're in it. You can resign there too, and go straight to the end. Run or hang about, and people notice.
When the fire alarm goes, leave everything and go out by the front door in the lobby.
**H** lists the keys, **P** pauses, **F** takes you to a room you've already been in, and **X**
closes whatever's open. The note in the top right corner, or **M**, turns the sound off and on.

Meetings, reviews, hard conversations, negotiations and presentations are held face to face.
In the version on claude.ai, in Chrome, Edge or the Claude desktop app, people speak aloud and
you can answer aloud: press **Space** to talk, and four seconds of silence end your turn.
**Voices**, in the corner of the room, changes who sounds like what, or turns them off. You can
always type instead. About once a year you give a presentation, with slides that you make in
Google Slides or PowerPoint. There **Space** starts and ends you, and the **left** and **right**
arrows change the slide. A downloaded copy shows slides from a PDF, and everything is typed.

## What's where

| Path | What it is |
| --- | --- |
| `index.html`, `src/style.css` | The page around the game |
| `src/game.js` | Drawing, controls, changing rooms, using furniture |
| `src/people.js` | Who works here: the org chart, traits and politics, rolled for each game |
| `src/relations.js` | Allies, enemies, gossip and who knows what about whom |
| `src/looks.js` | What each of them looks like |
| `src/nature.js`, `src/dealings.js` | What traits do to how people talk, write, meet and help, and who takes the credit afterwards |
| `src/staff.js` | What colleagues do: work, get up, take breaks, chat, meet, react to rank |
| `src/manners.js` | How they take to you: greetings, apologies, speaking first, and patience with loiterers and queues |
| `src/whispers.js`, `src/library/gossip.js` | Colleagues gossiping on a break, what you catch of it, and when they stop |
| `src/repute.js` | What people think and hear about you |
| `src/talk.js` | Conversations: what Claude is told about a character, and what comes of the answer |
| `src/run.js` | One playthrough: what lands on your desk and when, what becomes of it, saving |
| `src/library/` | The assignments, surprises, stories, world events, office dramas and glossary |
| `src/ledger.js`, `assets/ledger.js` | The three companies' figures, month by month. Made by `tools/build_ledger.py` |
| `src/papers.js`, `assets/detail.js` | Every closed quarter down to single accounts and customers. The real lines are made by `tools/build_detail.py` |
| `src/workbooks.js`, `src/reports.js`, `src/zip.js` | The spreadsheets, the heads' reports, and turning a workbook into an Excel file |
| `src/files.js`, `src/google.js` | The Files app, and the way to and from the player's Google Drive |
| `src/ceo.js`, `src/judge.js`, `src/career.js` | The CEO's temperament, marking, and trust and promotion |
| `src/knowhow.js`, `src/library/trades.js` | What each colleague knows from their job: the work, this month's figures, what we sell, and who does what |
| `src/knowledge.js`, `src/meetings.js` | Who knows what about the company, and the meetings |
| `src/finance.js`, `src/library/finance-work*.js`, `src/library/finance-office*.js`, `src/library/finance-outside.js`, `src/library/finance-ideas.js` | The finance career: what lands when, the one-on-ones, incidents, visitors and staff meetings, what came of the player's advice, the briefs, and the ideas under them |
| `src/finbooks*.js`, `src/bookmaker.js` | The eighteen large spreadsheet jobs: the workbook, how the CFO would build it, and how it's checked |
| `src/formula.js`, `src/sheet.js`, `src/sheets.js` | The spreadsheet inside the game: working out formulas, the grid, and tying it to a real Google Sheet |
| `src/financescenes.js` | The screens for one-on-ones and incidents |
| `src/library/concepts.js`, `src/recall.js` | The 39 ideas underneath the work, and how a missed one comes back in disguise |
| `src/mentoring.js`, `src/master.js` | The list of what to hand in, hints that fade as they're earned, and an excellent answer beside the player's |
| `src/library/asks.js`, `src/library/primers.js`, `src/library/primer-lessons.js` | What each assignment wants, said plainly, and a primer on the subject of each, with how it's done and what it means at this company |
| `src/pace.js`, `src/cues.js` | The three lengths of a game and what each holds, what a new game avoids because the last one had it, and the small hints of a quick game |
| `src/skills.js`, `src/skillspage.js` | The notebook's page on how the player is getting on, and what to study |
| `src/welcome.js`, `src/apps.js` | The first stretch: people on their best behaviour, and apps that turn up on the computer as they're needed |
| `src/scrapbook.js`, `src/scrapbookpage.js` | The scrapbook on the computer: best calls, worst blunders, habits and key moments, and only what the player has been told |
| `src/tells.js`, `src/routines.js`, `src/smalltalk.js` | The movements before the words, daily habits and what it means when they break, and small talk that remembers. Their lists are in `src/library/` |
| `src/intent.js`, `src/waiting.js`, `src/interruptions.js`, `src/clashes.js`, `src/frictionpage.js` | The small frictions of a day: a boss who wasn't clear, a figure that somebody else has, a colleague who only wants a second, and two meetings at once. Their words are in `src/library/friction.js` |
| `src/occasions.js`, `src/festoons.js` | What's going on in the office this month, and how it's drawn: bunting, balloons, pizza at the end of a quarter. The list is in `src/library/occasions.js` |
| `src/almanac.js`, `src/decor.js` | How the office ages: seasons, birthdays, empty desks, good years, and the player's own desk |
| `src/takeaway.js` | One thing to keep and one to fix, for anything marked |
| `src/quill.js`, `src/skim.js`, `src/places.js` | Quill's threads, skipping what has been read, and the panels on H and F |
| `src/desk.js`, `src/helper.js`, `src/notebook.js` | The computer, Quill the assistant, and the notebook |
| `src/icons.js` | The app icons and the farm behind them, drawn in code |
| `src/wallet.js`, `src/walletpage.js` | The player's own money, and the app that shows it |
| `src/library/moneyrules.js` | Real federal tax rules and S&P 500 months for 2015 to 2023, and rough costs of living by city. State taxes use 2019's rules throughout |
| `src/library/salaries.js` | What every job pays, from published 2018 figures for firms like this one. Bonuses and shares are guesses |
| `src/hard.js`, `src/library/hard.js`, `src/library/tempers.js` | Hard conversations, and how people take them |
| `src/trouble.js`, `src/library/trouble.js` | Accusations, quarrels, pressure from above, and the week after a firing |
| `src/trail.js`, `src/trailpage.js` | What the player has in writing, and what they've promised |
| `src/analyst.js`, `src/analystpage.js` | The Chief of Staff's analyst |
| `src/confidence.js` | How sure the player says they are, and what that's worth |
| `src/stage.js` | The screen for talking face to face: who speaks, how they look at you, and your turn to answer, by voice or by hand |
| `src/rooms.js`, `src/bust.js` | The rooms as seen from your own chair, and the people in them, close up |
| `src/speech.js` | Voices: which of Claude's four suits whom, and hearing the player |
| `src/podium.js`, `src/library/capstones.js` | Presentations and briefings: when they come, the questions, the marks |
| `src/podiumpage.js`, `src/speaking.js`, `src/deck.js` | Their page on the computer, the front of the room, and reading the player's slides |
| `assets/pdf/` | [pdf.js](https://mozilla.github.io/pdf.js/) 3.11.174, which draws the slides. Apache licence, included |
| `src/replay.js` | Arguing a decision again after the verdict |
| `src/debrief.js`, `src/debriefpage.js` | The sealed file, with everything that was hidden, and questions to the Oracle once a run is over |
| `src/buzz.js` | The talk of the office: big news that anybody may bring up |
| `src/journal.js`, `src/vantage.js`, `src/oracle.js`, `src/shrine.js` | What a bystander would have seen you do, what you had to go on, what the Oracle makes of it, and its panel |
| `src/library/negotiations.js`, `src/negotiation.js` | The negotiations, and the rules of the table: hidden limits, offers, bluffs, patience and marks |
| `src/parley.js`, `src/bargain.js`, `src/haggle.js` | When negotiations come up and what follows from them, their pages on the computer, and the table itself |
| `src/chairing.js`, `src/library/agendas.js` | The meetings the player runs, and what comes of them |
| `src/blindspot.js`, `src/library/flaws.js` | The CEO's one real weakness, its signs, and being told about it |
| `src/sitdown.js`, `src/lessons.js` | The yearly review across the CEO's desk, and the player's own three rules |
| `src/sittings.js` | The screens for those three |
| `src/pacing.js` | One limit on drama, shared by everything that makes any |
| `src/crisis.js`, `src/library/crises.js`, `src/warroom.js` | Breaches, outages and hostile stories: the rules, the cases, and the file they're run from |
| `src/sidelined.js`, `src/library/sidelining.js`, `src/quietly.js` | Managing somebody out, and being managed out: the rules, the cases and signs, and the pages on the computer |
| `src/numbers.js`, `src/library/numbers.js` | Doubtful figures that colleagues argue from, in conversation and in meetings, and the notebook's page of questions to ask of one |
| `src/library/cases.js` | One case a year in each career, where the player decides what the figures show |
| `src/reading.js`, `src/library/undercurrents.js`, `src/privately.js` | What goes on under a meeting, the CEO's private question about it, and the talk at the door |
| `src/ambitions.js`, `src/library/ambitions.js` | What the heads of department are really after, how far they'd go for it, and what the player can do about it |
| `src/aftermath.js`, `src/wondering.js` | Advice that comes back quarters later with its reasons, and the pages for that and for the player's suspicions |
| `src/inbox.js`, `src/library/inbox.js`, `src/inboxpage.js` | The inbox: small things that turn up in it, folders, search and answers |
| `src/outside.js`, `src/library/outside.js`, `src/library/trade.js` | Telephone calls, visitors and the trade paper |
| `src/library/odds.js` | How often anything unplanned happens. Change the numbers here to make the office calmer or odder |
| `src/turnover.js`, `src/library/turnover.js` | Who leaves and who has the desk afterwards: new bosses, promotions from the team, desks that stand empty |
| `src/lapses.js`, `src/library/lapses.js` | The rare temper, and the manager who pays the wrong sort of attention: who it is, what the player can do, and what comes of it months later |
| `src/tokens.js`, `src/library/tokens.js` | The small political thing on a desk, the gossip about it,, and the boss who has it taken down |
| `src/happenings.js`, `src/library/happenings.js` | Odd things that nobody planned, and when the fire alarm goes |
| `src/disaster.js`, `src/library/disaster.js` | The one career in fifteen that a flood, a storm or a roof nearly finishes |
| `src/unplannedscenes.js`, `src/critters.js` | The scenes for those, and drawing what has got into the building |
| `src/exit.js`, `src/outsidescenes.js` | The exit interview and the reference, and the scenes for them and for visitors |
| `src/scenes.js`, `src/verdict.js`, `src/epilogue.js` | Month cards, meetings, reviews and the ending |
| `src/store.js`, `src/saves.js` | Keeping careers, the backup file, and the page that lists them |
| `src/dom.js`, `src/rng.js` | Page-building and charts, and repeatable dice |
| `src/title.js` | The title screen and the choices that start a game |
| `src/chat.js` | The bubble you talk in |
| `src/remarks.js` | Several hundred things they say about it, by temperament |
| `src/printing.js` | The office printers: queues, jams and rushes |
| `src/desks.js` | Papers, cups and clutter on each desk, which build up according to the job |
| `src/scenery.js` | The fire, the lobby clock, the sky outside and the printers |
| `src/theme.js` | The music on the title screen |
| `src/motifs.js` | Each room's own music, and the two figures that every room shares |
| `src/offices.js` | What a department head leaves round their desk and does to the music |
| `src/sound.js` | The music, room noise, voices and effects, all generated; no audio files |
| `src/earshot.js` | What you overhear: doors, the break room appliances, stray keyboards and telephones, and distant conversations, by how near they are |
| `src/company.js` | The company's figures. Game events should change them here, and every board follows |
| `src/boards.js` | The pages you can read on boards, cabinets and shelves |
| `src/curios.js` | The furniture that repays a closer look, and the furniture that doesn't |
| `src/orgchart.js` | The org chart in the lobby |
| `src/orgplan.js` | How the org chart changes with headcount, from 30 people to 200. For the rounds to use, never shown to the player |
| `src/furniture.js` | Seats, appliances and curiosities, and what they say |
| `src/world.js` | Obstacles, doorways, walking and route-finding |
| `assets/` | The room and character art, made by the scripts below |
| `tools/art/rooms.py` | The layout of each room: edit this to move furniture |
| `tools/art/kit.py` | The palette, furniture and characters the rooms are drawn from |
| `tests/` | Checks that doorways work, nothing blocks the way and everyone has a desk |

After changing the art, redraw it with `python3 tools/art/build.py` (needs Python and
[Pillow](https://pypi.org/project/pillow/)). Run the checks with `node --test`.
