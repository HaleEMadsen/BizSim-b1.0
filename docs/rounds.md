# How the five years work

This describes a Long game. A Normal one is the first three years of it, with about half the work, and a Quick one is a single year of
about eight jobs, for seeing what there is. Quick is sure to have one negotiation, one presentation, a drama that may come any time but the first quarter, and a visit to the
Oracle after the first real conversation. In Quick every app is there from the first day, people warm up four times as fast, and now and
then a line over the office points out something that the player hasn't tried. All of that is in `src/pace.js` and `src/cues.js`.

A new game avoids what earlier ones set, the latest most of all. Between one Quick or Normal game and the next, well under half comes
again (`tests/pace.test.js` checks it). The CEO's Long game repeats about a quarter. The CFO's repeats about seven tenths, because it uses nearly all the
large spreadsheets there are, every time. Their figures are always new.

Spoilers from here on, including which real companies the histories come from.

A run is 20 quarters of three months. Nothing is on a clock except the surprises, so a quarter
takes as long as the player likes; it's written to take about half an hour.

## What never changes, and what does

| The same every time | Different every time |
| --- | --- |
| The company's results in each of the three histories, unless there's a disaster | Who works there, what they're like, and who leaves |
| The world events, on their real dates | The CEO's temperament, one of six |
| The 20 big decisions of each history | Which general assignments come up, and when |
| What each decision led to | Surprises, office dramas, odd things, what you're asked in meetings |

In apprentice mode nothing the player does changes the company. It changes the player's marks,
the CEO's trust, and what people think of them. The page says so at the end.

## A month

1. A card with the date, the news and who has come and gone.
2. Work arrives by post. Do it at the computer, in any order. Heads of department have views on
   it, and asking them adds up to 4 points and shows both sides.
3. Perhaps a surprise: four to six minutes to find out what's going on and report back.
4. "Call it a month" on the calendar. Whatever was due and isn't done counts as not handed in.

Every third month ends in a meeting, and every twelfth in a bigger one with three directors.
The player can ask two questions, and is always asked one.

## Assignments

There are 60 story decisions (20 for each history), 151 general assignments and 31 surprises.
A quarter has one story, two to six general ones and, usually, one surprise. A general assignment
is picked by how well it suits the company's position that month, by what has been set lately,
and by what earlier runs have used. Two runs of the same history share just under half of their
general assignments. Two different histories share fewer.

Each has some of: sums, a choice, an order, a split of 100 points, a page with mistakes to find,
and a few sentences of reasoning. Sums and choices are marked by rule. Claude Sonnet marks the
reasoning against what the CEO would look for; without Claude, the words are checked for the
same points and the page says that it's only that.

`tests/library.test.js` checks that the best choice can't be told by its length. It could, once.

Ten of them are quarrels over figures: two departments give different numbers for what sounds like the
same thing. Usually both are right and count something different. Somebody junior on each side knows
how it's counted, and the notebook says who. There is never more than one in a quarter.

Some assignments ask how sure the player is, or what they're assuming. Which ones do is written down in
`src/confidence.js`, with how much could have been known: some have an answer on the page, some need
judgement, and some nobody could be certain of. Being right counts, and so does being no surer than the
question allows. On a murky one, humility earns more than a lucky certainty. It moves the mark by up to 7 points.
The record shows how sure they were against how often they were right.

Before the yearly meeting the CEO asks what the board will want to know. The player answers three of six likely
questions. The board asks three, of which some were on the list.

## Making it stick

- **Old lessons in disguise.** `src/library/concepts.js` names 39 ideas and says which assignments turn on them, whatever
  they seem to be about. An idea counts as missed under 60, by first-year standards. Three quarters later (two, if it's missed again) an assignment that turns
  on it takes the place of an ordinary one, from another subject if possible, and never more than one a quarter. Nothing says so until it's marked.
  Right twice, in different quarters, and it's settled. Story decisions and surprises count too, though they come when they come.
- **What to hand in.** Under every note from the boss is a plain list of what to work out, choose and write. The page puts it together from the
  assignment, and `src/library/asks.js` has the parts that need saying in words.
- **A primer on the subject.** What it is, why it matters to somebody running a business, who does it, and where it's learned. Each finance job
  has its own, and the rest go by the idea underneath. It comes before anything else on the page, and adds how the thing is done, in two to four steps,
  and what it has to do with this company, in its latest figures. It stays open until they've scored 75 on the subject, and is folded up after that. They're in `src/library/primers.js` and `src/library/primer-lessons.js`.
- **Mentors who back off.** In a subject that's new, whoever knows it best adds a hint, until a few pieces have gone well. It goes by subject and
  by marks, not by the calendar, and poor work brings the hints back.
- **An excellent answer.** Once work is marked, a button has Claude write what an excellent apprentice would have handed in, with the same figures,
  and say where the two part. It's written once and kept.
- **Harder marking.** From the second year, good written reasoning earns 3 points less each year, and 3 less for each promotion: an 85 in the first year is a 70
  from a Chief of Staff in the fourth. The best and the worst lose less. Sums and choices are marked as ever. The page shows both marks. The
  numbers are `bar` in `src/career.js` and `harden` in `src/judge.js`.
- **How you're getting on**, in the notebook (J). By subject and by kind of thinking, what's improving or stuck and which work shows it,
  the lessons still owed, and up to three things to read, tied to the CLEP exams with Management first. All of it is by first-year standards.
- **The scrapbook**, on the computer. Up to five best calls (75 and over) and five worst blunders (under 55, or never handed in),
  with a line of what was said and a way back to the work. Then how sums, choices and reasoning have changed, what the boss said of the player's own rules,
  and the key moments. It fills itself, and only with what the player has already been told. See `src/scrapbook.js`.

## Hard conversations

There are 13, about seven in a full run, in months that `src/pacing.js` deals out along with every other drama. The first is
always to sit in on: the CEO, HR, Customer Success or somebody's own boss does the talking, and in the end the person
turns to the player and says something that needs an answer. From the second level the player may be asked to hold
one. The decision is made and never changes. What's marked is how it was said.

How people take it follows from their character (`src/library/tempers.js`). There are nine ways. The highly strung,
disagreeable and careless may say wild things. The highly strung and careful ask for it in writing and mention a lawyer.
Others bargain, cry, go cold, ask why, threaten to talk, or are gracious. No slurs, violence or threats of harm.
Whoever is let go leaves at the end of the month, and a talk that went badly becomes the talk of the office.

## Small frictions

None of these is a drama, and none falls on the same piece of work as another.

- **Half an instruction.** Some small assignments arrive as a vague line or two. The brief stays hidden until the
  player asks what it's for, or says back what they think is wanted. The first try can earn full marks and the second fewer;
  after two the boss writes it all out anyway. The mark counts under Communication, or Judgement in the finance career.
  How often it happens depends on the boss's style and how organised they are. So does whether they notice by themselves,
  after four to ten minutes. If they do, it isn't marked. Two months apart at least, nine in a career at most.
- **A figure that somebody else has.** The brief has a hole in it. The careless forget to send it; the others take a few
  minutes. A reminder may work, saying why and by when works better, and copying the boss in always works and is remembered.
  Going to see them works too, unless they can't stand the player. If it still isn't there at the end of the month, the
  work moves on a month. Trust drops a little only if the player never chased it. Five in a career at most.
- **"Got a sec?"** In rather more than half of all months, somebody comes by while the computer is open. Who it is and what they want come from
  their traits: the chatty have a story, the nervous a worry, gossips have gossip, the disorganised want a favour, and the organised may know
  something useful. Nothing is marked. It moves their regard. Of those told "ten minutes", the outgoing come back. The shy
  don't, and write later, unless the player goes to see them that month.
- **Two meetings at once.** Rare: nine months apart at least, four in a career at most, and never in a month with
  anything bigger in it. The player chooses which to miss and how to say so. The mark counts under Management, or Judgement.

What's going on in the office (`occasions.js`) changes nothing in the marks. About every other month has something: bunting after a
record quarter, a bake sale, the World Cup when there really was one, pizza and a dark office late in a quarter's last month. There's a notice about it in
the lobby, and people talk about it. While the company is cutting jobs, there's hardly any.

## Trouble, and what's in writing

`src/trouble.js` runs it, `src/library/trouble.js` holds the cases, and `src/trail.js` keeps the notes and promises.
All of it comes in the months that `src/pacing.js` deals out.

- **Moments.** Something odd happens at the start of a month: an accusation in the corridor, or a senior who says that there's
  no need to write this down. The player answers, and may put it in writing. About two in three come back one to three
  months later as a complaint or a scandal, and the lawyer asks four questions. A dated note with facts in it nearly always
  settles it. An insult in a note is read aloud. With no note it's word against word. An innocent player is found at fault only
  with nothing or worse on paper, a poor interview, and bad luck. `tests/trouble.test.js` holds this to those odds.
- **Two sides.** Two people, two stories, one bystander, and somebody who knows and won't say. The CEO wants advice. What had
  happened comes out three to nine months later, if whoever knows likes the player or is honest, or on leaving. Otherwise the
  verdict tells.
- **Pressure.** A head of department wants a number tidied before the board sees it. Comply, refuse, stall or report. Each has a
  price, and a line in writing changes most of them.
- **Afterwards.** When somebody is let go, the player writes the message to the staff. A bad one costs a second resignation
  and a poor review of the company.

A note is kept, sent to the person as an email, or written as a real Google Doc, which is read when the lawyer asks for it.
Notes can't be changed afterwards. Promises are noticed in conversation ("I'll find out about..."), and so is making good on
them. One that's forgotten costs regard, and that person stops helping until it's put right.

## Crises

`src/crisis.js` runs them and `src/library/crises.js` holds the twelve: breaches, outages and hostile stories. A career
has one to four, never before quarter 3. A third of them are small, and blowing those up is a mistake too.

It moves when the player does, but a clock inside the story counts every step. Facts come in from people who have checked,
think so, or heard it from somebody, and at least one is always false. Asking whoever could settle it takes minutes, and
walking over is cheaper than ringing. The player says what to do first, then sorts each fact into "we know", "we're still
checking" and "keep it in here", and writes the CEO's statement. Something false that was stated as certain comes back
later. In between come one or two turns drawn afresh, such as a lawyer who wants silence, or a reporter who hangs up after 75
seconds. The mark is 46% the statement (truth, words and speed), 16% the first move, 18% what is changed afterwards, and the
rest what came between. The month can't end while one is going on.

## Managing people out

`src/sidelined.js`. **Somebody else:** once or twice, between quarters 5 and 17, a head asks the player privately to help
ease somebody out. There's always a reason that the letter leaves out, and three people who may give it away. Going along, an
open process, a warning and going to the CEO are each the wisest in some case and foolish in another. It ends months later.

**The player:** possible from quarter 6 to 17, once at most. It takes a long slump (trust under 40, poor work and a poor
impression) or a rival head who dislikes them, isn't too honest, and has cause to feel threatened. Even then it's a chance of
a few percent a quarter. Signs come for at least five months. Good work, friends among the heads and a word with the CEO turn
it round; notes and patience help at the end; accusations make it worse. In simulated careers nobody with good or decent
marks lost the job over it, and about two in three of the hopeless did. Everybody gets a sign or two that means nothing.

## Reading the room

`src/reading.js`. In about a third of the quarterly meetings, two or three lines have something going on underneath, or look
as if they had. The CEO then asks the player privately who held the power and who was keeping something back. Nothing is said
about whether it was right until two to four months later, when what people did shows it. What the player said can get out:
that depends on the CEO's gossip and integrity, on harsh words, and on who might have been listening. The thin-skinned never
forgive it. The honest sometimes thank you.

## The analyst

Only the Chief of Staff has one. The player briefs them on an assignment, waits a minute or two, and gets a draft with
mistakes in it or without. That depends on how able and careful they are, on the brief (what for, what's wanted,
where to look, what to watch for, what to do when stuck) and on what they've been taught. Whether they own up to doubts depends
on their honesty. A draft can go back once. The mark is the player's. Afterwards the page shows what was caught and
missed, and the player chooses whether to teach, credit, blame or say nothing.

## Resigning, and the debrief

Resign from the saved games panel (K), at any point in either career. It ends the run where it stands, as being
fired does: `state.phase` is "resigned", there's no exit interview, and the last page comes at once.

The last page now opens the sealed file (`src/debrief.js`). It holds what the boss was like and thought, the office dramas,
which signs against the player were meant, what was said behind their back, the truth under the meetings, every
negotiation's envelope, half answers, and all nine traits, politics, allies and enemies of everybody still there.

Then the Oracle takes questions. During a run it knows only what a bystander saw. Now it's given the file, the
whole record, the player's own words and the real company, and may say all of it. Work that a question names is sent in
full. Without Claude it reads out the lines of the file that match. The questions and answers are saved with the
career, which can be kept from the last page or cleared by playing again.

## A decision taken again

At the end of the verdict there's one closed line. Open it, and the player can pick a big decision and argue for the road
not taken. The Oracle judges the case. It changes nothing.

## Negotiations

About every second quarter from the second, something has to be haggled over: a star with another offer, a
customer who wants 30% off, the landlord, a supplier, somebody who says we owe them. There are 15, and each promotion brings one more,
about the player's own pay. They take the place of an ordinary assignment. Only a star who may leave counts as a drama in `src/pacing.js`.

Everything is settled before anybody sits down. The CEO sets a limit. The other side has a figure they won't go past, a
fallback, two bluffs, and one thing they want besides money, picked from three. In about 60 of 100 the figure alone can
do it; in 26 only a trade can; in 14 nothing can, and leaving is right. Two colleagues know part of it.

Words are free, and only a formal offer binds. How fast they give ground depends on the player's own steps, good reasons, a bluff politely
questioned, and their character; patience runs out. They can't be talked past their figure, whoever plays them. Claude Haiku gives them their
words and says whether a reason was good or a remark rude; if it names a better figure than it was given, a written line takes its place.

The mark is 55% the deal, measured against the best there was, 20% conduct and 25% how well the player explains it to the
CEO. If the result was bad but conduct and account were good, up to half the gap to 72 is forgiven, and so is much of the blame. Breaking the limit binds the company
and costs trust. A star who isn't kept leaves the next month. The company's results don't move.

Afterwards the envelope is opened. It's the one time that the Oracle is told what somebody kept back. It gets the plan, the whole talk,
the envelope, what the player says they were thinking, and how earlier negotiations went. Any negotiation can be had again for practice, with new figures.

## Meetings you run

Never as Apprentice, once as Associate, and about every second quarter as Chief of Staff, in a month with no drama in
it. There are eight occasions in `src/library/agendas.js`. The player picks the agenda and who comes, then has 45 minutes, spent
line by line. Who rambles, clashes, nods along, wanders off or sulks follows from their traits and feuds, and one person knows something
they won't say unless asked. An item counts as settled when there's a decision, a named owner and a date.

A month or two later it comes back. The able and careful have done it. Others forgot, or never understood that it
was theirs, above all if they weren't told by name or no note went round. Some of them blame the player to the CEO. The player can
send the note as evidence, own the mistake, or deny it, and is believed according to what's in writing.

## Presentations

About once a year, in the second or third quarter, the CEO asks for a presentation to the heads
of department: usually one a year, now and then two or none. It is due by the end of the next
month, counts as much as anything in the game, and takes the place of an ordinary assignment.
The brief names three ideas from the glossary that you must use and be able to explain. They
are drawn from those you've already met, and whatever you couldn't explain last time is likely
to come back.

You can make the slides in Google Slides, starting from the game, or bring a PowerPoint or a PDF.
The game fetches them again just before you go in, shows them on the wall, and sends the first
eight to Claude as pictures. You can rehearse first, in an empty room, for notes and no marks.

Afterwards three heads each ask something: one wants an idea explained from memory, one goes for
the weakest step in the argument, and one wants a figure or a consequence. The mark is 55 for the
argument, 25 for command of the material, 10 for the slides, and 5 each for clarity and brevity.
How you said it is written up separately: length, pace, padding, a passage said more briefly, and
how it compares with last time. Words that a microphone misheard don't count.

A surprise or big news may change what's wanted while you're still preparing. A surprise can also
mean a briefing the same month: two minutes, no slides, two questions. See `src/podium.js`.

## The CEO's blind spot

Each CEO has one real weakness out of eight (`src/library/flaws.js`), and temperament makes some likelier: dodging conflict, falling
for charm, favourites, chasing the new, pride, meddling, shooting the bearer of bad news, promising too much. Up to five
signs of it turn up over the run, in the CEO's emails and in what others say. The notebook doesn't say what they add up to.

At any time the player can ask for a private word. How it goes depends on the CEO's temperament, the trust between them, proof, tact and
timing: a mentor can be told almost anything, a hawk wants evidence, a showman wants it gently. It may mend the fault, sink
in slowly, or cost trust and three to six cold months. Saying it in front of others is far worse. It never costs the job. The verdict says what it was.

## Your review, and your own rules

At the end of each year the CEO has the player sit down at the desk. They ask how the player thinks it went, give their
view, and hear an answer. Then the player writes three rules for the year to come.

A year later each rule is checked against what happened (asking first, handing in on time, keeping promises, candour, and so on). The CEO quotes one back,
for the player or against, and trust moves by up to 3. A rule that nobody could ever break counts for nothing, and the CEO
says so. At the verdict the rules move the final standing by up to 4 of 100.

## Papers, and Google

Under Files on the computer there is a finance pack (statements, headcount, and every account by month,
with its budget and the odd note) and a customer workbook (revenue by month, the 90 largest customers, the
funnel). Both begin a year before the first day, grow as quarters close, and never look ahead. When a
quarter closes the CFO writes a report on it, and the other three heads take turns to write one too. In every third
report from the CFO one figure is wrong: two digits of what was spent on selling have changed places.

`src/library/paperwork.js` holds the assignments that need them, about one a quarter. In two the player has to build
a sheet (a budget, a cash forecast), and in one a document. A sheet is checked by rule (does it add up, does
it roll forward, are there formulas) and Claude reads it as well.

On claude.ai the player can copy any of it to Google. Everything goes in one folder, "BizSim Game Files", in
their own Drive. The game calls four things: find the folder, make a file, read a sheet, read a document. It
only opens files it made. A file is read once, when it's handed in, and the save keeps its name, its address and its first 400
characters. Elsewhere the same pages open in the game, save as Excel files, and are handed in by pasting the cells.

## Trust, promotion, warnings

Trust starts around 45 and moves by a few points per piece of work, more for work that matters,
and faster down than up. There are two promotions at most:

| | Not before | Trust | Average of the last 14 | Then |
| --- | --- | --- | --- | --- |
| Associate to the CEO | quarter 5 | 63 | 68, a little more under a strict CEO | Some harder, more private assignments |
| Chief of Staff | quarter 12, and 6 after the first | 76 | 76, likewise | More of them |

A warning in the last year rules it out. Everyone hears of a promotion. Friends are pleased,
and team leads who are short on kindness resent it.

Nobody is dismissed for poor work. A warning is for leaving at least 60% of a quarter undone
(or handing in nonsense), and the third such quarter ends the run. Harassment and abuse end it
through HR, as described in [people.md](people.md).

## What people know

`src/knowledge.js` gives everyone only what they could have learned: from their job, their
team, what they overheard, or gossip, which loses detail with each step. The CFO knows the cash;
an engineer doesn't. One of about fifteen office dramas may be running in the background. Somebody honest
who likes the player may, once a quarter, take them aside with something useful.

## Quill

The assistant on the computer. Basic is Claude Haiku and Advanced is Claude Sonnet. It is a
candid realist with a respect for rank and old-fashioned manners, and not a party man. It knows
the org chart and how a subscription business makes money, and nothing else about the company.
When something is missing it hints at what kind of thing, and says why it matters. It explains
the cause behind its advice, and teaches the method instead of handing over the answer. It can
look at pictures: up to three at a time, pasted, dropped in or picked.

## What the others are after

From the third month each head of department wants something: a bigger team, the credit, the CEO's
job, a budget kept whole, bad news kept quiet, jobs for friends, a bonus, and so on. Integrity
decides how they go about it, give or take nine points: at 58 and over they say so and ask, from 36
they arrange it, and below that they cheat. Careful people leave fewer witnesses, and able ones move
faster. Each wants one thing at a time, and nothing is repeated in a career.

The player is never told. An email may be a little too reasonable, and a small favour may be asked,
at most four in a career. Whoever opens "What does Hector really want?" on a person's page can then
ask colleagues about it, who answer if they trust the player or like to talk, and who may mention
that they were asked. What they say collects there. A suspicion can go to the person, the CEO or the
lawyer. The CEO wants two witnesses for a cheat. To accuse somebody honest costs trust. The verdict
says what everybody had been up to.

## Advice that comes back

The CEO acts on some of what's handed in: about half of the good answers and a few of the poor ones,
never more than one a quarter or nine in a career. Four to ten months later the player hears how it
went and why. The choice, the reasoning, who carried it out, whether anybody was asked and plain
luck each count, so a sound decision can fail and a weak one can work, and the player is told which
it was. It moves trust a little. It isn't marked again, and the company's figures don't change.

## The computer fills up

It starts with Inbox, Work, Calendar, People and Quill (`src/apps.js`). The others come when there's a use for them, or
at the latest like this: Files, In writing and My money in the second month; The books, Customers, World news and the Glossary in
the third. My record comes with the first mark and Slides with the first presentation, and the Scrapbook as soon as there's
something in it. IT sends one letter a month
about them, and an icon says "New" until it's opened. Following a link to an app brings it at once. Careers begun before this have them all.

## The inbox

Folders, search, stars, Sent, and a bin. About one silly message a month goes under Other and
doesn't count as new. Once or twice there's one from somebody who isn't who they say, or a long one
with a line in it that matters. What nobody needs is thrown out first when there's too much.

## People from outside

From the second quarter, about four times in a career and never in a month with a drama in it, the
CEO is on the telephone and the player hears one end of it, or somebody has come in person. A call
ends in a choice and a visit in a spoken answer. Each is marked like a small piece of work.

The trade paper has something on our own industry about once in three or four months, under World
news. Its firms are invented. Four or five times the CEO asks whether an item matters, for one word,
and says a few months later whether it did. That isn't marked.

## What nobody planned

Every number in this section is in `src/library/odds.js`, with a line on what it does. Change it there.

**A new boss.** Whoever the player works for is replaced in about half of all careers: never in 48, once
in 37 and twice in 15 out of a hundred. It's settled by the seed, between months 10 and 54 and never in a
month with a drama in it. The old one writes a goodbye, with one of six reasons that suit the company's position. The new one
is another person of another temperament with another blind spot, has read the file, and keeps about 60%
of whatever trust or doubt there was. When there are two, the first is sometimes an interim who only minds
the chair for two to four months. An apprentice in Finance may also see the CEO replaced, one floor further up.

**Everybody else.** People leave at the rate in the company's own figures. When a team lead goes,
somebody from the team moves up nearly half the time. Competence counts most, and charm and
friends count too, so it isn't always the right one. They take along their name, nature, friends,
knowledge and opinion of the player. When somebody junior goes, about one time in eight nobody has been found yet: the desk stands
empty for one to three months, the org chart says "Vacant", and the team lead answers for the job. The
chart has a list of the latest changes under it.

**Odd things.** About fifteen in a career, out of 26 in `src/library/happenings.js`: a pigeon in
Operations, forty plants, an email that went to everybody. They're a few messages under Other, something to talk about,
sometimes something to be seen, and now and then a small question with three ways out of it. None is marked. The
most that comes of one is what somebody thinks of the player.

**Tempers, and worse.** Both rare, and both in `src/lapses.js`. About half of all careers have a day or two when somebody
loses their temper in the middle of the office: loudly, coldly, for show, or because they're too kind and it was the
last straw. Who it is follows from their traits, and so does what helps. In about one career in five a male manager
with little integrity flirts with a woman who works for him. She may be uneasy, sharp with him or, if she's unsure of
herself and eager to please, flattered and not at all sure about it. It's always treated as wrong, and it's never explicit.
The player can step in, ask her, report it or look away. A month or two later she comes to them about it, and after that
it ends: with something done, with a file that says too little, or with her asking to be moved. What the player did
decides which is likely, and how senior he is counts against her. All of it is marked, and nobody hears why.

**On the desk.** Those who are very progressive mostly keep something small to show for it: a rainbow flag the size of a
stamp, a pin, a coaster. Conservatives do it too, about a third as often: a red elephant, a brass eagle. It's four or five pixels wide, and standing beside the desk for a moment tells you what it is.
People gossip about it, and talk about it among themselves. In some careers a boss has one taken down, either
somebody staunchly of the other side, who has one of their own, or a
stickler who'd have said the same of a garden gnome. The player hears about it and can say what they think. A rule for
every desk usually settles it. Otherwise the same thing may turn up on half the desks in the department, or somebody goes
quiet and stops staying late. See `src/tokens.js`.

**Fire drills.** About three in a career, a third of them with something really smoking. The bell
rings, everybody drops what they're doing and runs out by the front door into the yard, and the Office Manager
counts them. The player can go along or be counted as missing. Afterwards everybody
goes back to where they were and carries on.

**A disaster.** One career in fifteen has one, at the start of a quarter between the fourth and the
sixteenth: a roof under snow, a flood, a tornado or the tail of a hurricane, by season. A third of revenue goes
in a night, there's a bill that the insurer pays only nine months later, people leave, and if the money
would run out there's an emergency loan. `strike()` in `src/ledger.js` works it into every quarter from then
on, so all the papers agree about it. The next two big decisions are about the disaster, and later ones that no longer make
sense are replaced as well. This is the one thing that changes the company's results. The verdict says that it was
ours alone and never happened to the real company.

## The way out

After five years the VP of People asks three questions: what the player would have changed, who made
a difference, and whether there's anything to know about somebody. The last can still catch a cheat.
Then the CEO writes a reference. Its tone follows trust, marks and rank, and the verdict says what
it means to somebody who reads a hundred. Nobody who's fired gets one.

Finance has all of this with cases of its own: see [the finance career](finance.md). Its ambitions are only ever honest or grey.

## What Claude does

| What | Model | How often |
| --- | --- | --- |
| Conversations, questions in meetings, writing to the CEO | Haiku | Each line |
| Marking written answers | Sonnet | Once per assignment |
| The other side in a negotiation | Haiku | Each line |
| Hard conversations: the scene, when sitting in | Sonnet | Once each |
| Hard conversations: what the person says back | Haiku | Each line |
| Answers to the lawyer, marked | Sonnet | Once each |
| A meeting the player runs: what the room says | Haiku | Each line |
| A private word with the CEO, and the yearly review across the desk | Haiku | Each line |
| The player's own rules, checked | Sonnet | Once a year |
| The statement in a crisis, a favour refused or granted, a private opinion: marked | Sonnet | Once each |
| The analyst's draft, in words | Haiku | Once per draft |
| An excellent answer beside the player's, when asked | Sonnet | Once per assignment |
| The Oracle, when asked | Sonnet | Once per question |
| Yearly review, final verdict | Sonnet | Five times, and once |
| How a piece of advice turned out, in words | Sonnet | Up to nine times |
| An answer to a visitor, marked, and the reference | Sonnet | About twice, and once |
| The CEO's private thoughts, and up to three assignments of the CEO's own | Haiku | Once a quarter |

Everything else is written in advance, so a run uses few tokens. Without Claude the whole game
still plays, with plainer answers.

## Real, inferred, invented

Each story decision has a `basis`:

- **real**: the company did face it, as shown in filings or the press.
- **inferred**: the filings show the effect, and the reasoning is a reading of it.
- **invented**: made up, to teach something the record doesn't cover.

Quarterly results are the real ones, scaled to a company of 46 people. Monthly figures are
interpolated so that they add up to them. Budgets, the pipeline, tickets, uptime and turnover are
invented to fit. In the workbooks, share-based pay, depreciation, equipment bought, rent and advertising
are from the filings (`assets/detail.js`), as are the four quarters before the first day, except where a filing had a gap that is filled
from the quarters on either side. Headcounts for that year are estimated between the figures in `data/histories/before.json`.
The other accounts, their budgets and notes, the larger customers and everything in the reports besides
the totals are invented to add up to them. World events, interest rates, unemployment and inflation are real; what each does to
the company is a reading. Every conversation, person and general assignment is invented. The verdict tells the
player which stories were which.

| Title screen | History | Company |
| --- | --- | --- |
| Bull case | `winner` | HubSpot, 2015 to 2019 |
| Base case | `plodder` | Box, February 2016 to January 2021 |
| Bear case | `cautionary-tale` | LivePerson, 2019 to 2023 |

In the game the company has an invented name, such as Marlbourne Software. `firmName` in `src/company.js` draws it
from the game's seed and from nothing else, so it's no clue to the history. The last page says which real company it was.

## Saving

By itself, after everything that matters. On claude.ai it's kept in the player's private part of the
page's database and follows them between computers. Elsewhere it's in the browser. Going back to a saved moment asks nothing and
keeps a copy of where that career was, up to the last three.

## Figures as weapons

Nothing in the game says that it's about statistics. Each month four people, one in each department, are fond of a figure that
doesn't show what they think it does (`src/library/numbers.js`, 16 of them). They bring it up in conversation and argue from it. They're told what's wrong
with it, and to give way only if the player puts a finger on that, or asks the question that would bring it out. It earns
a little trust, the boss hears of it if it was a head of department, and nobody says that one again. In about half the quarterly
meetings from the second on, except the yearly ones, somebody uses one aloud and the player is asked if it settles the matter.
In a downloaded copy, without Claude, only the meetings have them.

Once a year there's a case in place of something smaller (`src/library/cases.js`). Who's about to leave is checked against who really does.

| Year | The CEO's case | What's under it |
| --- | --- | --- |
| 1 | Who's about to leave us? | Early signs, and noise |
| 2 | Does the training work? | Comparing like with like |
| 3 | The best and the worst | Luck and short records |
| 4 | Twenty thousand dollars to find out | Designing a fair test |
| 5 | Ninety-five percent accurate | Rare things and false alarms |

The notebook has a page, "When somebody quotes a figure", with eight questions to ask of one and a list of those the player has seen off.
