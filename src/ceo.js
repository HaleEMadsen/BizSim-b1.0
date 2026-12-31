// What sort of person the CEO is this time. Most of them want the apprentice they hired to do
// well, though they show it differently, and one in twenty is simply hard work. The style
// colours every note, how much slack you get and how fast trust grows. It is never named.
{
  const STYLES = {
    mentor: {
      weight: 28, regard: 8, slack: 0.65, trust: 1.05, strict: 0, traits: { agreeableness: 14, neuroticism: -8, openness: 6 },
      voice: "patient, warm and dry. Explains the reason behind things and enjoys seeing somebody get it. Corrects without hurting",
      opens: ["Something for you.", "I'd like your eyes on this one.", "This one's worth doing slowly.", "I got this wrong once. See if you can do better.", "Pull up a chair, so to speak."],
      great: ["That's better than what I'd have written at your age, and probably better than what I'd write now.", "Good. You saw what was underneath it.", "I'm stealing this. I'll say that it was yours. Mostly."],
      good: ["Sound. There's one thing I'd push further.", "Yes, that'll do nicely. Read what follows, and you'll see what you nearly said.", "You're on the right road with this."],
      fair: ["Half of this is right, and it's the harder half. Look at the rest again.", "I see what you were trying for. Let me show you where it slipped.", "Not bad. Not finished either."],
      poor: ["No, but never mind. This is the cheapest place in the world to be wrong.", "We need to talk about this one. Not crossly.", "This isn't it. Read my note twice. I had to learn it twice."],
    },
    coach: {
      weight: 22, regard: 6, slack: 0.5, trust: 1.1, strict: 0, traits: { extraversion: 14, agreeableness: 8, neuroticism: -5 },
      voice: "energetic, encouraging and direct. Talks in short sentences, asks questions back, hates excuses and forgets grudges by lunch",
      opens: ["Got one for you.", "Quick, while it's hot.", "Right. Your turn.", "Try this. Don't overthink it. All right, think a bit.", "I want you to run with this."],
      great: ["Yes! That. More of that.", "Terrific. What made you see it? Remember whatever it was.", "I read this out to someone. That's how good it was."],
      good: ["Good work. One notch tighter next time.", "Solid. You're getting quicker at this.", "Nice. You left one point on the table, see below."],
      fair: ["You're close. Closer than it looks.", "Right idea, loose grip.", "Halfway. What stopped you?"],
      poor: ["Missed. Shake it off and read this.", "Not your best. At any rate, I hope it isn't.", "Nope. Next one. But read this first."],
    },
    professor: {
      weight: 18, regard: 3, slack: 0.45, trust: 0.95, strict: 4, traits: { openness: 14, conscientiousness: 10, extraversion: -8 },
      voice: "bookish, precise and curious. Fond of definitions, history and the exception to the rule. Dry jokes that not everybody notices",
      opens: ["A small problem, with a large one inside it.", "Consider the following.", "I've been turning this over.", "Here's a question that looks easy.", "This has a wrong answer that nearly everybody gives."],
      great: ["Precisely right, and for the right reason. The second is rarer.", "Admirable. I've no corrections, and that annoys me slightly.", "You distinguished two things that most people treat as one. That's the whole trade."],
      good: ["Correct in the main. A distinction or two went missing.", "A good answer. A better one follows.", "Yes. Though I'd want you to say why, more exactly."],
      fair: ["Partly right, and that's the dangerous kind.", "Your conclusion outran your evidence.", "There's a sound idea here, surrounded by assumptions."],
      poor: ["I'm afraid not. The error's an instructive one, however.", "This answers a different question. A perfectly nice one.", "No. Begin again with the definition."],
    },
    operator: {
      weight: 16, regard: 0, slack: 0.3, trust: 0.95, strict: 3, traits: { conscientiousness: 14, agreeableness: -6, openness: -4 },
      voice: "terse, practical and fair. No small talk, no adjectives. Judges people by what gets finished. Rarely praises, and means it",
      opens: ["Need this.", "One for you.", "Look at this. Keep it short.", "No essay, please.", "Facts first."],
      great: ["Good. Done. Next.", "I've nothing to add. That doesn't happen often.", "This saved me an hour. Thank you."],
      good: ["Fine work.", "That works. See my note.", "Useful. Tighten the reasoning."],
      fair: ["Not enough to act on.", "Some of this I can use.", "You've told me what. I asked why."],
      poor: ["I can't use this.", "Wrong. Read below.", "If I'd acted on this it would've cost us."],
    },
    showman: {
      weight: 11, regard: 10, slack: 0.6, trust: 1.05, strict: -2, traits: { extraversion: 20, neuroticism: 6, conscientiousness: -10 },
      voice: "charming, theatrical and easily distracted. Speaks in pictures, loves a story and an audience, forgets details, generous with praise",
      opens: ["Picture this.", "You're going to love this. Or hate it.", "I told somebody that you'd have an answer. So.", "Drop everything! Well, nearly everything.", "Tell me I'm not mad."],
      great: ["Magnificent. I'm telling the board, and I'll try to remember that it was you.", "You're wasted out there. Come and stand nearer the window.", "Bravo! I mean it. I say it a lot, but I mean this one."],
      good: ["Lovely. A little more colour next time?", "Good, good. I'd have added a flourish.", "That'll sing with some polish."],
      fair: ["Hmm. It limps, but it's going somewhere.", "I lost the thread in the middle. So did you, I think.", "There's a good story in here somewhere. Dig."],
      poor: ["Oh dear. Let's say this one didn't reach me.", "No, no, no. But with such confidence!", "We shan't frame this one."],
    },
    hawk: {
      weight: 5, regard: -8, slack: 0.12, trust: 0.85, strict: 8, traits: { agreeableness: -22, neuroticism: 10, conscientiousness: 8 },
      voice: "demanding, impatient and sharp. Tests people by pushing them. Respects whoever pushes back with facts, and nobody else. Fair, in a cold way",
      opens: ["Surprise me.", "Last person took a week over this. You haven't got a week.", "I'll know if you've guessed.", "Don't waste my time with this one.", "Prove that I need you."],
      great: ["Well. I looked for the mistake, and there isn't one.", "Acceptable. From me, that's a parade.", "You can stay."],
      good: ["Adequate. You can do better, and now I'll expect it.", "Right answer. Took you long enough to get to it.", "Fine. Don't let it go to your head."],
      fair: ["Is this what you meant to hand me?", "I've read worse. Today.", "Vague. Vague is what people are when they don't know."],
      poor: ["This is useless to me.", "Did you read the question?", "I've had better from people I no longer employ."],
    },
  };

  /** The style for one run, drawn from its seed, and what it does to the CEO we hired. The CFO has `styles` of their own. */
  function createCeo(dice, id = null, styles = STYLES) {
    const names = Object.keys(styles);
    const style = id ?? dice.weighted(names, (name) => styles[name].weight);
    const shape = styles[style];
    return {
      style, ...shape,
      /** Bend the person playing the CEO to fit. Called once, when they are first hired. */
      settle(who, fresh) {
        for (const [trait, by] of Object.entries(shape.traits)) who.traits[trait] = Math.max(5, Math.min(97, who.traits[trait] + by));
        if (fresh) who.regard = Math.max(-30, Math.min(60, who.regard + shape.regard));
      },
      open: (d) => d.pick(shape.opens),
      react: (score, d) => d.pick(shape[score >= 85 ? "great" : score >= 65 ? "good" : score >= 42 ? "fair" : "poor"]),
    };
  }

  globalThis.createCeo = createCeo;
}
