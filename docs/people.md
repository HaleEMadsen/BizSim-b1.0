# The people of BizSim

Who works in the office, how they are made at the start of a game, and what they think of
each other. The source is *NPC Personality Mechanics* in the BizSim Drive folder; this is
that document as built. Where the numbers had to be chosen, they are marked *(chosen)*.

**None of this is shown to the player.** They read it off faces, desks, clothes and who
sits with whom. Claude sees the parts one person
would know, when you talk to them (section 9).

| Part | Code |
| --- | --- |
| Org chart, demographics, traits, politics | `src/people.js` |
| Allies, enemies, knowledge, gossip, standing | `src/relations.js` |
| The org chart at other headcounts | `src/orgplan.js` |
| Appearance | `src/looks.js` |
| Words, meetings, post and help | `src/nature.js`, `src/dealings.js` |
| Behaviour | `src/staff.js`, `src/manners.js`, `src/desks.js` |
| Checks | `tests/people.test.js`, `tests/staff.test.js`, `tests/nature.test.js` |

## 1. Org chart: 46 people, and you

| Department | Head | Teams |
| --- | --- | --- |
| Executive | CEO | |
| Lobby | | Receptionist |
| Finance (8) | CFO | **Accounting:** controller, 2 accountants, billing & payroll specialist, financial planning analyst. **Corporate Development:** lead, analyst |
| Operations (16) | COO | **Engineering:** lead, 6 developers, DevOps engineer. **Product:** manager, associate manager, designer. **Customer Success:** lead, 3 support reps |
| Sales & Marketing (11) | VP | **Sales:** manager, 3 account executives, 2 sales development reps. **Marketing:** lead, content writer, growth specialist, designer |
| People & Legal (9) | VP | **Legal:** counsel, paralegal, compliance analyst. **People:** HR lead, recruiter. **Office:** office manager, IT support, coordinator |

Ranks run 4 (CEO), 3 (chiefs and VPs), 2 (leads), 1 (everyone else). The CEO, both chiefs
and both VPs count as "C-suite/VP" below. "Three chiefs" is read as the CEO, CFO and COO.

Each game, 12 rank-1 people whose jobs allow it work from home, never more than half a
team *(chosen)*. Their desks stay empty. They still have traits, allies and enemies.

### As the company grows or shrinks

`src/orgplan.js` holds the whole chart at any headcount from 30 to 200, and the order people
join or leave. None of it is shown to the player: the lobby's
org chart only ever shows the company as it stands, and should change with each round. Nobody
is hired yet: the quarterly turns should walk `movesBetween(from, to)`. The sizes cover the
three company histories, which run from 46 to 198 people.

| Rule | Where it comes from |
| --- | --- |
| A new layer of managers at about 60 people | [Tomasz Tunguz](https://www.tomtunguz.com/breaking-points-of-management/index.md) |
| A manager for every 5 to 10 people, a sales development rep to every 2 account executives | [David Sacks, The SaaS Org Chart](https://sacks.substack.com/p/the-saas-org-chart) |
| The first in-house lawyer is usual at about 125 people, so ours becomes General Counsel there | [Index Ventures](https://www.indexventures.com/scaling-through-chaos/legal) |
| About one HR person to 50 people, without recruiters | [Index Ventures](https://www.indexventures.com/scaling-through-chaos/step-up-your-people-leadership) |

Counts between those rules are *(chosen)*. Teams outgrow a boss before a second is hired, so
some have up to 13 people for a while. Liberties taken on purpose: a real company of 46 would
send its legal work out, have about one HR person and no corporate development team, and put
a chief technology officer over engineering. Here the five executives never change, so
engineering stays under the COO, and Legal and Corporate Development stay small.

## 2. Demographics

Quotas for the whole company, drawn afresh each game:

- **Sex:** 50–70% men, the rest women.
- **Age:** 20–30% young, 50–60% middle-aged, the rest old. C-suite and VPs are never young.
- **Race:** 70–90% white, the rest black or brown.
- **Build:** 15% overweight, which is 7 of 46. An old colleague is about three times as likely
  to be as a young one *(chosen)*. It takes 10 off their beauty, and shows in the sprite.

Within the quotas, jobs lean:

| Mostly men | Mostly women | Younger | Middle-aged |
| --- | --- | --- | --- |
| CFO, Corporate Development, Engineering, Sales | Accountants, Customer Success, Marketing, People & Legal | Operations, Sales & Marketing | People & Legal |

## 3. Traits

Nine, each from 1 to 100. Each is rolled on a bell curve around 50 with a standard
deviation of 18 *(chosen)*. Conscientiousness and competence are rolled together at
r = 0.4. Then every row that applies is added, and the result is kept within 1–100.

| | Bea | Com | Gos | Int | Ext | Agr | Neu | Ope | Con |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Woman | +4 | | +5 | | +2 | +4 | +4 | | +2 |
| Man | | | | | −2 | −3 | −3 | | |
| Young | +7 | −3 | | | | +3 | | | |
| Old | −5 | +8 | | | | | −7 | | |
| C-suite, VPs | +10 | +7 | | | | −3 | | | +3 |
| Finance | | | | +5 | | | | | +10 |
| Analysts (Finance) | | | | | −5 | | | +5 | |
| Sales | | | | | +15 | −5 | −5 | | |
| Sales development reps | | −5 | | | | | | | |
| Marketing | | | | | | | | +15 | |
| Engineering | | | | | −10 | | | +10 | |
| DevOps | | | | | | | | | +10 |
| Product | | | | | +5 | | | +10 | |
| Customer Success | | | | | | +10 | −5 | | |
| People & Legal | | | | | | | +5 | | |
| People | | | | | +5 | +10 | | | |
| Legal | | | | | | −5 | | −5 | +10 |
| Office and IT | | | | | | | | | +5 |

Race is not in the table and changes no trait.

### What each one does today

| Trait | How it shows |
| --- | --- |
| Beauty | In the face. Heads turn; colleagues seek them out, forgive a bump, and rate them kindly |
| Competence | Hardly at all. It is most of `output`, how much good work someone gets done, which rounds will use |
| Gossip | How readily they pass on what they know about others. A wider circle of allies, and more people who resent them |
| Integrity | Low: more and longer breaks, and papers gone from an enemy's desk. High: the first to ask why you are loitering, and sticks to the chain of command |
| Extraversion | Says hello, starts chats, does the talking in meetings |
| Agreeableness | Low: argues, talks over people, complains to HR |
| Neuroticism | Sour moods, short answers, slow to get over things. A little less work done. First to confront you for standing about, and the least polite |
| Openness | Likelier to stop for you, or to hover with something to say; easier to know. In a chat, asks questions and shares |
| Conscientiousness | A tidy desk and tidy hair. Low: clutter, stubble, a shirt tail out, the phone |

### Everywhere else

`src/nature.js` is where traits turn into words, so the same person sounds the same in the corridor,
at the table and in the post. `src/dealings.js` is what they do about having helped you. All sizes are
*(chosen)*.

| Where | What traits do |
| --- | --- |
| Email | How it opens, closes and is signed. The quiet write less, nobody is warm to somebody they can't stand, and bad news is left alone except for the signature |
| Quarterly and staff meetings | Who goes first, who dithers, who breaks in (the disagreeable, the anxious, the exact, the crooked, the curious, the kind), and how that's taken. The very shy stop halfway until the boss asks for the rest, once in a meeting. Enemies are interrupted twice as often and the good-looking less. At most two break in, three at the yearly meeting, and no figure is ever lost |
| Asking about work | See below |
| Meetings you run | How somebody accepts a job, which is a fair sign of whether it'll be done |
| Reports | How the writer begins |
| Marks and questions from a head or director | Their wording, never the scale |
| Your boss | The traits that their style leaves open colour everything they write |
| References and reviews | What colleagues say of you says something about them |

**Asking about work.** What a head thinks of an assignment is written down. How much of it you get depends on whom you ask:

| They | Because of | What happens | Worth |
| --- | --- | --- | --- |
| Tell you all of it | Most people, more so if they like you | | 2 points, 3 if they're very able |
| Hold back | Low openness, agreeableness or extraversion | They say so, and tell you if you ask again | 1 until then |
| Leave something out | Low integrity | They don't say so. It comes out with your mark | 1 |
| Muddle it | Low competence | It's all there, with a doubt attached | 1 |
| Tell you too much | Gossip | You get a colleague's view as well | 2 |

Four points is still the most that asking can add. Nobody makes anything up. Whoever knows how a disputed
figure was made always tells you all of it, and so does your boss. The kind go on helping at a regard that would have the touchy suddenly busy.

**Afterwards.** Good work that somebody dishonest helped with may be claimed by them, which costs a little trust, unless you'd
also asked somebody honest, who puts it right. The honest and the kind give you the credit. After poor work the touchy
complain and the kind offer a kettle. One letter in two months at most, and never a change to a mark.

### Beauty

It earns people better treatment than they deserve, from −1 to 1:

- **Women:** in a straight line, from −1 at beauty 0 through 0 at 50 to 1 at 100.
- **Men:** nothing below 80, 0.5 from 80, 1 from 90.

## 4. Politics

From 1 (progressive) to 100 (conservative), rolled last, so that it follows from the traits
and never the reverse. It starts at 50 with a standard deviation of 12, then *(sizes chosen)*:

| Toward conservative | Toward progressive |
| --- | --- |
| Old +10 | Young −4, and a young woman a further −7 |
| Finance or Operations +8 | People & Legal −13 |
| C-suite or VP +8 | Black or brown −16 |
| Man +4 | Openness −0.35 a point above 50 |
| Conscientiousness +0.12 a point, so conservatives average 3 points more of it | Neuroticism and gossip −0.15 a point, agreeableness −0.08 |

What it does, beyond allies and enemies *(sizes chosen)*:

| | Progressive | Conservative |
| --- | --- | --- |
| A creepy or rude remark | May report it anyway, up to 6 in 10 for creepy | Never reports it |
| A real insult | Always reports it | Up to 5 in 10 keep it to themselves and despise you. The unforgivable is always reported |
| Standing too close | Minds sooner | Minds later |
| The chain of command | Likelier to go over a boss's head | Sticks to it |
| A complaint, as a boss | Passes it on | Likelier to bury it, if they like you |
| Rank | Makes friends across ranks, and may not stand up for a director | Keeps to their own rank, and stands up |
| Complaints about colleagues | Goes to HR more | Goes to HR less |

People low in conscientiousness bring politics up at work, unless they are moderates: in a
chat with you, with each other, or at most once in a meeting. Those who agree think better
of them, those far apart think worse, and two quarrelsome people may argue.

## 5. Allies and enemies

Everyone has at least one of each. An **alliance** is mutual. An **enemy** is how one person
sees another, and the other may have no idea. Everyone else is neutral.

**What makes allies:** the same team, then the same department; both being executives;
similar politics; similar age; both being black or brown; both being women; beauty;
agreeableness. Competence and conscientiousness win allies among those above you.
Rank, beauty and extraversion widen a circle, and women's are larger. If two women share a
woman ally, they often become allies too, so their networks knit together.

**What makes an enemy, in the eye of the beholder:** opposite politics; working close by;
both being executives. The disagreeable resent the incompetent and rivals of their own
rank. The less integrity someone has, the more another's competence looks like a threat,
most of all a subordinate's to a manager. High integrity and agreeableness mean fewer
enemies on the list, though not on anyone else's.

| Rank | Allies, about | Enemies, about |
| --- | --- | --- |
| Staff | 3 | 1 to 2 |
| Leads | 4 | 2 |
| Chiefs and VPs | 5 | 3 to 4 |
| CEO | 5 to 6 | 4 to 5 |

**What it does today:** allies visit, take coffee together and share gossip. Enemies walk
past without a word, bristle, argue, and are watched more closely if the boss is the one with
the grudge. Now and then a schemer takes a paper from an absent enemy's desk, or
someone takes a complaint to People, where it helps a great deal to have a friend.

## 6. Who knows what about whom

For every pair, how well one knows the other, from 0 to 1 *(chosen)*:

| Tie | Starts near |
| --- | --- |
| Same team | 0.80 |
| Boss and direct reports, including the CEO and the executives | 0.65 |
| Same department, or both executives | 0.50 |
| Both team leads | 0.25 |
| Nobody in particular | 0.08 |

Allies know each other better (+0.2), and open people are easier to know. Gossip then
spreads it: six rounds of it before the game starts, and live in every chat after that. News loses
a fifth of its detail with each telling and takes on the teller's bias, less so from people
of high integrity.

`crew.opinion(a, b)` gives what *a* believes about *b*: a guess at every trait and at their
politics, how sure *a* is, and who told them. Beauty is plain to all. Integrity is almost
invisible until you know someone. Beauty and friendship flatter; enmity blackens. A
conversation with *a* draws on it for the colleagues they would bring up.

`staff.events` keeps the last 300 things done behind people's backs: gossip, arguments,
complaints and sabotage, each with who, about whom, when and where.

## 7. What they think of you

`who.regard` is each person's view of the player, from −100 to 100. It starts near 0
with a spread of about 5 *(chosen)*; the CEO starts 18 higher, because you are their
apprentice. Three people in ten also have a **hunch**, a private superstition about you
worth 9 to 16 points either way: you look like someone who once wronged them, say.

What you say in conversation moves it by up to 25 points per talk. So does hearing about
you: whoever gossips passes on facts about you and pulls the listener's view a little
towards their own (`src/repute.js`).

It also moves when you stand about or wander with nothing to do. After a few seconds'
grace, everyone who can see it thinks a little less of you for as long as it lasts. The most
neurotic lose regard more than twice as fast as the average, the calmest a tenth as fast.
Your own office is safe, and people mind less in the lobby and the break room.

Neuroticism also sets how long someone waits before walking over: about 12 seconds for the
most neurotic, 22 for the average and 32 for the calmest. The scale is
graduated throughout: how soon they come, how fast they walk, how often they repeat
themselves and how much regard they lose all follow neuroticism in a straight line, and so
does the wording. A poor regard makes people
less willing to talk to you, and below a point they refuse.

**What they say.** `src/remarks.js` holds some 380 lines. Neuroticism and agreeableness
each fall in one of three bands, which gives nine voices, and each voice has five stages
that get sharper every time the same person has to ask. Nobody says a line twice in one
visit, and a pool is used up before any of it comes round again.

**Up the chain.** A colleague asks five times. Then they fetch their supervisor: team
lead, head of department, CEO. Whoever is in a meeting or a conversation is skipped, and
whoever is elsewhere in the building gets a telephone call. The receptionist always
telephones the office manager instead of walking. Being fetched costs you regard too.

Until a supervisor is involved you can end it by getting on with something or leaving.
After that you have to hear them out: stand there for two remarks and they let you go. Walk
off first and they come after you, into any room. Walk off again, or keep out of reach for
40 seconds, and they go straight to their own boss.

**Too close.** Stand on top of someone and they mind. Across a desk is a proper distance;
beside the chair is not. A woman takes it for harassment after about 4.5 seconds, a man for
squaring up after about 10, and only if you are facing him. That is for being right up close:
within about 30 of them, where a chair's width is 30 and across a desk is 55 or more. At an
arm's length, up to about 42, the touchy may say something once, and nothing follows: no
warning, no report, and nobody breaks off. The time
shrinks with neuroticism, a poor opinion of you and, for women, youth, and grows with
agreeableness *(all chosen)*. A woman also minds being stared at from
further off: she takes it that you are checking her out. A look comes first, then a scowl,
then words. Walking past never counts, nor do 15 seconds at a printer, a board or any other
fixture, and with your back turned it takes three times as long. The wary give
one warning before they report you, most two, the placid and men three. Highly strung women
may skip all that and go to their supervisor without a word.

The supervisor comes to find you wherever you are, and calls it what it is. They name her,
ask why you were ogling her, and bring up the last woman who complained. Hear them out and
they go. A boss who has already told you off about it
passes the next report up instead. When it reaches the
CEO there is a hearing (section 9), usually ending in a warning the first time and the sack
the second. It is a case like any other, so those involved remember it, and word that you
are a pervert gets round.
A man who agreed to a chat and thinks well of you minds only if you are almost on top of him.
A woman puts up with it for half as long again, says so, and then breaks off. The arrow keys still walk while the
line is empty, so you can step back. E can win back a warning.

**The sack.** The CEO warns you once: for staying put after being let go, or for walking
off twice. Ignore that and you are fired, which ends the game.

**Excuse me.** E is for saving face, and only G is for getting attention. Bump into somebody,
crowd them, break in on them, hold up a meeting or keep them waiting, and it costs a little
regard at once. For the next 25 seconds they are owed an apology, and a small E floats over
them. An apology that is accepted wins back 80% of what was lost, and one that isn't 20%.
Within 5 seconds, standing still and facing them, works best *(chosen)*. The highly strung
forgive less, someone who already likes the player forgives more, and each further apology in
five minutes counts for less. A roomful that was held up hears one apology between them.

With nothing to forgive, E is "pardon me", and the polite way to break in on somebody busy:
for 15 seconds they are more willing to talk. A third time within a minute is merely odd. With
somebody who has come to complain it is a plea. The chance that they let it go falls in a
straight line from 95% for the least neurotic to nothing at the middle of the scale.

**Waiting their turn.** Nobody joins in when the player is talking to the person they came to
see. They stand off a little and wait. How long depends on their temperament: the calm and
agreeable wait several times as long as the highly strung. Halfway through they look over, at
80% they look cross, and then they leave and think less of the player, the neurotic most.
Whoever has waited a while is owed an apology. Somebody senior to the person the player is
talking to cuts in three times in ten, and so does anyone with a complaint for a supervisor.

**Speaking first.** Now and then somebody near the player says something first, and waits 11
seconds for an answer (C). It is about twelve times as likely if one of the player's open
assignments touches their work. The outgoing do it more, as do those who like the player, and
the busy less. Nobody does it twice in seven minutes. In the break room, once the player has been
there 20 seconds, somebody sociable speaks up about once in five minutes *(chosen)*, and may have
gossip to pass on. The heads and the CEO seldom do it for a new apprentice, and more as the
player rises. At the player's own desk only work is reason enough. E excuses you, and costs
nothing. Saying nothing, or walking on, costs regard, and the touchy remember it.

**Carrying on.** For two and a half minutes after a chat both sides know that they've just
spoken. Somebody who is too busy for strangers still takes one more question, and a second, and
says politely at the third that they must get on. That doesn't hold if it ended badly. A friendly
greeting is good for a short word for 40 seconds, and busy people don't smile at you first and
refuse you afterwards *(chosen)*.

**Overhearing.** Now and then two colleagues on a break fall to gossiping: about once in ten
minutes that the player spends in the break room, and rarely elsewhere *(chosen)*. Within 64
pixels every word is plain, and up to 112 there are scraps. Nearly half of it is idle. Some is
rumour, and false. Feuds, alliances and what they know from their work are true. How near the
player may come depends on how far they trust them and how much it matters. Too near, and they
change the subject. After the third time, word gets round that the player listens in. They stop
at once if whoever it's about walks in. What was heard to the end is in the notebook.

**The talk of the office.** Small news goes from friend to friend. Big news everybody has heard:
a departure, a scandal that comes out, job cuts, a headline, and above all what happens to the
player, such as a promotion, a formal warning, an accusation, or a triumph or a silence in a
big meeting. It stays the talk of the office for one, two or four months by how big it was, and
fades. Whoever the player talks to has a view of it. Unasked, somebody of middling gossip brings
up big news about the player in up to about seven talks in ten, and other big news in four, the
nosy and outgoing more. Each says it once. Now and then somebody walks up to say it *(chosen)*.

**The Oracle.** It keeps a record of what a bystander would have seen and heard: words, faces,
who was kept waiting, who walked off. It is told nothing about traits, regard or private
opinions, and says so if asked. It also looks at finished work: whom the player asked first,
what they asked Quill, and what they handed in. It never speaks first. Its button gets an
exclamation mark when something has gone badly.

Small moments are kept with their cause. A telling-off says what it was for, a refusal says what the
other person was in the middle of, and an apology is filed with the slip that it was for, with who
was in the room and what was said. Beside the record there's a card for each person, with a few
counts and their last six moments in a line each, and a tally of the player's own habits. Both are
written by rule as the game goes on, last the whole career, and cost nothing until the Oracle is
asked. Asked about one moment, it's sent that moment, what came just before and after, the cards
of those in it and the habits, and little else: about half of what a long career used to send.

It also knows what the player had to go on (`src/vantage.js`): what each open task asks, which papers
come with it and whether they've been opened, who the notebook says is worth asking and who has been,
what was said, who does what in the office, and where the player is and who's in the room. Every
moment keeps the names of the others who were there. So it can say how a problem might be gone about.
It coaches open work and doesn't do it. What a colleague would have said, and what the boss thinks,
it's told only once the mark is final.

The latest conversation is kept word for word, and the ones before it are cut to their last 24
lines. When a talk of two turns or more ends, the Oracle's button offers to go over it for a minute
or so, and it stands at the top of the panel after that. Nothing is sent to Claude until it's asked.
A debrief quotes the player's own lines (one that was never said is thrown out), says how each landed
and what to say instead, and teaches three things: getting through to people, being clear and holding
the line. It's told to keep clear of corporate and therapy language, and that too soft is as much a
fault as too hard. It gives one thing to practice, and the next debrief says whether it was done.
Afterwards the player can argue, try a line out, or have it play the other person.

### Best behaviour

People mind their manners in front of somebody new (`src/welcome.js`). For a while the player sees them as kinder, calmer
and more discreet than they are. It starts at full strength for most and wears off: in weeks for the highly strung and
disagreeable, in about two months for most, and in three for the dishonest and outgoing, since charm is their trade. The kind
never notice a difference. Somebody who starts later does the same, for a bit over half as long.

It covers how they talk, write, help, wait and tell the player off. Feuds and desk theft mostly happen in other rooms.
Somebody it costs an effort may slip: a sigh that turns into a smile. It never touches what they think of the player,
how soon they feel crowded, complaints, or ability and honesty, and it's over at once with somebody they dislike. Nothing says
so during a career. The sealed file does, at the end.

### Meetings

The conference room keeps a diary of its next three meetings. Four in five are a whole
department, with two to four guests from elsewhere; the rest are the CEO with the directors
*(chosen)*. Everyone in the office comes. Seniors sit, some of the others stand along the
walls, and anyone who was away from their desk hurries in late.

Disturb one and everybody in it thinks less of the player, the highly strung and disagreeable
most: about 3 points for walking in, 2 for speaking to someone, and 1.5 for each stretch of
staying put. Each time in the same meeting costs more than the last, up to two and a half
times. They all remember it and pass it on. If the player is already in the room when it
starts, they get 15 seconds to leave.

`staff.schedule()` lists the diary, `{ title, dept, starts, length, on }` in seconds from now,
for a later screen to show. The game does not show it yet.

## 8. Standing

`crew.standing(p)` says how someone's career is going, from 1 to 100. Competence counts,
but the allies and enemies they have count for more, weighted by rank, with Legal, People
and their VP counting above theirs. Beauty helps. An upheld complaint hurts.
Nothing uses it yet. It is there for promotions and layoffs.

## 9. Busyness and conversation

`who.busyness`, from 1 to 100, is how much is on somebody's plate this round. The average
rises with rank, from 46 for staff to 68 for the CEO *(chosen)*. It sets how fast paper
gathers on their desk, so a clear desk means either somebody idle or somebody tidy.
`staff.newRound()` rolls it again, a third of it carried over; nothing calls that until
there are rounds.

**C** asks the nearest person for a chat. Busyness, regard, extraversion and agreeableness
decide whether they agree and how many replies you get. The busy, the hostile and anyone in
a meeting turn you away with a ready-made line, so refusals never call Claude.

If they agree, a bubble opens over their head. Each message goes to Claude Haiku 5.5 at low
effort with a brief written by `src/talk.js`: who they are, their nature in words rather
than numbers, what they are doing, how busy they are, what they think of you, what they
have heard about you, the colleagues they might mention, and what has happened around them.
The answer carries the words, how their opinion of you moved, whether they are leaving,
anything new they learned about you, and any change in their view of a colleague you talked
about. What they learned then travels by gossip.

End it with Escape, the × or by clicking elsewhere. They may end it first. Claude is only
there in the claude.ai version, on the player's own account; elsewhere, or if it fails,
people fall back on small talk.

### What they know about the work

Everybody knows their own job. `src/library/trades.js` has an entry for each of the 29 titles, in the first person: what
their days are, three or four things on the desk this month, what the job has taught them, and what gets in the way.
People who share a title divide the work: each developer has a part of the software, and each account executive has the
accounts that carry their name in the customer workbook. `src/knowhow.js` fills in the month's real figures, so what
somebody tells you agrees with the books.

They also know what the company sells and to whom, who runs each department and team, and whom to send you to. In their
own department they know everybody by name. What we sell is the same in all three histories, so it's no clue.

| | |
| --- | --- |
| Able (competence over 62) | Knows all of it, and why |
| Middling | Three of the four things that the job teaches |
| Weak (under 38) | Two of them. Shaky on reasons, says so, and names somebody who'd know |
| New, under three months | Knows the trade but not yet the place or most of the names |
| Can't stand you | Won't say |

A question about the work gets a real answer first, up to three sentences, and the character afterwards. Gossip still
comes out one thing at a time. Nobody may invent a figure, a customer or a colleague. Without Claude, `answer()` picks
the fitting line from the same material, or sends you to the right person.

Somebody who hardly knows a colleague (under 0.25 in section 6) has no view of their work. They may have taken to them or
against them, or have heard one thing from somebody, and they say that that's all it is.

### Saying something terrible

Claude marks each thing you say for offence, from 0 to 3, through the character's own eyes.
At 2 or 3 the talk is over and it becomes a **case** (`crew.cases`): who, your exact words,
the gist, everyone it went through and how it ended. The victim thinks 25 to 45 points less
of you, and anyone within earshot hears it too. Without Claude only plain abuse counts.

It goes to their supervisor at once, then up one boss at a time. Each either passes it on
or **buries** it. The chance rises with their opinion of you, and falls with their
integrity, the gravity of it and friendship with the victim, so a neutral boss hardly ever
does *(chosen)*. One who does will come and tell you.

Otherwise the CEO finds you and holds a **hearing**, a conversation in which Claude has the
file and ends with a verdict: let off, warning or fired. The first is nearly always a
warning and the next can end the game; warnings for crowding people count too. Leaving in
the middle counts against you.

A hearing runs to at least three answers from you, and usually five to seven.

**Slips.** A creepy, weird or rude remark that isn't worth reporting still costs you 3 to 7
points with whoever heard it. It goes round by gossip and costs you with each listener too.

**Order of march.** A complaint goes to the next boss up, and waits for them if they are
busy, for up to three minutes. Only people who can't stand you, the very neurotic and the very
disagreeable may skip a step (`leapfrogs` in `src/manners.js`).

**Room for doubt.** Nobody may ask you something and leave before you answer. Something
offensive can get "What's that supposed to mean?" first: explain it well and it is dropped,
dodge or walk off and it is reported. With a vague remark, how much benefit of the doubt you
get depends on their opinion of you, agreeableness, neuroticism, busyness, what they have
heard, and sex: men are slower to see harm in it (`goodwill` in `src/talk.js`).

**Cut short.** Any chat can end early because work calls. The chance per answer, from the
second on, is 30% for the swamped and next to nothing for the idle *(chosen)*.

**Her word against yours.** Deny a harassment complaint firmly and the CEO may believe you.
That leans on prejudice as much as evidence (`disbelief` in `src/talk.js`): it helps if the
CEO is conservative, likes you, dislikes her, or thinks her neurotic, dishonest or plain, or if
she never told you to stop. Earlier complaints and warnings count against you. If you are
let off, that report no longer counts, and she resents you both.

Nobody involved forgets a case. It is in their brief whenever you talk to them, and it is
the first thing they pass on when they gossip, with a bigger pull on the listener's opinion.

## 10. Not built yet

Hiring as the company grows. Who leaves, who moves up and which desks stand empty is under "What nobody
planned" in [rounds.md](rounds.md).

## Small signs, and how far to trust them

Before they speak, people sometimes do something: look at the clock, smile, put a pen down. About
half the time nothing shows. Of what does, nearly a third is only habit, the agreeable hide what
they feel, and nobody repeats one of their last four. So a sigh leans one way and proves nothing.

About one in three has a routine: first at the coffee, a smoke by the door, fish in the microwave.
In any month there's roughly a one in sixteen chance that it breaks for no reason that matters.
For somebody in one of the office's plots it's about one in two. Nobody points it out.

What each remembers of you is at most eight short notes. Claude is shown the latest six, which adds
about a hundred words to a conversation. The full transcripts are on the person's page in the
computer, for the player alone. They go when the person leaves.
