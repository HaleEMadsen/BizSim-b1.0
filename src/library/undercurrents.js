// What goes on underneath a quarterly meeting. Now and then two or three lines in it aren't
// quite what they seem, and afterwards the CEO asks the player what they made of it. The truth
// comes out months later, through what people did. Sometimes there was nothing to see, and
// saying so is the right answer.
//
// `lines` are [role, text]. `lead` is who really settled it, and `hid` who was keeping something
// back: each a list of roles that count as right, empty for nobody. `tells` are what gave it away.
{
  globalThis.UNDERCURRENTS = [
    {
      id: "bluff", roles: ["a", "b"],
      cast: (heads, d, crew) => { const a = d.weighted(heads, (p) => 1.6 - p.traits.integrity / 100 + p.traits.extraversion / 200); const b = d.weighted(heads.filter((p) => p !== a), (p) => (crew.isEnemy(p, a) ? 2 : 1)); return { a, b }; },
      lines: [
        [["a", () => "Before anybody asks: the thing I promised last quarter is on track. Completely on track. I couldn't be happier with it."], ["b", () => "Good. Which week?"], ["a", (r) => `(Laughs.) You'll have it, ${r.b.first}. Trust me. It's really a question of how we define 'have'.`], ["b", () => "(Writes something down.) I see."]],
        [["a", () => "I've spoken to our three largest accounts personally. They love us. There's nothing to worry about there at all."], ["b", () => "All three? I spoke to one of them yesterday."], ["a", () => "(Pauses.) Well. When I say spoken. My people have. The mood's excellent."], ["b", () => "Then I must have misheard them. Do go on."]],
      ],
      lead: ["b"], hid: ["a"],
      truth: (r) => `${r.a.name} had nothing. What had been 'completely on track' hadn't been started. ${r.b.name} had known it for a month, and was waiting to see if it'd be admitted.`,
      tells: "Big adjectives, no date. When somebody was asked a small, exact question, the answer was a joke.",
    },
    {
      id: "quiet", roles: ["a", "b", "c"],
      cast: (heads, d) => { const c = d.weighted(heads, (p) => 0.3 + p.traits.extraversion / 60); const a = d.weighted(heads.filter((p) => p !== c), (p) => 0.4 + (100 - p.traits.extraversion) / 80 + p.traits.competence / 100); const b = d.pick(heads.filter((p) => p !== a && p !== c)); return { a, b, c }; },
      lines: [
        [["c", () => "I say that we go for it. Full speed. I've said so from the start, and I'll say it again. Who's with me?"], ["b", (r) => `(Looks at ${r.a.first} before answering.) I think... it depends, doesn't it?`], ["a", () => "I'd want to see the second page first."], ["c", () => "Right. Yes. Naturally. The second page. I was going to say that."]],
        [["c", () => "It's decided, then. I'll announce it this afternoon, and we can all stop talking about it."], ["a", () => "I'd wait until Monday."], ["b", () => "(Quickly.) Monday's better. Yes."], ["c", () => "Monday. Fine. I'd been thinking of Monday."]],
      ],
      lead: ["a"], hid: [],
      truth: (r) => `${r.c.name} did the talking, and ${r.a.name} did the deciding. It's been so for a year. Every plan that has gone anywhere had passed across ${r.a.first}'s desk first.`,
      tells: "Watch who gets looked at before anyone answers, and whose one sentence changes the plan. It's seldom the one who talks most.",
    },
    {
      id: "pact", roles: ["a", "b", "c"],
      cast: (heads, d, crew) => { const pairs = heads.flatMap((a) => heads.filter((b) => b.id > a.id).map((b) => ({ a, b }))); const { a, b } = d.weighted(pairs, ({ a, b }) => (crew.isAlly(a, b) ? 4 : 1)); const c = d.weighted(heads.filter((p) => p !== a && p !== b), (p) => (crew.isEnemy(a, p) || crew.isEnemy(b, p) ? 3 : 1)); return { a, b, c }; },
      lines: [
        [["a", (r) => `Something's just occurred to me. Shouldn't ${r.c.first}'s new hires wait until after the summer? As a matter of sequencing.`], ["b", () => "That's interesting. I hadn't thought of it like that. As a matter of sequencing, it makes a great deal of sense."], ["c", () => "Nobody mentioned this to me."], ["a", () => "It's only a thought. (Doesn't look at anyone.)"]],
        [["b", () => "I wonder if we ought to look at who owns the customer data. I've no view on it. I only wonder."], ["a", () => "Funny, I was wondering that too. I happen to have a page on it. There are copies."], ["c", () => "You happen to have a page on it?"], ["b", () => "How useful. Shall we just agree it, while we're all here?"]],
      ],
      lead: ["a", "b"], hid: ["a", "b"],
      truth: (r) => `${r.a.name} and ${r.b.name} had agreed on it over lunch the day before. ${r.c.name} was the only one at the table who hadn't been told, and it was about ${r.c.first}'s department.`,
      tells: "Two people were surprised by the same idea in the same words. And somebody happened to have copies.",
    },
    {
      id: "swallowed", roles: ["a", "b"],
      cast: (heads, d) => { const a = d.weighted(heads, (p) => 0.5 + p.traits.extraversion / 100 + (100 - p.traits.agreeableness) / 100); const b = d.weighted(heads.filter((p) => p !== a), (p) => 0.4 + p.traits.agreeableness / 90 + p.traits.neuroticism / 150); return { a, b }; },
      lines: [
        [["a", (r) => `So we're agreed, and ${r.b.first}'s team will carry it. You're happy with that, ${r.b.first}?`], ["b", () => "Fine."], ["a", () => "You're sure? It's a lot."], ["b", () => "I said that it's fine. Whatever the room thinks is best. (Closes the folder.)"]],
        [["a", () => "Any objections? No? Then that's settled. That was easy!"], ["b", () => "(After a moment.) No. No objections. I'm sure that you've thought about what it does to my people."], ["a", () => "Every bit of it. Next!"], ["b", () => "Good. Then that's all right, then."]],
      ],
      lead: ["a"], hid: ["b"],
      truth: (r) => `${r.b.name} had been against it from the first minute, and didn't say so. It's been 'nearly ready' ever since. Two of their people have asked to be put on something else, with ${r.b.first}'s blessing.`,
      tells: "'Fine' twice, and a folder that closed too early. Agreement that comes at once, with no question about the details, is often a refusal with better manners.",
    },
    {
      id: "plain", roles: ["a", "b"],
      cast: (heads, d) => { const [a, b] = d.shuffle(heads); return { a, b }; },
      lines: [
        [["a", () => "I don't agree with that at all, and I'd like to say why. It takes three people that I haven't got until May."], ["b", () => "I didn't know that. If it's three people, then no. What about May?"], ["a", () => "May would work. I'll put a date on it by Friday."], ["b", () => "Thank you. That's settled my only worry."]],
        [["b", () => "That slide's wrong. Sorry. It's my slide. The second figure should be the first."], ["a", () => "Then it's worse than we thought, and I've been too cheerful. I'll redo my part tonight."], ["b", () => "I'll help. It was my mistake."]],
      ],
      lead: [], hid: [],
      truth: (r) => `There was nothing in it. ${r.a.name} and ${r.b.name} disagreed, said so, and sorted it out, and each did what they'd said they'd do. It happens. It's just harder to believe than the other thing.`,
      tells: "Figures, dates, and somebody saying 'I was wrong'. An open quarrel is often the healthiest thing in the room.",
    },
  ];
  /** How the CEO asks, once the others have gone. */
  globalThis.READING_ASKS = [
    "Shut the door a moment. You were watching, and I was talking, so you saw more than I did. Who was really running that meeting? And was anyone in there keeping something back?",
    "Before you go. I've known those people for years, and that's my problem: I see what I expect to. You're new. Who had the power in there today? And was anybody not telling us something?",
    "Walk with me. I'd like your honest opinion, and it stays with me. Whose meeting was that, really? And did anyone say less than they knew?",
  ];
  Object.assign(GLOSSARY, Object.fromEntries(Object.entries({
    "Informal power": "Influence that isn't on the org chart: whose nod people wait for.",
    "Pocket veto": "Killing something by agreeing to it and then not doing it.",
    "Pre-meeting": "The conversation before the meeting, in which the meeting is decided.",
    "Information asymmetry": "When one side knows something that matters and the other doesn't.",
  }).filter(([term]) => !GLOSSARY[term])));
}
