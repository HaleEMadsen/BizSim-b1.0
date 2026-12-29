// What goes on behind the work: a few small dramas per run, each told in stages months apart.
// Only the people in them know at first. The rest hear of it by gossip, or never. The company's
// results don't depend on any of it.
//
// `cast` picks who is in it, and returns null if nobody fits. Each stage says who learns what:
// a role from the cast, "team:…", "dept:…", "heads" or "all". A second text is how the story
// sounds once it has been through a few mouths. `mail` tells the player outright. `leaves` is
// a role who goes. `secret` runs from 1, embarrassing, to 3, ruinous.
{
  const office = (crew) => crew.people.filter((p) => !p.remote && p.job.rank < 3 && p.job.dept !== "lobby");
  const head = (crew, dept) => crew.people.find((p) => p.job.dept === dept && p.job.rank === 3);
  const boss = (crew, p) => crew.people.find((q) => q.job.dept === p.job.dept && q.job.rank === 3);
  const hr = (crew) => crew.people.find((p) => p.job.title === "HR Lead");
  const low = (trait) => (p) => Math.max(0.05, (100 - p.traits[trait]) / 50);
  const high = (trait) => (p) => Math.max(0.05, p.traits[trait] / 50);
  const friendOf = (crew, p, d) => d.weighted(crew.allies(p).filter((q) => !q.remote && q.job.rank < 4), () => 1);

  globalThis.INTRIGUES = [
    {
      id: "offer", secret: 1,
      cast(crew, d) { const a = d.weighted(office(crew), high("competence")); const b = friendOf(crew, a, d); return b && { a, b, c: boss(crew, a) }; },
      stages: [
        { tell: [["a", (r) => "You have had an offer from another firm. You haven't decided. You've told only one friend."], ["b", (r) => `${r.a.name} has an offer from another firm, and asked you to keep it quiet.`, (r) => `${r.a.name} is leaving. It's settled, they say.`]] },
        { after: 2, tell: [["c", (r) => `You suspect that ${r.a.name} is being courted by another firm. You don't know what to do about it.`]] },
        { after: 1, mail: (r) => ["Goodbye, and thank you", `Friends, after a good deal of thought I'm leaving on Friday for a new job. It has been a pleasure, mostly. There'll be cake.`, "a"], leaves: "a" },
      ],
    },
    {
      id: "stays", secret: 1,
      cast(crew, d) { const a = d.weighted(office(crew), high("competence")); const b = friendOf(crew, a, d); return b && { a, b, c: boss(crew, a) }; },
      stages: [
        { tell: [["a", () => "You have an interview elsewhere next week. You told your boss that it's the dentist."], ["b", (r) => `${r.a.name}'s "dentist" next week is a job interview.`, (r) => `${r.a.name} has been to four interviews this month.`]] },
        { after: 2, tell: [["a", (r) => `You turned the other job down after ${r.c.name} finally asked what was wrong. You're glad you did.`], ["c", (r) => `${r.a.name} nearly left. You asked the right question just in time, and it frightened you how close it was.`]] },
      ],
    },
    {
      id: "credit", secret: 1,
      cast(crew, d) {
        const leads = office(crew).filter((p) => p.job.rank === 2);
        const a = d.weighted(leads, low("integrity"));
        const b = a && d.weighted(office(crew).filter((p) => p.job.team === a.job.team && p.job.dept === a.job.dept && p !== a), high("competence"));
        return b && { a, b, c: boss(crew, a) };
      },
      stages: [
        { tell: [["b", (r) => `${r.a.name} presented your work to ${r.c.name} as their own. You found out by accident. You haven't said anything.`], ["a", (r) => `You let ${r.c.name} think that ${r.b.name}'s work was yours. It seemed simpler at the time.`], ["team", (r) => `The report that ${r.a.name} was praised for was really written by ${r.b.name}.`, (r) => `${r.a.name} has never written a thing. It's all ${r.b.name}.`]] },
        { after: 3, tell: [["c", (r) => `You've worked out that ${r.b.name} did the work that ${r.a.name} was praised for. You're deciding how to handle it.`]] },
        { after: 1, tell: [["dept", (r) => `${r.c.name} thanked ${r.b.name} by name in front of everybody, and looked at ${r.a.name} while doing it.`]] },
      ],
    },
    {
      id: "expenses", secret: 2,
      cast(crew, d) { const a = d.weighted(crew.people.filter((p) => !p.remote && p.job.dept === "sales" && p.job.rank < 3), low("integrity")); const b = crew.people.find((p) => p.job.title === "Billing & Payroll Specialist"); return a && { a, b, c: head(crew, "cfo"), e: head(crew, "sales") }; },
      stages: [
        { tell: [["a", () => "You've been claiming dinners that never happened. Small ones. You tell yourself everyone does it."], ["b", (r) => `Something's off about ${r.a.name}'s expenses. Two dinners on one evening, in two cities.`, (r) => `${r.a.name} is robbing the company blind.`]] },
        { after: 2, tell: [["c", (r) => `Billing has shown you ${r.a.name}'s expenses. They don't add up. You're having them checked, quietly.`], ["e", (r) => `The CFO's looking into ${r.a.name}'s expenses. You signed those. You feel sick.`]] },
        { after: 1, mail: (r) => ["A change in Sales", `${r.a.name} no longer works here. I can't go into the reasons. From today every expense claim needs a receipt and two signatures. HR's door is open.`, "hr"], leaves: "a", tell: [["all", (r) => `${r.a.name} was dismissed over their expenses. Officially nobody will say why.`]] },
      ],
    },
    {
      id: "romance", secret: 1,
      cast(crew, d) { const a = d.pick(office(crew)); const others = office(crew).filter((p) => p !== a && p.sex !== a.sex && p.job.dept !== a.job.dept && p.age === a.age); const b = d.weighted(others, () => 1); return b && { a, b, c: friendOf(crew, a, d) ?? b }; },
      stages: [
        { tell: [["a", (r) => `You've been seeing ${r.b.name} outside work for a month. Nobody's supposed to know. You're absurdly happy.`], ["b", (r) => `You've been seeing ${r.a.name} outside work for a month. Nobody's supposed to know.`], ["c", (r) => `You saw ${r.a.name} and ${r.b.name} having dinner, and it wasn't about work.`, (r) => `${r.a.name} and ${r.b.name} are secretly engaged.`]] },
        { after: 4, tell: [["all", (r) => `${r.a.name} and ${r.b.name} have told HR that they're a couple. Nobody was surprised but HR.`]] },
      ],
    },
    {
      id: "feud", secret: 1,
      cast(crew, d) { const heads = ["cfo", "coo", "sales", "hr"].map((x) => head(crew, x)); const a = d.pick(heads); const b = d.weighted(heads.filter((p) => p !== a), (p) => (crew.isEnemy(a, p) ? 5 : 1)); return { a, b, c: hr(crew) }; },
      stages: [
        { tell: [["a", (r) => `You and ${r.b.name} had a row behind closed doors about whose budget should be cut. You said something that you regret. Not enough to apologize.`], ["b", (r) => `You and ${r.a.name} had a row about budgets. They called your department 'a hobby'.`], ["c", (r) => `${r.a.name} and ${r.b.name} aren't speaking. You can hear them not speaking from the corridor.`, (r) => `${r.a.name} threw a stapler at ${r.b.name}.`]] },
        { after: 2, tell: [["dept", (r) => `${r.a.name} has told us to send nothing to ${r.b.name} without copying them in.`]] },
        { after: 2, tell: [["a", (r) => `The CEO shut you and ${r.b.name} in a room until you'd agreed on one shared target. It worked, and you resent that it worked.`], ["heads", (r) => `The CEO had ${r.a.name} and ${r.b.name} in a room for two hours. They came out with one shared target.`]] },
      ],
    },
    {
      id: "blunder", secret: 2,
      cast(crew, d) { const a = d.weighted(office(crew).filter((p) => p.job.dept === "coo" || p.job.dept === "cfo"), low("conscientiousness")); const b = friendOf(crew, a, d); return b && { a, b, c: boss(crew, a) }; },
      stages: [
        { tell: [["a", () => "You made an expensive mistake last week and put it right at the weekend. You've told nobody at work but one friend."], ["b", (r) => `${r.a.name} made an expensive mistake and mended it over the weekend. Nobody's noticed yet.`, (r) => `${r.a.name} lost us a fortune and hid it.`]] },
        { after: 2, tell: [["c", (r) => `${r.a.name} came to you and owned up to a mistake that nobody had noticed. You've rarely thought better of anyone.`], ["a", (r) => `You told ${r.c.name} the truth about your mistake. You've slept properly since.`]] },
      ],
    },
    {
      id: "illness", secret: 2,
      cast(crew, d) { const a = d.weighted(office(crew).filter((p) => p.age !== "young"), () => 1); const b = a && friendOf(crew, a, d); return b && { a, b, c: hr(crew) }; },
      stages: [
        { tell: [["a", () => "Someone close to you at home is seriously ill. You've told HR and one friend. You'd rather it weren't discussed."], ["b", (r) => `${r.a.name} has trouble at home: somebody's ill. You promised not to say who.`], ["c", (r) => `${r.a.name} has asked for flexible hours for a private reason. You know why, and you'd never say.`], ["team", (r) => `${r.a.name} has been leaving early. Nobody knows why.`, (r) => `${r.a.name} doesn't pull their weight any more.`]] },
        { after: 5, tell: [["a", () => "Things at home are better. You haven't forgotten who was kind and who counted your hours."], ["team", (r) => `${r.a.name} is back to full days, and looks ten years younger.`]] },
      ],
    },
    {
      id: "vendor", secret: 3,
      cast(crew, d) { const a = d.weighted(office(crew).filter((p) => p.job.rank === 2), low("integrity")); const b = crew.people.find((p) => p.job.title === "Controller"); const e = crew.people.find((p) => p.job.title === "Legal Counsel"); return a && a !== b && a !== e ? { a, b, c: e } : null; },
      stages: [
        { tell: [["a", () => "You've been giving work to a company that your brother-in-law owns. The prices are fair. You never declared it."], ["b", (r) => `One of ${r.a.name}'s suppliers has the same home address as a relative of theirs. You haven't decided whom to tell.`, (r) => `${r.a.name} is on the take.`]] },
        { after: 2, tell: [["c", (r) => `You're looking into a supplier of ${r.a.name}'s, confidentially. It's a conflict of interest at the least.`]] },
        { after: 2, mail: (r) => ["Declaring interests", `A reminder that you must tell us if you, or anyone in your family, has a stake in one of our suppliers. A recent case has been dealt with. It would've been no trouble at all if we'd been told.`, "c"], tell: [["dept", (r) => `${r.a.name} got a formal warning over a relative's company. The contract's been put out to others.`]] },
      ],
    },
    {
      id: "poach", secret: 2,
      cast(crew, d) { const a = d.pick(["coo", "sales"].map((x) => head(crew, x))); const b = head(crew, "hr"); return { a, b, c: head(crew, "cfo") }; },
      stages: [
        { tell: [["a", () => "A larger company has asked you to come and do your job there, for a great deal more. You've told HR, because you'd like to be asked to stay."], ["b", (r) => `${r.a.name} has an offer from a much larger firm. They told you so that you'd do something.`, (r) => `${r.a.name} has already signed elsewhere.`]] },
        { after: 1, tell: [["c", (r) => `The CEO asked you what it would cost to keep ${r.a.name}. You gave a number. You weren't asked if it was worth it.`]] },
        { after: 2, tell: [["a", (r) => "You stayed. The CEO didn't offer more money. The CEO asked what you wanted to be proud of, and that annoyed you by working."], ["heads", (r) => `${r.a.name} was nearly poached, and stayed.`]] },
      ],
    },
    {
      id: "prank", secret: 1,
      cast(crew, d) { const a = d.weighted(office(crew), high("openness")); const b = a && d.weighted(office(crew).filter((p) => p !== a && p.job.team === a.job.team), () => 1); return b && { a, b, c: crew.people.find((p) => p.job.title === "Office Manager") }; },
      stages: [
        { tell: [["a", () => "You're the one who's been moving the break room's garden gnome from desk to desk at night. You mean to keep it up until somebody cracks."], ["b", (r) => `${r.a.name} is the one who moves the gnome at night. You've sworn silence.`], ["c", () => "A garden gnome appears on a different desk each morning. You've written two emails about it. You suspect Engineering."]] },
        { after: 3, mail: () => ["The gnome", "Whoever is responsible for the gnome: it was in my car this morning. My car was locked. I'm no longer angry. I'm impressed. Please stop.", "c"], tell: [["all", () => "Somebody got the gnome into the Office Manager's locked car."]] },
      ],
    },
    {
      id: "passedover", secret: 1,
      cast(crew, d) { const a = d.weighted(office(crew).filter((p) => p.job.rank === 1), high("conscientiousness")); return a && { a, b: friendOf(crew, a, d) ?? hr(crew), c: boss(crew, a) }; },
      stages: [
        { tell: [["a", (r) => `You were promised a promotion last year by ${r.c.name}. It's now 'being looked at'. You've stopped staying late.`], ["b", (r) => `${r.a.name} was promised a promotion, and it never came.`, (r) => `${r.a.name} is going to sue.`]] },
        { after: 3, tell: [["c", (r) => `HR has reminded you that you promised ${r.a.name} something last year. You'd genuinely forgotten. You feel dreadful.`], ["a", () => "Your promotion came through at last, with an apology. You'd rather have had it without needing the apology."]] },
      ],
    },
    {
      id: "listening", secret: 2,
      cast(crew, d) { const a = d.weighted(office(crew).filter((p) => p.job.rank === 1), high("gossip")); return a && { a, b: friendOf(crew, a, d) ?? hr(crew), c: head(crew, "hr") }; },
      stages: [
        { tell: [["a", () => "You overheard the heads talking about cuts. You only caught half of it. You've told a few people. Perhaps more than a few."], ["b", (r) => `${r.a.name} overheard the heads talking about cuts.`, () => "There's a list. A third of us are on it."]] },
        { after: 1, mail: () => ["About a rumour", "Some of you have heard that there's a list of people to be let go. There isn't. The heads were discussing the budget for printers. If there's ever news like that, you'll hear it from us first, in a room, and not by the coffee machine.", "hr"], tell: [["all", () => "The rumour about a list was false. It was about printers."]] },
      ],
    },
    {
      id: "startup", secret: 3,
      cast(crew, d) { const eng = office(crew).filter((p) => p.job.team === "Engineering" || p.job.team === "Product"); const a = d.weighted(eng, high("openness")); const b = d.weighted(eng.filter((p) => p !== a), () => 1); return b && { a, b, c: boss(crew, a) }; },
      stages: [
        { tell: [["a", (r) => `You and ${r.b.name} are planning a company of your own, in the evenings. You're careful to use your own laptops. Mostly.`], ["b", (r) => `You and ${r.a.name} are planning a company of your own, in the evenings. You feel guilty about it at lunch.`], ["team", (r) => `${r.a.name} and ${r.b.name} have been taking their lunch together with the door shut.`, (r) => `${r.a.name} and ${r.b.name} are selling our code.`]] },
        { after: 4, mail: (r) => ["News", `${r.b.name} and I have an idea that we can't leave alone. It has nothing to do with what we do here, and Legal has checked. I'll be gone at the end of the month. ${r.b.first} has decided to stay, and we're still friends.`, "a"], leaves: "a" },
      ],
    },
    {
      id: "wrongperson", secret: 2,
      cast(crew, d) { const a = d.weighted(office(crew).filter((p) => p.job.rank === 1), high("agreeableness")); const b = a && d.weighted(office(crew).filter((p) => p !== a && p.job.team === a.job.team), low("integrity")); return b && { a, b, c: hr(crew) }; },
      stages: [
        { tell: [["b", (r) => `You let people believe that ${r.a.name} lost an important file. It was you.`], ["a", (r) => "Everyone thinks that you lost an important file. You didn't. You don't know who did, and you're tired of saying so."], ["team", (r) => `${r.a.name} lost an important file, it's said.`, (r) => `${r.a.name} loses everything.`]] },
        { after: 3, tell: [["c", (r) => `The records show that ${r.b.name} deleted the file, and not ${r.a.name}. You're going to put that right this week.`]] },
        { after: 1, tell: [["dept", (r) => `It was ${r.b.name} who lost that file, not ${r.a.name}. ${r.b.first} had to say sorry in front of the team.`]] },
      ],
    },
  ];
}
