// The general library, part three: where to compete, and what customers will pay for.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const S = "strategy", K = "market";
  const add = (id, area, rest) => LIBRARY.push({ id, area, ...rest });

  add("forces", S, { q: [1, 8], size: 2, title: "Who eats our profit?",
    brief: "Profit gets eaten by whoever has power over you. Five sorts of people can eat ours: rivals, newcomers, substitutes, suppliers and customers. Rank them by how hungry they are today, and defend the first.",
    rank: { ask: "Most dangerous to our margins first.", items: ["Rivals already selling much the same thing", "Substitutes: a spreadsheet and a patient person", "Newcomers with a cheaper version", "Customers strong enough to demand discounts", "The company that rents us our servers"] },
    looks: ["how easily customers can switch|switch|leave|lock|cost", "few or many of them|few|many|concentrat|one|depend", "who can copy us|copy|enter|barrier|cheap|new"],
    views: { sales: "Rivals. I've met their salespeople. They smile too much.", coo: "Don't dismiss the servers. We couldn't move in under a year." },
    ceo: "Reasonable people order the middle differently. But most firms our size lose more sales to 'we'll manage as we are' than to any rival. The spreadsheet never sends a salesperson, never fails and is already paid for. Know who you're really up against before you write the brochure.",
    teach: ["Porter's five forces", "Barriers to entry", "Substitute good"] });

  add("price-war", S, { q: [3, 20], size: 2, critical: 2, title: "They've cut their price by a third",
    roll: (d) => ({ m: d.int(68, 78, 2), cut: d.int(10, 20, 5) }),
    brief: (x) => `Our nearest rival has cut prices by a third. Sales wants to answer with ${x.v.cut}%. Our gross margin is ${x.v.m}%. How much more would we have to sell to be no worse off, and do we follow?`,
    calc: [["Extra volume needed to earn the same gross profit", (x) => (x.v.cut / (x.v.m - x.v.cut)) * 100, "%", 5]],
    pick: [["Hold the price, and offer something only to the customers who'd really leave", 3, "A scalpel. Not a flood."], ["Match the cut in full, before our customers have time to compare", 0, "Two firms compete to see who can be poorest."], ["Cut everywhere, as Sales asks", 1, "Loyal customers will thank you for the discount they never asked for."], ["Raise our price", 2, "Mad, and occasionally right. You'd need a very good reason."]],
    looks: ["why they did it|why|desperate|cash|losing|reason", "margin arithmetic|margin|volume|more|gross", "compete on something else|service|value|quality|different|switch"],
    views: { sales: "I've lost two deals this week. Two! I need something to wave.", cfo: "A cut is easy to give and nearly impossible to take back.", coo: "Their support line now has a forty-minute wait. I rang it." },
    ceo: "We hold. A small cut needs a great deal of extra volume, and the rival can follow by teatime. A price cut that deep usually means pain. I'd rather find out whose. We'll let Sales fight for a named few, with an end date on the paper.",
    teach: ["Price war", "Contribution margin", "Price elasticity"] });

  add("moat", S, { size: 1, title: "What if they copied everything?",
    brief: "Suppose a rich company copied our whole product tomorrow, down to the buttons. Why would a customer stay? List honest reasons only. I've heard the others.",
    write: "Your honest reasons, and which is strongest.",
    looks: ["their data and habits are here|data|history|habit|switch|move", "trust and service|trust|service|support|relationship|brand", "connections to other tools|connect|integrat|network|partner", "what isn't a reason|not|feature|copy|price"],
    views: { coo: "They'd need two years to copy the ugly parts. The ugly parts are what works.", sales: "They'd stay for me, obviously." },
    ceo: "Their history lives here, their people know how it works, and moving is a weekend nobody wants. That's it. Features aren't a wall, they're a paint colour. So whatever makes our service more useful the longer you've had it is worth more than whatever's shiny this quarter.",
    teach: ["Economic moat", "Switching costs", "Competitive advantage"] });

  add("buy-rival", S, { q: [4, 20], fit: (c) => (c.cash > c.rev * 0.7 && !c.cutting ? 1.6 : 0.3), size: 3, critical: 3, title: "A small rival is for sale",
    roll: (d, c) => { const rev = Math.round(c.arr * d.between(0.04, 0.08) / 50) * 50; return { rev, multiple: d.int(5, 8), churn: d.int(18, 30, 2) }; },
    brief: (x) => `A small rival would sell to us. It earns ${x.$(x.v.rev)} a year and wants ${x.v.multiple} times that. It loses ${x.v.churn}% of its customers every year, and its founder is tired. Sales is in love. What's it going to cost, and should we?`,
    calc: [["The price, in $K", (x) => x.v.rev * x.v.multiple, "$K", 2], ["Revenue left after two years if nothing's done about leaving customers, in $K", (x) => x.v.rev * (1 - x.v.churn / 100) ** 2, "$K", 4]],
    pick: [["Not at that price: offer less", 3, "You've let the seller bet on their own story."], ["Buy it before somebody else does, and worry about the price afterwards", 1, "The most expensive sentence in business."], ["Leave it, and win the customers one by one", 2, "Slower and cheaper. They're leaving anyway."], ["Buy it, because it makes us bigger", 0, "So does lunch."]],
    looks: ["what we're really buying|customers|people|product|buying", "the leaving customers|churn|leav|lose|leak", "the work of joining two firms|integrat|team|culture|merge|distract"],
    views: { sales: "Sixty customers in a day! It'd take me a year.", cfo: "We'd be paying for a bath with the plug out.", coo: "Two products. One of me.", hr: "Eleven people who chose not to work for us." },
    ceo: "I'd offer less, half now and half in two years if the customers are still there. If the founder refuses, that tells me what the founder thinks will happen. More purchases destroy value than create it, mostly because the buyer pays today for savings they'll have to work for tomorrow.",
    teach: ["Earn-out", "Synergy", "Winner's curse"] });

  add("partner-or-not", S, { q: [2, 20], size: 2, title: "A very large friend",
    roll: (d) => ({ cut: d.int(20, 35, 5) }),
    brief: (x) => `A company forty times our size wants to sell our product under its own name. It keeps ${x.v.cut}% and all the customers' names. It would be our biggest channel by the end of the year. Tempting. What would worry you?`,
    pick: [["Do it for one region for a year, and insist on knowing the customers", 3, "You learn if it's a friend before you lean on it."], ["Sign it all: they have more salespeople than we'll ever have", 1, "Then you've one customer. It's them."], ["Refuse", 2, "Independent and slower. Not foolish."], ["Sign and build our own channel secretly", 0, "They've more lawyers than we have chairs."]],
    looks: ["depending on one partner|depend|one|power|control", "not knowing the customer|customer|name|data|relationship", "could they copy us|copy|build|replace|learn", "an exit|exit|year|end|clause|trial"],
    views: { sales: "It would triple my reach. And abolish me, eventually.", cfo: "We'd earn less from each and spend nothing to find them. It might still be good arithmetic.", coo: "They'll want a special version. They always do." },
    ceo: "A trial, one region, and we get the names. A channel you don't control is a tap with someone else's hand on it. The first year they'll be charming. In the third they'll ask for forty percent, or they'll have built their own. You want to still be able to say no by then.",
    teach: ["Channel partner", "White label", "Bargaining power"] });

  add("swot-honest", S, { q: [1, 6], size: 2, title: "Not that again",
    brief: "The board wants a SWOT. I loathe them, because everybody writes 'our people' under strengths. Write me one line for each box that would be false for our rivals or uncomfortable for me.",
    write: "Strength, weakness, opportunity, threat. One line each.",
    looks: ["a strength others lack|strength|better|only|we", "an uncomfortable weakness|weak|slow|depend|loss|poor", "an opportunity outside us|opportunit|market|law|change|demand", "a threat with a name|threat|rival|price|economy|large"],
    views: { hr: "Please don't write 'our people'. I'm people, and it embarrasses me.", cfo: "Weakness: we've never once finished a budget year as planned." },
    ceo: "If the line would be just as true of anyone else, it isn't a strength, it's a decoration. Strengths and weaknesses are inside, and we can change them. Opportunities and threats are outside, and we can only prepare. The useful part isn't the four boxes. It's asking which weakness meets which threat.",
    teach: ["SWOT analysis", "Internal and external factors", "Core competency"] });

  add("say-no", S, { size: 1, title: "Four good ideas",
    brief: "We've money and people for one of these this year, done properly. All four have a passionate defender. Rank them, and tell me what you'd say to whoever came second.",
    rank: { ask: "The one we do first at the top.", items: ["Fix the slow setup that a third of new customers complain about", "Build the report that our largest customers keep asking for", "Launch in a second country", "Redesign the logo and website"] },
    looks: ["stop the leak before filling the bath|keep|leav|leak|existing|setup", "focus has a cost|focus|one|spread|cost|no", "an honest answer to second place|second|next|later|because|when"],
    views: { sales: "Second country. I've bought a phrasebook.", coo: "The slow setup is embarrassing. I'd do it for nothing.", cfo: "I note that the logo has a defender." },
    ceo: "Setup first. Every customer we win passes through it, so mending it improves everything after. To second place I'd say: 'You're next, and here's what would change my mind sooner.' Strategy isn't choosing between good and bad. Any fool can. It's saying no to something good, and to somebody's face.",
    teach: ["Opportunity cost", "Strategic focus", "Prioritization"] });

  add("scenario", S, { q: [3, 20], size: 2, critical: 2, title: "Three futures",
    brief: "I don't want a prediction. I want three futures for next year: one good, one bad, one strange. For each, what would we notice first, and what would we do? The noticing is the part that I care about.",
    write: "Three futures, each with an early sign and a response.",
    looks: ["a clearly bad case|bad|worst|recession|lose|fall", "an odd case|strange|unexpected|new|sudden|law|virus|war", "early warning signs|sign|notice|first|indicator|watch|see", "a decision tied to each|would|do|cut|hire|invest|prepare"],
    views: { cfo: "In my bad one, customers pay late before they leave. Watch the receivables.", coo: "In mine, everything works except the one supplier we forgot we had." },
    ceo: "Forecasts are for people who enjoy being wrong. What I need is to have thought about it once already, on a calm day. When customers start paying ten days later, I want us to know which future that belongs to. Then we act in week two, and the others start arguing in month three.",
    teach: ["Scenario planning", "Leading indicator", "Contingency plan"] });

  add("first-mover", S, { q: [2, 20], size: 1, title: "They launched first",
    brief: "A rival has launched exactly what we were six weeks from finishing. Our team is crushed. Do we rush ours out now, finish it properly, or drop it?",
    pick: [["Talk to those who've tried theirs, and mend what they hate", 3, "They've paid for our market research."], ["Launch tomorrow with what we've got, and mend it in front of the customers", 1, "Second and broken."], ["Drop it", 1, "If it was worth doing on Monday, it may still be on Tuesday."], ["Carry on as if nothing had happened", 2, "Better than panic. Still deaf."]],
    looks: ["being first isn't winning|first|second|late|better|google", "learn from their mistakes|learn|mistake|customer|review|complain", "lift the team|team|morale|tell|crushed"],
    views: { sales: "Six weeks is forever!", coo: "Mine works. I've tried theirs. It lost my file." },
    ceo: "Take the six weeks. The first through the wall gets a lot of plaster in the hair. Nobody remembers who made the first search engine, or the first anything. What matters is who was there when the customers had worked out what they wanted. Tell the team that. Then get them ten people who've used the other one.",
    teach: ["First-mover advantage", "Fast follower", "Sunk cost fallacy"] });

  add("market-size", S, { q: [1, 12], size: 2, title: "How big is big?",
    roll: (d) => ({ firms: d.int(60, 140, 10), fit: d.int(20, 40, 5), pay: d.int(8, 16), share: d.int(4, 8) }),
    brief: (x) => `A deck claims that our market is '$90 billion'. Do it from the ground up. There are ${x.v.firms},000 firms of the right size. About ${x.v.fit}% have the problem that we solve. They'd pay about $${x.v.pay}K a year. We might win ${x.v.share}% of those.`,
    calc: [["All the firms with the problem, in $M a year", (x) => (x.v.firms * x.v.fit * x.v.pay) / 100, "$M", 3], ["What we could realistically earn, in $M a year", (x) => (x.v.firms * x.v.fit * x.v.pay * x.v.share) / 10000, "$M", 4]],
    looks: ["which assumption is weakest|assum|weak|guess|share|sensitive", "why the big figure is useless|90|billion|everyone|total|useless"],
    views: { sales: "Ninety billion looked better on the slide.", cfo: "'One percent of a huge market' has buried more companies than plague." },
    ceo: "Now I believe it, because I can argue with each number. A figure from above can't be argued with. It can only be admired. The share is the weakest guess, so that's where I'd send someone to ask actual customers. And if the honest number's still big enough, we don't need the dishonest one.",
    teach: ["Total addressable market", "Serviceable obtainable market", "Bottom-up estimate"] });

  add("platform-risk", S, { q: [3, 20], size: 2, critical: 2, title: "One landlord",
    roll: (d) => ({ up: d.int(12, 25), save: d.int(20, 40, 5) }),
    brief: (x) => `Everything that we run sits on one supplier's machines. They've announced that prices rise ${x.v.up}% next year. Engineering says that moving would take nine months and save ${x.v.save}% after that. Sales says customers wouldn't notice either way. What do we do?`,
    pick: [["Negotiate a long contract now, and make the next things we build easy to move", 3, "Cheap today, free tomorrow."], ["Move everything", 1, "Nine months of building nothing customers can see."], ["Pay", 1, "And pay again next year."], ["Split everything evenly across two suppliers, so that neither can squeeze us", 1, "Twice the complexity. Not half the risk."]],
    looks: ["what nine months would cost|nine|month|opportunity|instead|build", "power in the negotiation|negotiat|leverage|commit|contract|discount", "lowering the cost of leaving|move|portable|lock|later|option"],
    views: { coo: "Give me nine months and I'll give you a slightly cheaper version of today.", cfo: "They'll discount for a three-year promise. They always do." },
    ceo: "We negotiate. We don't have to move, but it helps enormously if they think that we could. And quietly we stop building things that only work with them. You can't always avoid having a landlord. You can avoid nailing the furniture to the floor.",
    teach: ["Vendor lock-in", "BATNA", "Switching costs"] });

  add("exit-line", S, { q: [5, 20], size: 2, critical: 2, title: "The product nobody will kill",
    roll: (d) => ({ rev: d.int(2, 5), eng: d.int(12, 20) }),
    brief: (x) => `Our oldest side product brings in ${x.v.rev}% of revenue and takes ${x.v.eng}% of the engineers' time. The people who use it adore it. Its creator still works here. Kill it, keep it or sell it?`,
    pick: [["Close it with a year's notice, help customers move, and thank its creator in public", 3, "A good death. Few products get one."], ["Keep it: the customers who use it love it, and it costs us very little", 1, "The engineers' time is spent before you see it."], ["Close it next month", 0, "The people who trusted you longest get the least warning."], ["Try to sell it first, with a deadline", 2, "Worth one phone call. Not a year."]],
    looks: ["the hidden cost|engineer|time|cost|hidden|effort", "decency towards users|notice|help|move|migrate|users", "what those people could do instead|instead|opportunity|other|free"],
    views: { coo: "I wrote the first version. I'd like that noted. I'd also like it dead.", sales: "Eleven customers. They all have my mobile number." },
    ceo: "We close it, kindly and slowly. Nothing's so hard to kill as something that nearly pays. It never fails enough to embarrass anyone, so it lives for ever, and eats the best people. Every new thing you begin should come with an answer to 'how would we know when to stop?'",
    teach: ["Product sunset", "BCG matrix", "Opportunity cost"] });

  add("open-second", S, { q: [3, 20], fit: (c) => (c.cutting ? 0.2 : 1), size: 2, title: "A second office?",
    roll: (d) => ({ rent: d.int(180, 320, 20), people: d.int(8, 14) }),
    brief: (x) => `Three of our customers are in another city, and Sales wants an office there. Rent is $${x.v.rent}K a year, plus ${x.v.people} people who cost $110K each. If every $100 of new yearly revenue costs us $25 to serve, how much must it bring in to pay for itself?`,
    calc: [["Yearly cost, in $K", (x) => x.v.rent + x.v.people * 110, "$K", 2], ["Yearly revenue needed to cover it, in $K", (x) => (x.v.rent + x.v.people * 110) / 0.75, "$K", 3]],
    pick: [["Send two people for six months, with no office", 3, "A suitcase before a lease."], ["Open it: being there in person is how one shows that one's serious", 1, "On three customers and a hunch."], ["Refuse", 1, "You'll never know. Perhaps you'd rather not."]],
    looks: ["test it cheaply|test|small|trial|two|cheap|first", "what must be true|need|must|true|assum|customers"],
    views: { sales: "You can't sell to people you never see.", cfo: "You can. We've been doing it by telephone for years.", hr: "Every office becomes its own small country. With its own coffee." },
    ceo: "Two people, a rented desk and six months. If they can fill their diaries, we'll talk about a door with our name on it. A lease is a five-year promise made on the strength of a good lunch. Always find the cheapest way to be wrong first.",
    teach: ["Break-even point", "Pilot test", "Fixed and variable costs"] });

  add("pre-mortem", S, { q: [2, 20], size: 1, title: "It's a year from now, and it failed",
    brief: "Our biggest project starts on Monday. Everyone's delighted with it. Imagine that it's a year from now and it was a disaster. Write its obituary: what killed it?",
    write: "Three causes of death, likeliest first, and how to prevent the first.",
    looks: ["a cause in people, not only technology|people|team|left|manager|busy|nobody", "customers didn't want it|customer|want|need|use|demand", "time and money ran out|time|late|money|budget|scope", "prevention|prevent|check|first|before|avoid|so"],
    views: { coo: "It was late, because we said yes to four additions in March.", hr: "Its leader left, and nobody had written anything down.", sales: "I sold something slightly different. Sorry. In advance." },
    ceo: "Look how easy that was. Ask people, 'What could go wrong?' and they say nothing, because it sounds disloyal. Ask, 'It's dead. What killed it?' and they turn into detectives. My money's on the four additions in March. So now we've a rule: anything added means something else removed.",
    teach: ["Pre-mortem", "Scope creep", "Optimism bias"] });

  add("exit-offer", S, { q: [9, 20], size: 2, critical: 3, lvl: 1, title: "A quiet offer",
    roll: (d) => ({ up: d.int(22, 40, 2) }),
    brief: (x) => `This one stays in this room. A larger firm has asked, very politely, whether we'd consider an offer ${x.v.up}% above our market value. My shares would make me rich. So I'm the last person whose judgement you should trust. What do I do, in order?`,
    rank: { ask: "First thing first.", items: ["Tell the board today", "Bring in outside lawyers and bankers with no stake in it", "Work out what we'd be worth if we stayed alone", "Ask what others might pay", "Decide, and tell the staff before the newspapers do"] },
    looks: ["the CEO's own interest|conflict|rich|interest|yourself|shares", "duty to the owners|shareholder|owner|duty|board", "secrecy and inside trading|secret|insider|trade|quiet|confiden"],
    views: { cfo: "I've been told, so I can't sell a single share. Neither can you, now." },
    ceo: "Board, today. It's their company to sell, not mine. Then people who are paid the same whatever happens, then our own value, then the others. I'll be tempted twice: by the money, and by wanting to stay the boss. Both would feel like wisdom. That's what a board's for. And you may not breathe a word or buy a share.",
    teach: ["Fiduciary duty", "Takeover premium", "Insider trading"] });

  add("why-buy", K, { q: [1, 10], size: 2, title: "Why do they really buy?",
    brief: "Marketing says that they buy us for our features. I asked nine customers what happened on the day they decided. Seven described a disaster: a lost file, a missed order, a shouting boss. What are we really selling, and what would you put at the top of our website?",
    write: "What we sell, and one sentence for the top of the page.",
    looks: ["relief from a problem|relief|problem|disaster|sleep|fear|pain", "their words, not ours|their|words|customer|they", "a plain sentence with no jargon|never|again|lose|you|your"],
    views: { sales: "I ask them about the worst day they've had. Then I stop talking.", coo: "I'd still like to mention the features. There are ninety." },
    ceo: "'Never lose an order again.' That kind of thing. Nobody wants a drill, they want a hole. Really they want the shelf up, and to be admired for it. Nobody has ever bought ninety features. They bought one evening without a phone call.",
    teach: ["Jobs to be done", "Value proposition", "Pain point"] });

  add("price-test", K, { q: [2, 20], size: 2, critical: 2, title: "Should we put the price up?",
    roll: (d) => ({ up: d.int(8, 15), leave: d.int(3, 6), n: 200, price: d.int(400, 700, 50) }),
    brief: (x) => `Take ${x.v.n} customers paying $${x.v.price} a month. If we raise the price by ${x.v.up}%, we think ${x.v.leave}% of them would leave. Are we better off? And whom do we not raise it for?`,
    calc: [["Monthly revenue before", (x) => x.v.n * x.v.price, "$", 1], ["Monthly revenue after", (x) => x.v.n * (1 - x.v.leave / 100) * x.v.price * (1 + x.v.up / 100), "$", 2]],
    pick: [["New customers now, old ones with notice", 3, "You learn first, then you ask your friends."], ["Raise it for everybody tomorrow", 1, "The sum works. The post bag won't."], ["Never raise it", 0, "Costs rise every year. Standing still is a discount."], ["Raise it silently, see who notices, and give those ones the old price back", 0, "All of them. On social media."]],
    looks: ["the guess about who leaves|guess|assum|uncertain|leave|test", "long-standing customers|old|loyal|notice|existing|reason", "a price says something|signal|value|quality|cheap"],
    views: { sales: "Please, no. I've just told someone it would never go up.", cfo: "We've not raised it in two years. Our landlord has. Twice.", coo: "Those who pay least complain most. I've a chart." },
    ceo: "The sum says yes, and with room to be wrong. Most young companies charge too little, because the person setting the price is afraid of the person paying it. New customers first. Old ones get three months' warning and a reason that isn't a lie. Whoever told someone 'never' may go and explain it.",
    teach: ["Price elasticity", "Grandfathering", "Churn"] });

  add("segments", K, { q: [2, 16], size: 2, title: "Three sorts of customer",
    roll: (d) => ({ s: d.int(3, 4), m: d.int(11, 14), l: d.int(60, 80, 5) }),
    brief: () => "I can only chase one sort of customer next year. The table shows what each brings in over its life, and what it costs to win. Which one, and what do we do with the others?",
    table: (x) => [["", "Small", "Middling", "Large"], ["Lifetime profit", `$${x.v.s}K`, `$${x.v.m * 4}K`, `$${x.v.l * 4}K`], ["Cost to win", "$2K", `$${x.v.m}K`, `$${Math.round(x.v.l * 1.9)}K`], ["Months to sign", "Under 1", "3", "11"]],
    calc: [["Lifetime profit for each dollar spent: small", (x) => x.v.s / 2, "x", 5], ["Middling", () => 4, "x", 3], ["Large", (x) => (x.v.l * 4) / Math.round(x.v.l * 1.9), "x", 5]],
    pick: [["Middling: chase them, let small ones serve themselves, and take large ones that come to us", 3, "Focus isn't refusing money. It's not running after it."], ["Large: they pay the most, and one good name brings in the next", 1, "In eleven months. If their lawyer likes our lawyer."], ["Small: they sign quickly", 1, "And leave as quickly."], ["All three", 0, "I said one."]],
    looks: ["payback and time|month|time|payback|return|cash", "what we do with the rest|self|rest|others|small|large"],
    views: { sales: "One large one would make my year. It'd also be my whole year.", cfo: "Four dollars back for each one spent. Do that until it stops.", coo: "Large ones want a meeting about the meeting." },
    ceo: "The middle. It returns four dollars for each one we spend and it pays inside the year. Large customers are flattering, and flattery's a poor reason to starve for eleven months. Small ones can buy from the website and never meet us. I expect they'd prefer it.",
    teach: ["Market segmentation", "LTV to CAC ratio", "Payback period"] });

  add("funnel", K, { size: 2, title: "Where do they vanish?",
    roll: (d) => ({ v: 20000, t: d.int(5, 7), a: d.int(18, 26, 2), b: d.int(28, 36, 2) }),
    brief: (x) => `${x.v.v.toLocaleString("en-US")} people visited our website last month. ${x.v.t}% began a trial. Of those, ${x.v.a}% used it more than once. Of those, ${x.v.b}% paid. Marketing wants to spend $50K on more visitors. Is that where you'd spend it?`,
    calc: [["Trials started", (x) => (x.v.v * x.v.t) / 100, "", 2], ["Customers who paid", (x) => (x.v.v * x.v.t * x.v.a * x.v.b) / 1e6, "", 6]],
    pick: [["On the trial, where nearly everyone gives up", 3, "Mend the bucket, then turn on the tap."], ["On more visitors, since everything else follows from the number at the top", 0, "To be ignored in greater numbers."], ["On salespeople to ring every trial", 2, "Costly, and you'd learn why they stop."], ["On a discount", 1, "They left before they ever saw the price."]],
    looks: ["the weakest step|weak|biggest|step|drop|once|back", "find out why before mending|why|ask|watch|find|because", "doubling one step doubles all|double|improve|twice|multipl"],
    views: { sales: "They try it alone at eleven at night, get stuck and go to bed.", coo: "The third screen asks for their tax number. I've questioned it before." },
    ceo: "The trial. Out of a hundred who begin, about eighty never return. Double that and you double sales without a single new visitor. Everybody wants to buy traffic because it's easy to buy. Take that tax number off the third screen, then watch five people use it. In silence. It's agony, and it's worth fifty thousand.",
    teach: ["Conversion funnel", "Activation rate", "Bottleneck"] });

  add("survey-trap", K, { size: 1, title: "Ninety-two percent satisfied",
    roll: (d) => ({ sent: 800, back: d.int(48, 72) }),
    brief: (x) => `The survey says that 92% of our customers are satisfied. We sent it to ${x.v.sent} and got ${x.v.back} back. We only sent it to people who've been with us for over a year. Marketing would like to put it on a poster. May they?`,
    calc: [["Share who answered", (x) => (x.v.back / x.v.sent) * 100, "%", 3]],
    pick: [["No: we only asked those who stayed", 3, "You surveyed the survivors."], ["Yes: 92% is 92%, and our rivals quote theirs without a blush", 0, "Of the people who like us enough to answer."], ["Yes, with small print", 1, "'92% of those who hadn't left.'"], ["Send it again until more answer", 2, "Better, if you also ask those who left."]],
    looks: ["who was left out|left|gone|missing|only|survivor", "a small and willing sample|sample|few|answer|response|bias", "a better question|ask|why|recommend|left|call"],
    views: { sales: "I was hoping to use it on Thursday.", coo: "I've a folder of people who didn't fill it in. They wrote to me directly." },
    ceo: "No poster. In the war they studied where the returning bombers had been hit, and wanted armour there. A statistician told them to armour the other places, because the planes hit there hadn't come home. Our missing customers are those planes. Ring ten who left. It'll be the most useful unpleasant afternoon of the year.",
    teach: ["Survivorship bias", "Response bias", "Net promoter score"] });

  add("ad-spend", K, { q: [2, 20], size: 2, title: "Half of it is wasted",
    roll: (d) => ({ a: d.int(28, 40, 2), b: d.int(16, 24, 2), c: d.int(6, 12, 2) }),
    brief: () => "We spend $240K a quarter on advertising in three places. Marketing would like to add another $80K, split evenly. Here's last quarter.",
    table: (x) => [["", "Search adverts", "Trade shows", "Podcast"], ["Spent", "$80K", "$80K", "$80K"], ["New customers", `${x.v.a}`, `${x.v.b}`, `${x.v.c}`]],
    calc: [["Cost per customer from search, in $K", (x) => 80 / x.v.a, "$K", 4], ["Cost per customer from the podcast, in $K", (x) => 80 / x.v.c, "$K", 4]],
    pick: [["Move money towards search in steps, and watch what the next dollar brings", 3, "The next dollar never works as hard as the last."], ["Split it evenly, as asked, so that we don't depend on only one of them", 0, "Fairness. To podcasts."], ["Put everything into search", 1, "The first thirty customers were the easy ones."], ["Stop advertising", 1, "Then who'll tell them?"]],
    looks: ["the next dollar, not the average|next|marginal|average|diminish|extra", "some effects are hard to see|brand|hear|track|attribut|later|also", "quality of customers|quality|stay|size|worth|lifetime"],
    views: { sales: "Trade show people sign larger contracts. That isn't in the table.", cfo: "'It builds awareness' is what people say when I ask for a number." },
    ceo: "Shift it in steps. The average tells you what the last eighty thousand did. It doesn't tell you what the next will do. And ask whether the trade show customers are bigger, because a table with one row of results is an opinion wearing numbers. I'd keep a little for the podcast. I like the host. That's not strategy, and at least I know it.",
    teach: ["Customer acquisition cost", "Diminishing returns", "Attribution"] });

  add("cust-loss", K, { q: [2, 20], size: 1, critical: 2, title: "They left without a word",
    roll: (d) => ({ pay: d.int(40, 90, 10) }),
    brief: (x) => `A customer paying $${x.v.pay}K a year has just left. Nobody saw it coming. Looking back: their use fell by half in the spring, their usual contact left in the summer, and they stopped opening tickets in autumn. What should have rung a bell, and what do we build?`,
    rank: { ask: "Which sign was the loudest? Loudest first.", items: ["The person who chose us left", "They use it half as much", "They've stopped complaining", "They paid a week late once"] },
    looks: ["a warning that someone acts on|alert|warning|score|flag|someone|call", "silence isn't satisfaction|silen|quiet|stop|complain", "act within days|week|day|soon|early|within"],
    views: { coo: "I was pleased when the tickets stopped. I thought we'd done well.", sales: "I sent a fruit basket in December. Possibly to someone who'd left." },
    ceo: "When our champion leaves, we've a new customer who never chose us. That's the bell. Then falling use, then silence. People who complain still hope. The ones who've gone quiet are reading somebody else's brochure. So: when any of those happen, somebody rings within three days. A person, not an email.",
    teach: ["Churn", "Customer health score", "Leading indicator"] });

  add("discount-habit", K, { q: [3, 20], size: 1, title: "End of quarter, twenty percent off",
    roll: (d) => ({ part: d.int(55, 70, 5) }),
    brief: (x) => `${x.v.part}% of our sales now close in the last two weeks of the quarter, nearly all with a discount. Sales calls it hustle. What have we taught our customers?`,
    pick: [["To wait. Tie discounts to something we want, such as paying up front, and never to the calendar", 3, "Give, but get."], ["To love a bargain. Carry on", 0, "They do, and they've told their friends."], ["Forbid all discounts", 1, "Brave. The next two weeks will be exciting."], ["Give everybody the discount all quarter, so that there's no rush at the end", 0, "Congratulations, it's now the price."]],
    looks: ["they've learned to wait|wait|learn|expect|train|taught", "trading, not giving|return|exchange|prepay|longer|trade|get", "how Sales is paid|commission|bonus|quota|incentive|paid"],
    views: { sales: "Everyone does it! Which I hear, now, as I say it.", cfo: "I can tell what week it is by the size of the discount." },
    ceo: "To wait until the twentieth of the last month. They're not foolish, we trained them. From now on a discount buys something: a longer contract, money up front, a customer who'll speak for us. And part of the fault's in my own bonus plan, which cares about the quarter's last day more than any customer does.",
    teach: ["Price discrimination", "Quota", "Sandbagging"] });

  add("big-customer", K, { q: [3, 20], size: 2, critical: 2, title: "Our biggest customer wants something special",
    roll: (d) => ({ share: d.int(8, 14), weeks: d.int(10, 16, 2) }),
    brief: (x) => `Our biggest customer, ${x.v.share}% of revenue, wants a feature only they would use. It'd take ${x.v.weeks} weeks of our best team. They haven't said they'd leave. They've said they'd be 'disappointed'. Well?`,
    pick: [["Find the need beneath it, and build the version that others would use as well", 3, "Ask 'why' until it stops being about them."], ["Build it: they pay a tenth of our bills, and they've never asked before", 1, "Next year they'll be disappointed about something else."], ["Refuse", 1, "Principled. Have the phone ready."], ["Build it if they pay for all of it and sign for three years", 2, "Now it's a sale, not a threat."]],
    looks: ["the need behind the request|why|need|really|behind|problem", "risk of leaning on one customer|concentrat|depend|risk|one|share", "what others lose|others|instead|delay|roadmap|wait"],
    views: { sales: "Disappointed! Do you know what that means? I do.", coo: "It's a report. In a font. They want a font.", cfo: "Price it. Wishes shrink when they've a price." },
    ceo: "I go to see them and I ask what they do with it once they've got it. Nine times out of ten the thing they asked for isn't the thing they need. And I leave remembering that when one customer is this big, we're not quite independent. The answer to that isn't to obey them. It's to find ten more.",
    teach: ["Customer concentration", "Product roadmap", "Root cause analysis"] });

  add("supply-demand", K, { q: [1, 14], size: 1, title: "Why's the coffee dearer?",
    roll: (d) => ({ p: d.int(20, 30, 2), q: d.int(5, 10) }),
    brief: (x) => `A small exercise. The café downstairs raised its prices by ${x.v.p}% and sells only ${x.v.q}% fewer cups. The sandwich shop did the same and lost half its trade. Same street, same people. Why? And which one are we?`,
    calc: [["The café's elasticity (a positive number)", (x) => x.v.q / x.v.p, "", 6]],
    pick: [["We're the café, for as long as leaving's a nuisance", 3, "'As long as' is where the work is."], ["We're the sandwich shop: there are five others in the same street", 1, "Then why has nobody left yet?"], ["Neither: we sell software", 0, "Everybody sells coffee."]],
    looks: ["substitutes nearby|substitute|alternative|other|choice|elsewhere", "habit or need|habit|need|must|addict|daily", "small part of their budget|small|budget|cheap|share"],
    views: { cfo: "If you raise the price and earn more, it's inelastic. If you raise it and weep, it isn't.", hr: "I'd pay double for that coffee. Don't tell them." },
    ceo: "There are four sandwich shops, one decent coffee, and it's a habit. When people can't easily do without you, a price rise costs you little. We're the café today: moving away from us is a nuisance. But a nuisance isn't love. If someone makes it easy to leave, we're sandwiches.",
    teach: ["Price elasticity", "Substitute good", "Inelastic demand"] });

  add("referral", K, { size: 1, title: "The cheapest salesperson",
    roll: (d) => ({ pct: d.int(28, 40, 2) }),
    brief: (x) => `${x.v.pct}% of our new customers came because an existing customer told them about us. We've never asked anyone to. Marketing wants to pay $500 for each recommendation. Would you?`,
    pick: [["Ask happy customers when they're happiest", 3, "Paid enthusiasm sounds paid."], ["Pay the $500: it's still cheaper than what a customer costs us now", 1, "It turns a favour into a job. A badly paid one."], ["Do nothing: it works already", 1, "So does rain. We still water things."], ["Pay both sides with a free month", 2, "Fair to both, and it brings people who'll use it."]],
    looks: ["when to ask|when|moment|after|just|happy", "trust is the point|trust|honest|believe|friend", "a favour against a payment|pay|favour|favor|motiv|money"],
    views: { sales: "I'd take $500. I'd take it now.", hr: "Pay people for what they did for love, and they stop loving it." },
    ceo: "Ask. Hardly anyone does. When a customer writes to say thank you, that's the day to say, 'Do you know anyone else with that problem?' They're lending us their good name, and that's worth more than five hundred dollars. If you offer five hundred, you've told them what you think it's worth.",
    teach: ["Word of mouth", "Overjustification effect", "Social proof"] });

  add("ab-test", K, { q: [3, 20], size: 2, title: "Blue won",
    roll: (d) => ({ a: d.int(18, 22), b: d.int(24, 28) }),
    brief: (x) => `Marketing tested two versions of the page. ${x.v.a} of 1,000 people bought on the old one and ${x.v.b} of 1,000 on the blue one. The headline says: 'BLUE LIFTS SALES BY A THIRD'. Should I repaint everything?`,
    calc: [["Old page, share who bought", (x) => x.v.a / 10, "%", 2], ["Blue page, share who bought", (x) => x.v.b / 10, "%", 2]],
    pick: [["Not yet: the difference is a handful of people, so run it for longer", 3, "Six people. They could have come on the same bus."], ["Yes, the numbers are clear, and every day we wait costs us sign-ups", 0, "Toss a coin a thousand times, twice. Then paint it."], ["No, colours don't matter", 1, "Perhaps they do. We don't know yet. That's the point."]],
    looks: ["chance could explain it|chance|luck|random|noise|signific", "a larger sample|more|longer|larger|sample|again", "decide the stopping point first|before|stop|decide|advance|peek"],
    views: { sales: "Blue feels faster.", cfo: "Six more sales, and a headline." },
    ceo: "Keep it running, and decide today when we'll stop looking. If you check each morning and stop when you like what you see, you'll always find a winner. It's how horoscopes stay in business. A difference this small, on numbers this small, turns up by luck quite often. If blue's really better, it'll still be better in a month.",
    teach: ["A/B test", "Statistical significance", "Regression to the mean"] });

  add("bundle", K, { q: [4, 20], size: 1, title: "Three prices on the page",
    brief: "We have two plans, $40 and $100. Hardly anyone picks the dearer one. A consultant says to add a third at $160 that almost nobody will buy. Is that genius or fraud?",
    pick: [["Fair, if the $160 plan is worth it to someone", 3, "The line between framing and lying is whether it's true."], ["Fraud: we'd be steering people with a price that nobody's meant to pay", 1, "Every menu in the world has an expensive wine on it."], ["Genius: make up something worthless for $160", 0, "Someone will buy it. Then ring us."], ["Drop the $40 plan instead", 1, "And with it the people who would have grown."]],
    looks: ["people compare, not calculate|compare|relative|anchor|middle|look", "honesty|honest|real|true|fair|trick", "test it|test|try|measure|see"],
    views: { sales: "Nobody wants to be the cheapest. Nobody wants to be the fool either. So: the middle.", cfo: "It costs us a line on a web page." },
    ceo: "Clever, if it's honest. People don't know what software should cost, so they look at its neighbours. At the end of the row, $100 looks greedy. In the middle it looks sensible. The same number. I'm happy to help people compare. I'm not happy to sell anything I'd be ashamed to be asked about.",
    teach: ["Anchoring", "Decoy effect", "Price tiering"] });

  add("international", K, { q: [6, 20], size: 2, title: "They speak another language",
    brief: "One customer in twelve is now abroad, and we did nothing to get them. Sales wants the product translated into six languages by spring. Where would you begin?",
    pick: [["Find out why they come, then do one country properly", 3, "One country, with its own support, prices and holidays."], ["All six languages, while they're interested, before somebody else does", 0, "Six ways of saying 'sorry, we only answer in English'."], ["Nothing: English is enough", 1, "It was enough for the one in twelve who managed."], ["Machine translation for everything", 2, "Quick and rough. Fine for finding out."]],
    looks: ["more than words|law|tax|support|price|currency|hours|custom", "follow demand that exists|where|which|already|demand|data", "one at a time|one|first|focus|pilot"],
    views: { coo: "In German, half the buttons burst.", cfo: "Each country has a tax form. Some have a form for the form.", sales: "I've always wanted to say something in Italian." },
    ceo: "One. We look at where they already come from and go there with everything: the language, the money, the hours and the law. The words are the cheap part. A customer in Lyon doesn't mind an English button half as much as a support desk that wakes up at three in the afternoon.",
    teach: ["Localization", "Market entry", "Comparative advantage"] });

  add("brand-sponsor", K, { q: [2, 20], size: 1, title: "Our name on a boat",
    roll: (d) => ({ cost: d.int(80, 160, 10) }),
    brief: (x) => `A director's friend owns a racing yacht. For $${x.v.cost}K a year it would carry our name. 'Think of the exposure.' I'm thinking of it. Help me think of it harder.`,
    pick: [["No: hardly any of our customers would see it", 3, "Three thousand people on a beach. None buys software."], ["Yes, it's good for the brand, and our name would be there for years", 0, "And for the boat."], ["Yes, if I may go sailing", 0, "At least you're honest."], ["Offer a tenth, for one race, and count what comes of it", 2, "Courteous, and it'll be nothing."]],
    looks: ["who'd actually see it|who|see|audience|customers|reach", "what else it could buy|instead|else|compare|opportunity", "a director's friend|director|friend|conflict|favour|favor"],
    views: { cfo: "For that money I can put three people on the phones. They'd float better.", sales: "I'd support it if clients could come aboard." },
    ceo: "No. The question's never whether people will see it. It's which people, and what they do next. I'll write to the director myself, and thank them for thinking of us. Notice that no one said 'exposure' about anything that was working.",
    teach: ["Target audience", "Return on investment", "Conflict of interest"] });
}
