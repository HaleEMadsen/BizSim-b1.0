// What the player presents, about once a year: a question big enough to need everything
// they've learned so far. Each takes a brief, the ideas it can call on, and what a sound
// argument tends to touch. `pool` are terms from the glossary; three of them are asked for.
// `turns` are ways in which the job can change once something has happened in the building.
{
  const C = [];
  const add = (id, area, q, rest) => C.push({ id, area, q, ...rest });

  add("three-quarters", "finance", [2, 20], {
    title: "Where the money goes",
    brief: ({ c, $ }) => `I want you to stand up in front of the heads of department and explain where our money comes from, where it goes, and what you'd change. Last quarter ${$(c.rev)} came in. Every person in that room can tell you what they spent of it, and not one of them can tell you what the others did.\n\nThen make one recommendation: a single thing that we should spend more on, or less. Not three things. One.`,
    pool: ["Gross margin", "Operating expense", "Burn rate", "Runway", "Fixed and variable costs", "Contribution margin", "Operating leverage", "Free cash flow", "Deferred revenue", "Opportunity cost", "Unit economics"],
    looks: ["Says what the largest cost is, with a figure|largest|biggest|most of|percent|%", "Separates cash from profit|cash|profit", "One clear recommendation|recommend|should|propose", "What it gives up|instead|cost of|give up|trade|at the expense", "How we'd know that it worked|measure|by the end|if .* rises|if .* falls|we'll know|target"],
    ceo: "I'd have shown one picture of a dollar cut into slices, and spent the rest of my time on a single slice. People argue with a list. They have to answer a choice. And I'd have named what we lose by it before the head who loses it could.",
  });
  add("growth-engine", "market", [2, 20], {
    title: "How we grow, and what it costs us",
    brief: ({ c, pct }) => `Revenue is ${pct(Math.abs(c.yoy))} ${c.yoy < 0 ? "below" : "above"} where it was a year ago. Half of the building thinks that's down to Sales, and the other half thinks it's in spite of them.\n\nExplain to the heads what our growth is really made of: new customers, customers who buy more, and customers who go. Then tell us where the next dollar should go, and why there. Expect Sales to disagree. Expect to be asked for the arithmetic.`,
    pool: ["Customer acquisition cost", "Customer lifetime value", "Churn", "Net revenue retention", "Payback period", "Conversion funnel", "Upselling", "Unit economics", "Recurring revenue", "Diminishing returns", "Sales efficiency", "LTV to CAC ratio"],
    looks: ["Splits growth into new, expansion and loss|new customers|expan|churn|lost|leav", "Weighs the cost of winning a customer against what they bring|acquisition|payback|lifetime|cost to win|per customer", "Picks one place for the next dollar|next dollar|invest|spend|put", "Says why not the alternative|rather than|instead|not .* because|whereas", "Names what would change their mind|unless|if .* then|risk|wrong"],
    ceo: "A bathtub. Always the bathtub. Everybody understands a tap and a plughole, and nobody wants to stand up afterwards and argue for a bigger tap while the plug's out. Then one number for each, and the money goes to whichever is cheaper to fix.",
  });
  add("price-rise", "market", [3, 20], {
    title: "Should we put our prices up?",
    brief: ({ c, $ }) => `${c.customers.toLocaleString("en-US")} customers, ${$(c.mrr)} a month between them, and we've never had an honest conversation about what we charge. I'd like you to start one.\n\nPresent the case to the heads: raise prices, leave them, or change how we charge. Pick one. Say who'd pay more, who'd leave, and what we'd do for the ones who are angry. I don't mind which you choose. I do mind if you can't tell me what happens the week after.`,
    pool: ["Price elasticity", "Value proposition", "Churn", "Price anchoring", "Grandfathering", "Price tiering", "Switching costs", "Gross margin", "Market segmentation", "Expected value", "Substitute good"],
    looks: ["Takes one position|raise|leave|keep|change|recommend", "Weighs extra income against customers lost|lose|leave|churn|offset|break-even", "Treats kinds of customer differently|small|large|segment|existing|new customers", "How it would be announced|notice|tell|letter|explain|months", "A test or a way back|pilot|test|trial|reverse|review"],
    ceo: "Work out how many customers you can afford to lose before the rise costs you money. It's nearly always more than people think, and that one number does the arguing for you. Then talk about how you'd tell them, because that's what they'll remember.",
  });
  add("survive", "strategy", [3, 20], {
    title: "What if it all goes wrong?",
    brief: ({ c, $ }) => `There's ${$(c.cash)} in the bank. Suppose that a third of our new business stopped next month and didn't come back for a year. It has happened to better companies than this one.\n\nPresent a plan to the heads: what would hurt first, what we'd do in the first month, and what we'd refuse to cut whatever happened. I want it to be a plan that we could take out of a drawer. Not a speech about resilience. If anybody says "resilience", I'm leaving.`,
    pool: ["Runway", "Scenario planning", "Stress test", "Fixed and variable costs", "Liquidity", "Concentration risk", "Contingency plan", "Burn rate", "Leading indicator", "Reduction in force", "Working capital", "Second-order effects"],
    looks: ["Works out how long the money lasts|months|runway|last|weeks", "An order of doing things|first|then|second|before", "What would never be cut, and why|never|protect|refuse|keep|not cut", "The sign that would set it off|if .* falls|trigger|signal|when|warning", "The harm the cuts do|morale|people|leave|service|damage|trust"],
    ceo: "I'd have started with the number of months. Everybody sits up at that. Then three triggers, and next to each one what we'd do that same week, decided now, while we're calm. The point of a plan like this is that nobody has to be brave later.",
  });
  add("next-leader", "people", [4, 20], {
    title: "Why people stay here, and why they go",
    brief: ({ c }) => `${c.heads} people work here, and at the present rate ${Math.round(c.turnover)} in a hundred would be gone in a year. I've heard eleven explanations. Ten of them were somebody else's fault.\n\nTell the heads why people leave, what it costs us, and one thing that they, personally, should do differently. Yes, them. In front of each other. Be fair, be exact, and wear something comfortable.`,
    pool: ["Turnover", "Employee voice", "Psychological safety", "Intrinsic motivation", "Hygiene factors", "Onboarding", "Compensation", "Key person risk", "Organizational culture", "Selection bias", "Retention", "Fundamental attribution error", "Span of control"],
    looks: ["What it costs to replace somebody|cost|replace|months|salary|hire", "Causes rather than blame|because|cause|reason|why", "Admits what the evidence can't show|don't know|might|only|guess|sample|exit", "One thing for the heads themselves|you|each of you|managers|heads", "How we'd see it working|measure|quarter|fall|ask|survey"],
    ceo: "I'd tell them the cost of one leaver, in money, and let it sit there. Then I'd say that most of us leave a manager and not a company, and look at nobody in particular. The one thing I'd ask for is small enough to do on Monday: a proper conversation, once a month, that isn't about work in progress.",
  });
  add("build-or-buy", "strategy", [5, 20], {
    title: "Build it, buy it, or leave it alone",
    brief: ({ c, $ }) => `Customers keep asking for a module that we haven't got. Engineering could build it in nine months, they say, which in their language means fifteen. There's a small company that already sells one, and would sell itself for about ${$(Math.round(c.rev / 3 / 10) * 10)}. Or we could say no and go on being good at what we're good at.\n\nPresent one of the three to the heads. I want the strongest case against your own choice as well, and I want you to be the one who makes it.`,
    pool: ["Make or buy", "Opportunity cost", "Core competence", "Integration risk", "Due diligence", "Sunk cost", "Synergy", "Return on investment", "Strategic focus", "Total addressable market", "Technical debt", "Winner's curse", "Real option"],
    looks: ["Chooses one of the three|build|buy|leave it|say no", "Compares the costs over time|cost|months|over .* years|total", "Makes the case against itself|against|critics|you could say|the best argument|however", "What it would push aside|instead|delay|give up|roadmap|opportunity", "A point at which to stop|stop|unless|if by|review|walk away"],
    ceo: "Whatever I chose, I'd have spent a third of my time on the case against it, and I'd have made it well. A room stops looking for the hole once you've shown them where it is. And I'd have doubled Engineering's estimate out loud, with a smile, before anybody else did.",
  });
  add("risk-map", "law", [6, 20], {
    title: "The three things that could sink us",
    brief: () => `Not fire and flood. The insurers can worry about those. I want the three things that could really finish this company off, in order, and what we're doing about each of them.\n\nFor each one: how likely, how bad, who owns it, and what would tell us that it had begun. And tell us which of the three we should simply live with, since we can't fix everything. The heads will all think that theirs should be first.`,
    pool: ["Concentration risk", "Single point of failure", "Data breach", "Internal controls", "Key person risk", "Business continuity", "Leading indicator", "Vendor risk", "Compliance", "Risk transfer", "Expected value", "Normalization of deviance", "Segregation of duties"],
    looks: ["Puts them in an order, with a reason|first|most|worst|order|likely", "Likelihood and damage as separate things|likely|chance|probab|how bad|impact|damage", "A name against each|own|responsible|accountable|in charge", "An early sign for each|sign|warning|we'd see|indicator|tell us", "Accepts one of them, and says why|accept|live with|can't fix|leave"],
    ceo: "Three slides, one risk on each, and the same four lines on every slide, so that they can be compared. Then I'd say plainly which one we're going to live with. It's the only part that takes nerve, and the only part that proves you've thought about it.",
  });
  add("what-we-stop", "strategy", [7, 20], {
    title: "What we should stop doing",
    brief: ({ c }) => `We've added something in every quarter since I got here. I can't remember the last time we stopped anything. ${c.heads} people, and all of them busy, which is not the same as useful.\n\nChoose one thing that the company does and shouldn't: a product, a report, a kind of customer, a habit. Show us what it costs, who'll miss it, and how we'd stop without breaking anything. Somebody in the room will love whatever you choose. Find out who before you stand up.`,
    pool: ["Sunk cost fallacy", "Opportunity cost", "Pareto principle", "Strategic focus", "Product sunset", "Cost to serve", "Change management", "Vanity metric", "Prioritization", "Bottleneck", "Diminishing returns", "Stakeholder", "Theory of constraints"],
    looks: ["Names one thing|stop|end|drop|close", "What it really costs, time included|cost|hours|time|people", "What it was for, fairly put|because|once|used to|started|reason", "What the freed time or money would do|instead|free|put into|use", "How to stop without harm|notice|gradual|move|migrate|by the end|replace"],
    ceo: "The trick is to be kind about it. Say why we began, say that it was right then, and then show what it costs now. Nobody defends a thing once you've stopped insulting it. And I'd have gone to see whoever loves it the day before, and said so in the room.",
  });

  /** What changes when the building does. `s` is what has just happened. */
  const TURNS = {
    shorter: (s) => `After ${s}, I've half the time that I thought I had. Make it three minutes at most. If you can't say it in three, we'll all suspect that you couldn't say it in ten.`,
    question: (s) => `Forget the gentle ending. After ${s}, everybody in that room will be asking one thing: does this still hold? Tell them early on what has changed, what hasn't, and whether you'd still recommend the same.`,
    worst: (s) => `One more thing, because of ${s}. I want your worst case in it, with a figure, and what we'd do. If it frightens us a little, that's fine. I'd rather be frightened by you than by the bank.`,
  };

  Object.assign(globalThis, { CAPSTONES: C, CAPSTONE_TURNS: TURNS });
}
