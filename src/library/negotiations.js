// The negotiations. Each case fixes who is across the table, what is haggled over and what else
// could be traded; the numbers behind it are rolled for each run in src/negotiation.js.
//
//   side      1 if a higher figure is better for us (a price we charge), -1 if a lower one is
//   limit     the furthest the CEO will let you go, in `unit`
//   span      how much a deal of this kind usually has in it, as a share of the limit
//   trades    what else you can put in. `cost` is what it costs us, as a share of the span.
//             One of the `key` ones turns out to be what they really want: `hint` and `plain` are
//             how they let it slip, `clue` is what somebody here might know about it
//   fallback  what they'll do without us: when it's strong, and when it's weak
//   bluffs    [what they say, what is really so]
//   clues     [who in the company knows, what]. "key" stands for the clue above, "fallback" for theirs
//   ours      what we'll do without them
//   lesson    what the CEO makes of it, whatever happened
{
  const CASES = (globalThis.NEGOTIATIONS = globalThis.NEGOTIATIONS || []);
  const add = (id, area, rest) => CASES.push({ id, area, q: [2, 20], critical: 2, ...rest });
  const key = (id, label, cost, hint, plain, clue) => ({ id, label, cost, hint, plain, clue });
  const extra = (id, label, cost) => ({ id, label, cost });

  // ---- people who might leave

  add("star-developer", "people", { insider: ["Developer", "DevOps Engineer"], side: -1, unit: "$K", term: "Salary, a year", span: 0.17, step: 1,
    limit: (d) => d.int(152, 176, 2), title: "The one who might leave", leaves: true, critical: 3,
    brief: (n) => `${n.them} has an offer from somewhere bigger and has asked to talk. They're the best we have at what they do. Go and keep them if you can. You may go to ${n.limit} a year and not a dollar more: everyone else's pay is measured against it. You know what else we can offer.`,
    open: (n) => `Thanks for making time. I'll be straight with you. I've been offered ${n.ask}, and I'd have to be a bit mad not to take it.`,
    trades: [
      key("lead", "Let them lead the rebuild of the product's core", 0.12, "It isn't only money. I've spent a year mending other people's plumbing.", "I want to build something of my own. Give me the rebuild, with my name on it, and I'd think very differently about the rest.", "They wrote a plan for rebuilding the core, on their own evenings. Nobody ever answered it."),
      key("home", "Three days a week from home, in writing", 0.08, "The money's nice. The drive's killing me, though.", "My father's not well, and he lives an hour the other way. If I had three days at home, guaranteed, I could stop looking.", "They've been leaving at four on Tuesdays. It's their father. They haven't told anybody in charge."),
      key("manager", "A different person to report to", 0.1, "Let's say that not everything here is about the work.", "I can't go on being corrected in front of the team. Put me under somebody else, and half of this goes away.", "There was a scene in the Monday meeting, in front of everyone. They've been very polite ever since. Too polite."),
      extra("shares", "Another 2,000 share options", 0.3), extra("title", "The title of 'Principal'", 0.04)],
    fallback: { strong: "The offer is real, signed and good until Friday.", weak: "There was one conversation with a recruiter. Nothing is in writing." },
    bluffs: [["They want an answer from me by tonight.", "Nobody had set them a deadline."], ["Two others on the team are looking as well, you know.", "They had no idea whether that was true."]],
    clues: [["HR Lead", "fallback"], ["Engineering Lead", "key"]],
    ours: "We could hire a replacement in about four months, for much the same money and a good deal of pain.",
    lesson: "People quote money because it's the polite reason. Ask what made them pick up the phone. If you can fix that, you'll pay less, and they'll still be here in a year. If you can only match the number, you've bought six months.", teach: ["Counter-offer", "Key person risk", "BATNA"] });

  add("star-seller", "people", { insider: ["Account Executive"], side: -1, unit: "$K", term: "Base salary, a year", span: 0.18, step: 1,
    limit: (d) => d.int(88, 104, 2), title: "Our best closer has had a phone call", leaves: true, critical: 3,
    brief: (n) => `${n.them} closes more than anybody, and a rival has noticed. They want a bigger base or they're off. I'll go to ${n.limit} base and no further, or the other sellers will be in here by lunchtime. Remember that you're negotiating with someone who does this for a living.`,
    open: (n) => `Good, they've sent someone sensible. Look, I love it here. But the other lot are offering ${n.ask} base, plus commission. You see my problem.`,
    trades: [
      key("territory", "First pick of the large accounts", 0.14, "A base is a base. What I can't do is hit a number with the list I've been given.", "Give me the big accounts. I'd rather eat what I kill, but there's got to be something in the forest.", "They lost their two best accounts in the reshuffle, and heard about it from the customers."),
      key("early", "Commission paid monthly, not quarterly", 0.06, "Timing's a bit of a thing for me just now.", "I'm buying a house. The bank wants to see steady money every month. Pay my commission monthly, and the base matters a lot less.", "They asked me for a letter about their earnings. For a mortgage, I'd say."),
      key("path", "First in line to run a team", 0.08, "I'm thirty deals a year. Then what? Forty?", "I want to run a team. Say that I'm next, and mean it, and I'll stop taking calls.", "They've been coaching the two new ones after hours. Nobody asked them to."),
      extra("car", "A car allowance", 0.25), extra("prize", "The President's Club trip", 0.12)],
    fallback: { strong: "The rival's offer is in writing, and it's a good one.", weak: "They'd met the rival once, for coffee. No figure had been mentioned." },
    bluffs: [["I've told them I'll give them my answer today.", "They'd told them nothing of the kind."], ["My three biggest customers would come with me. They've said so.", "One had said something kind at a dinner."]],
    clues: [["Sales Manager", "key"], ["Recruiter", "fallback"]],
    ours: "The accounts would go to the others, and about a fifth of the pipeline would go cold on the way.",
    lesson: "Sellers open high because it costs them nothing, and they respect you for not flinching. What matters is to find the part of the offer that they'd boast about, and the part they'd really use. They're seldom the same.", teach: ["Anchoring", "Commission", "Interests, not positions"] });

  add("star-lead", "management", { insider: ["Engineering Lead", "Product Manager", "Marketing Lead", "Customer Success Lead"], side: -1, unit: "$K", term: "Salary, a year", span: 0.15, step: 1, q: [4, 20],
    limit: (d) => d.int(168, 194, 2), title: "A resignation, not quite handed in", leaves: true, critical: 3,
    brief: (n) => `${n.them} left a sealed envelope on my desk and asked for it back an hour later. I think we both know what was in it. Find out what it'd take. My limit is ${n.limit}. If they go, a whole team starts wondering why.`,
    open: (n) => `So you know about the envelope. All right. If I'm to stay, it has to be worth it. I had ${n.ask} in mind. I've done the sums on what I'd be worth elsewhere.`,
    trades: [
      key("hire", "Two more people for their team", 0.3, "I haven't had a proper weekend since the spring.", "I'm doing three jobs. Give me two more people and I'll stay for what I'm on, near enough.", "The lights in there are on until nine. It's always the same desk."),
      key("say", "A seat in the meeting where budgets are set", 0.04, "I do hear about decisions. Usually a day late, and from somebody's assistant.", "I'm tired of being handed decisions about my own team. Let me in the room when the budget's made. That's worth more to me than the raise.", "They found out about their own budget cut from a slide. In front of their team."),
      key("break", "Six weeks' paid leave, starting soon", 0.18, "Honestly? I'm tired.", "I need to stop for a bit. Not leave. Stop. Give me six weeks, and I'll come back and be useful again.", "They fell asleep in a meeting last week. We all pretended not to see."),
      extra("bonus", "A bonus for staying a year", 0.4), extra("vp", "The word 'Director' on the card", 0.05)],
    fallback: { strong: "A larger firm wanted them, and had said when they could start.", weak: "They had nothing lined up at all. They were just at the end of their rope." },
    bluffs: [["I've already written the handover notes.", "There were no notes."], ["My team knows, and some of them would follow me.", "They'd told nobody. They were rather ashamed of it."]],
    clues: [["HR Lead", "key"], ["VP of People & Legal", "fallback"]],
    ours: "Somebody from the team would step up, probably too early, and we'd lose half a year.",
    lesson: "Nobody asks for an envelope back unless they'd like to be talked out of it. The number they give is often a measure of how angry they are, not of what they need. Lower the anger first, and then talk about the number.", teach: ["Burnout", "Retention", "Interests, not positions"] });

  // ---- customers

  add("thirty-off", "market", { firm: "customer", role: "Head of Purchasing", side: 1, unit: "$K", term: "Price, a year", span: 0.16, step: 1,
    limit: (d) => d.int(210, 380, 5), title: "They want 30% off", critical: 3,
    brief: (n) => `${n.firm} is up for renewal at a list price of ${n.list}, and their ${n.role} wants thirty percent off. Everybody in Purchasing wants thirty percent off. It's how they say good morning. Don't come back with less than ${n.limit}. I'd rather lose them than teach them that shouting works.`,
    figures: (n) => ({ list: Math.round((n.limit / 0.86) / 5) * 5 }),
    first: (limit) => (limit / 0.86) * 0.7,
    open: (n) => `Let me save us both some time. We like the product. We don't like the price. At ${n.ask} I can sign this afternoon. Otherwise I've got to go out to tender, and neither of us wants that.`,
    trades: [
      key("years", "Hold the price for three years", 0.1, "My finance director hates surprises more than he hates big numbers.", "What I need is to know what this costs until I retire. Fix the price for three years, and I can live with a higher one.", "They asked twice last month whether our prices go up each year. Twice."),
      key("person", "One named person who answers the phone", 0.12, "Your invoices always reach us on time. Your answers, less so.", "Last time it broke, my people waited two days, and I got shouted at. Give me one name and a phone number, and I'll stop talking about thirty percent.", "They had a bad outage in the spring and waited two days for us. Their buyer got the blame."),
      key("split", "Let them pay each quarter", 0.08, "It's not the size of the bill. It's the size of it in January.", "All our bills land in January. If I could pay you quarterly, I could pay you more.", "They paid the last invoice six weeks late, in two halves. It wasn't temper. It was cash."),
      extra("seats", "Fifty more user seats", 0.2), extra("training", "Two days of training", 0.07)],
    fallback: { strong: "A rival had quoted them a lower price, and they'd have moved.", weak: "They had no other quote. Moving would've taken them nine months." },
    bluffs: [["Your competitor's quoted us forty percent less.", "There was a quote, for something half the size."], ["The decision's going up to the board on Thursday.", "It was their own decision, up to half a million."]],
    clues: [["Customer Success Lead", "key"], ["Account Executive", "fallback"]],
    ours: "We'd sell the time to somebody else. It would take us two quarters to make up the money.",
    lesson: "Never give a discount. Sell one. If the price comes down, something else has to come back: a longer term, money sooner, a good word to the neighbours. Otherwise they learn that the first price was a lie, and they'd be right.", teach: ["Price discrimination", "Anchoring", "Logrolling"] });

  add("big-logo", "market", { firm: "prospect", role: "Chief Information Officer", side: 1, unit: "$K", term: "Price for the first year", span: 0.22, step: 1,
    limit: (d) => d.int(120, 220, 5), title: "The name everyone's heard of",
    brief: (n) => `${n.firm} would be the best-known name on our customer page, and they're well aware of it. They'd like us to be grateful. I'd like us to be paid. The floor is ${n.limit} for the first year. Sales would do it for nothing and a photograph, so I'm sending you.`,
    open: (n) => `You're a small company, and having us as a customer would do a great deal for you. I think that should be reflected in the price. ${n.ask} for the first year seems generous, frankly.`,
    trades: [
      key("exit", "They may leave after six months, no questions asked", 0.15, "I've been burned by a small supplier before. It wasn't pleasant for anybody, least of all me.", "If you go under, it's my head. Give me a clean way out at six months, and the price stops being the problem.", "Their last supplier went bust in the middle of a project. The CIO before this one took the blame for it."),
      key("move", "We move all their old data for them", 0.18, "My people are rather stretched this year.", "I haven't got the staff to move ten years of records. Do that for us, and we'll pay a sensible price.", "Their technical team has shrunk by half. They told me so, over a very long lunch."),
      key("date", "Live before the end of their financial year", 0.14, "There's a date in my diary that I'd prefer not to miss.", "I promised my board that we'd be live by year's end. Put that in writing and I'll find the money.", "The CIO stood on a stage and promised a new system by year's end. It's on video."),
      extra("custom", "Two features built just for them", 0.6), extra("quote", "Leave their name off our website", 0.12)],
    fallback: { strong: "A very large rival would've done it for nearly nothing, to keep us out.", weak: "They'd already told the others no. We were the only one left." },
    bluffs: [["We've three other suppliers at this stage.", "There had been three. They'd dropped the other two."], ["This is simply all that's left in the budget.", "The budget was half as big again."]],
    clues: [["VP of Sales & Marketing", "fallback"], ["Sales Manager", "key"]],
    ours: "We go on as we are, with a slightly duller customer page.",
    lesson: "A famous customer pays you twice only if they pay you once. If someone says that you should be grateful, they're telling you they've no better argument. Ask what they're afraid of. Large companies are always afraid of something.", teach: ["Land and expand", "Reservation price", "Zone of possible agreement"] });

  add("late-payer", "finance", { firm: "customer", role: "Finance Director", side: 1, unit: "$K", term: "What they pay us now", span: 0.3, step: 1, q: [3, 20],
    limit: (d) => d.int(60, 130, 5), title: "They owe us, and they'd rather not",
    brief: (n) => `${n.firm} owes us ${n.owed}, five months late. Now their ${n.role} offers a "full and final settlement", which means less. Get me at least ${n.limit}, now. Below that I'll hand it to the lawyers, who'll keep most of it, and I'd still sleep better.`,
    figures: (n) => ({ owed: Math.round((n.limit / 0.62) / 5) * 5 }),
    open: (n) => `I appreciate your patience. I'd like to draw a line under this. We're prepared to offer ${n.ask}, in full and final settlement. Given the year we've had, I think that's fair.`,
    trades: [
      key("quiet", "No court, and no word to the credit agencies", 0.05, "I'd very much like this to stay between us.", "We're raising money. If a debt claim turns up in the search, it's over. Keep it out of the records and I'll find you more.", "There's talk that they're raising money. Nobody raising money wants a debt collector in the room."),
      key("parts", "Half now, and the rest over six months", 0.16, "It isn't that I won't. It's this month.", "I can't pay it at once, and I can't say so out loud. Half now, and the rest in six months, and I'll pay a good deal more of it.", "Two other suppliers of theirs told us the same story. They pay, but only in slices."),
      key("service", "Switch their account back on the same day", 0.06, "My colleagues have been asking when it'll be working again. Loudly.", "We can't invoice our own customers without your system. Turn it on today, and we're talking about a different number.", "Since we cut them off, they've tried to sign in 212 times."),
      extra("credit", "Credit toward next year", 0.35), extra("apology", "An apology for the third reminder", 0.02)],
    fallback: { strong: "They were close to insolvency. A court would've got us very little.", weak: "They had the money all along. It was sitting in a deposit account." },
    bluffs: [["If you go to court, you'll be standing behind the bank.", "They owed the bank nothing."], ["Every other supplier has accepted the same terms.", "We were the first that they'd tried it on."]],
    clues: [["Controller", "fallback"], ["Billing & Payroll Specialist", "key"]],
    ours: "The lawyers. It takes about a year and they'd leave us about half.",
    lesson: "Someone who offers you half has already decided that they owe you something. The only questions are how much they've got and what they're afraid of. And next time we don't let it get to five months. The best debt collector is a phone call in week five.", teach: ["Accounts receivable", "Bad debt", "Settlement"] });

  add("reseller", "strategy", { firm: "partner", role: "Partnerships Director", side: 1, unit: "$K", term: "What they guarantee us, a year", span: 0.25, step: 5, q: [5, 20],
    limit: (d) => d.int(150, 300, 10), title: "They'd like to sell us",
    brief: (n) => `${n.firm} wants to sell our product to its own customers. Good. But I want a guaranteed minimum, or we'll be one line on page nine of their catalog. At least ${n.limit} a year, whether they sell any or not. If they won't promise that, they don't mean it.`,
    open: (n) => `We're excited. We think this could be huge. On the guarantee, our usual figure for a partner of your size is ${n.ask} a year. It's really more of a gesture.`,
    trades: [
      key("sole", "Nobody else may resell us in their region", 0.2, "What I couldn't explain at home is spending a year on this, and then seeing you with our neighbor.", "I need to be the only one. Give me the region to myself for two years, and I can guarantee you a proper number.", "Last year a supplier of theirs signed with their neighbor in the same month. They haven't got over it."),
      key("teach", "We train their sales team", 0.12, "Our people are very good at selling what they already know.", "My sellers don't understand your product, and they won't admit it. Train them yourselves, and I'll put my name to a real number.", "I did a call with their sellers. They read our web page aloud to the customer. Slowly."),
      key("leads", "They keep the customer relationship", 0.18, "We're careful about who talks to our customers.", "These are our customers. I need it in writing that you'll never go round us. After that, the number's just a number.", "They asked three times who'd be sending the invoices. That's what's worrying them."),
      extra("logo", "Their logo on our front page", 0.1), extra("price", "A lower wholesale price", 0.45)],
    fallback: { strong: "They had a rival of ours ready to sign on easier terms.", weak: "They'd already told their own board that we were signed." },
    bluffs: [["No partner's ever asked us for a guarantee.", "Most of them had, and got one."], ["Legal won't let me go any higher.", "Legal hadn't been asked."]],
    clues: [["Corporate Development Lead", "fallback"], ["Account Executive", "key"]],
    ours: "We go on selling directly, more slowly, and keep the whole price.",
    lesson: "Enthusiasm is free. A guarantee isn't, and that's why you ask for one. How hard they fight against the minimum tells you what they really expect to sell.", teach: ["Channel conflict", "Exclusivity", "Reservation price"] });

  // ---- suppliers

  add("cloud-bill", "operations", { firm: "supplier", role: "Account Director", side: -1, unit: "$K", term: "Our bill, a year", span: 0.2, step: 5,
    limit: (d, c) => Math.max(120, Math.round((c.rev * 0.28) / 10) * 10), title: "The servers' landlord", critical: 2,
    brief: (n) => `Our hosting contract with ${n.firm} is up. They've sent a nice young person with a new price. Get it to ${n.limit} a year or less. They know we don't want to move. They don't know how little.`,
    open: (n) => `Great to finally meet! So, I've really gone to bat for you on this one. With your usage we're looking at ${n.ask} for the year. That's already got my special discount in it.`,
    trades: [
      key("term", "Sign for three years", 0.2, "One-year deals are a bit lonely, from where I'm sitting.", "I get paid on commitment. Sign for three years, and there's a whole other column on my price list.", "Their people are paid on contract length. My cousin used to work there."),
      key("quarter", "Sign before their quarter ends", 0.03, "When were you hoping to have this signed, by the way? No reason.", "All right. If it's signed by Friday it counts for this quarter, and I need this quarter badly. Friday, and I can do a lot better.", "Their quarter ends on Friday. They've rung four times this week."),
      key("story", "Let them write a case study about us", 0.04, "Marketing keep asking me if any of my customers have a story.", "I need a customer story, and nobody will do one. If you'd do an hour on camera, I could get you put in a different band.", "They've asked us for a case study three times. We never replied."),
      extra("more", "Move our backups to them as well", 0.35), extra("upfront", "Pay the whole year in advance", 0.25)],
    fallback: { strong: "They were nearly full, with customers waiting at a better price.", weak: "They'd lost two accounts our size since the summer." },
    bluffs: [["This price disappears at midnight.", "It had been the same price for a month."], ["I'm not allowed to go lower. It's physically not in the system.", "There were two more levels in the system."]],
    clues: [["DevOps Engineer", "key"], ["Chief Financial Officer", "fallback"]],
    ours: "We could move. It would take three people four months, and I'd have to listen to them.",
    lesson: "They've a price list, a quota and a calendar, and you were told only about the first. When somebody says that an offer dies at midnight, go to bed. It's generally feeling better by morning.", teach: ["Vendor lock-in", "BATNA", "Quota"] });

  add("landlord", "finance", { firm: "landlord", role: "Managing Partner", side: -1, unit: "$K", term: "Rent, a month", span: 0.24, step: 0.5, q: [3, 20],
    limit: (d) => d.int(34, 46, 1), title: "The lease",
    brief: (n) => `Our lease is up, and ${n.firm} has discovered that the neighborhood's fashionable. I'll pay up to ${n.limit} a month. I like this building. Please don't let that show.`,
    open: (n) => `Sit, sit. I've always liked having you people here. Quiet. But the street's changed. I've people ringing me every day. I think that ${n.ask} a month would be about right now.`,
    trades: [
      key("long", "Take the lease for seven years", 0.2, "I'm not getting any younger, and I don't like finding tenants.", "I want to stop thinking about this floor. Sign for seven years, and I'll be reasonable.", "The landlord would like to retire. The plumber was told, and told me."),
      key("works", "We pay for the new lobby floor", 0.22, "Have you seen that lobby floor? I see it every day.", "I've a bank valuation in the spring, and that lobby will cost me. You do the floor, and I'll do the rent.", "Someone came to value the building, and they photographed the lobby floor. For quite some time."),
      key("cash", "Six months' rent up front", 0.15, "It's been an expensive year. Roofs. Don't ask.", "I've a roof to pay for by the end of next month. Six months in advance would make me a very friendly landlord.", "The roofers haven't been paid. They told reception. And everybody else."),
      extra("sign", "Give up our sign on the front", 0.15), extra("park", "Give back four parking places", 0.12)],
    fallback: { strong: "A dentist had offered more, and was ready to sign.", weak: "The floor below had been empty for eight months." },
    bluffs: [["I've somebody coming to look at it at three.", "It was the plumber."], ["I've never put up a rent by less than this.", "They hadn't put up anybody's rent in four years."]],
    clues: [["Office Manager", "fallback"], ["Receptionist", "key"]],
    ours: "There's a duller building by the ring road at a fair price. Moving would cost us a month of everybody's attention.",
    lesson: "Old landlords sell peace and quiet as much as floors. A good tenant who pays on the first and never rings at night is worth money, so say so. And look for what they have to pay for this year. It's usually a roof.", teach: ["Lease", "Switching costs", "BATNA"] });

  add("agency-fee", "people", { firm: "agency", role: "Senior Partner", side: -1, unit: "$K", term: "Their fee for each person hired", span: 0.26, step: 0.5,
    limit: (d) => d.int(20, 30, 1), title: "The headhunter's fee",
    brief: (n) => `We need three good people, and ${n.firm} is good at finding them. Their ${n.role} is even better at sending bills. Not over ${n.limit} a head. HR says they're worth it. HR isn't paying.`,
    open: (n) => `We don't really do discounts. We do quality. It's ${n.ask} a placement, and I've never had a client regret it. Shall I send over the paperwork?`,
    trades: [
      key("sole", "Use only them for a year", 0.15, "I do so dislike running in a race with six other agencies.", "Drop the other agencies. If I know the work's mine, I can put a proper team on it and take less for each.", "We've five agencies on the same jobs. The good ones hate that."),
      key("fast", "Answer every candidate within two days", 0.06, "Your colleagues are thorough. I'd never say slow.", "I lose half my candidates while your people think it over. Promise me an answer in two days, and I'll cut my fee. I'd earn more that way.", "We took five weeks to answer the last one. She'd started somewhere else by then."),
      key("intro", "An introduction to two of our customers", 0.05, "You must know simply everybody in this business.", "I'd like to work for two of your customers, and I can't get past reception. Open those doors, and we'll call it a friends' rate.", "They keep asking who runs hiring at our customers. Every single call."),
      extra("retainer", "A third of the fee in advance", 0.2), extra("guarantee", "Give up the refund if someone leaves early", 0.3)],
    fallback: { strong: "They had more work than they could handle.", weak: "Hiring had dried up, and they'd let two people go." },
    bluffs: [["Everyone in your industry pays this.", "Hardly anybody did."], ["I've someone perfect, but they'll be gone by Monday.", "There was nobody yet."]],
    clues: [["Recruiter", "key"], ["VP of People & Legal", "fallback"]],
    ours: "Our own recruiter does it, and it takes twice as long.",
    lesson: "People who say that they don't do discounts have a price at which they'd do one, and they're waiting to be given a reason. Give them a reason that isn't money. They can tell that story to the next client without blushing.", teach: ["Preferred supplier", "Contingency fee", "Logrolling"] });

  add("ad-agency", "market", { firm: "studio", role: "Founder", side: -1, unit: "$K", term: "Their fee, a month", span: 0.25, step: 0.5, q: [3, 20],
    limit: (d) => d.int(14, 24, 1), title: "The artists want more",
    brief: (n) => `${n.firm} makes our adverts. They're good, and they've begun to know it. They want a new fee. Anything up to ${n.limit} a month is all right. Be nice. They cry, and then they invoice.`,
    open: (n) => `We've loved this. We really have. But we've put so much of ourselves into it, and it isn't sustainable at the old fee. We'd need ${n.ask} a month to keep giving you our best.`,
    trades: [
      key("free", "Fewer rounds of corrections: two at the most", 0.1, "The eleventh version was lovely. So was the second.", "It's the corrections. Eleven rounds on one banner. Two rounds, in writing, and I could do it for much less and sleep.", "We sent back the last banner eleven times. The final one was the second one."),
      key("award", "Let them enter the work for awards", 0.03, "Nobody outside this building knows we made any of it.", "We're not allowed to show anyone your work. Let us enter it for the awards, and that's worth more to us than the fee.", "Our contract forbids them to show the work to anyone. They mention it when they've had a glass."),
      key("one", "One person here who decides", 0.06, "Who is it that approves things now? I've lost count.", "Five of your people give us five opinions. Give me one person who can say yes, and I'll save half my hours. I'd share that with you.", "Five of us comment on everything. Two of us don't agree with ourselves."),
      extra("more", "Give them the website as well", 0.4), extra("early", "Pay within a week", 0.08)],
    fallback: { strong: "A sports brand wanted their whole studio for a year.", weak: "We were a third of their income, and they knew it." },
    bluffs: [["We've had to turn away other clients for you.", "There were no other clients that month."], ["The whole team feels this way.", "The team hadn't been told."]],
    clues: [["Marketing Lead", "key"], ["Marketing Designer", "fallback"]],
    ours: "Our own designer does it alone, and stops smiling.",
    lesson: "Listen for what it costs them to work for us. We're often a more expensive customer than we think. If you take that cost away, both sides get richer, and nobody has had to win.", teach: ["Scope creep", "Integrative bargaining", "Transaction costs"] });

  // ---- harder things

  add("contractor-claim", "law", { firm: "contractor", role: "former contractor", side: -1, unit: "$K", term: "What we pay to settle", span: 0.4, step: 1, q: [4, 20],
    limit: (d) => d.int(30, 58, 2), title: "Somebody says we owe them",
    brief: (n) => `${n.them} did some work for us last year. There was a change of plan, nobody wrote it down, and now there's a claim. Legal says we'd probably win, and that winning would cost more than losing. Settle it for ${n.limit} or less. And get it signed.`,
    open: (n) => `I don't want a fight. But I did the work. Every hour of it. With the extra weeks and the interest, I make it ${n.ask}. I've kept all the emails.`,
    trades: [
      key("sorry", "A letter saying that their work was good", 0.02, "Do you know what they told people about me?", "Your people said that I walked out. I didn't. I can't get work because of it. Put in writing that the work was good, and I'll take a lot less.", "Somebody here told people that they walked off the job. It wasn't true. It got around."),
      key("fast", "Payment within three days", 0.03, "How soon would this be? Roughly?", "I'm two months behind on the rent. If it came this week, it wouldn't have to be as much.", "They rang three times to ask when it might be settled. Not how much. When."),
      key("again", "First call on the next project", 0.1, "I was good at it, you know. I liked it here.", "I'd rather have the work than the quarrel. Promise me the next project, and we can be sensible about the old one.", "They still ask me how the product's doing. They liked it here."),
      extra("silent", "Drop our demand that they keep it confidential", 0.3), extra("costs", "Pay their lawyer's bill", 0.2)],
    fallback: { strong: "Their emails were as good as they said. A court would've believed them.", weak: "They'd no lawyer, and couldn't afford one." },
    bluffs: [["My lawyer says I'd get twice this.", "There was no lawyer."], ["A journalist's been asking me about it.", "It was a friend with a blog."]],
    clues: [["Legal Counsel", "fallback"], ["Paralegal", "key"]],
    ours: "We'd go to court. We'd likely win, and pay the lawyers more than this for the pleasure.",
    lesson: "Half of all claims are for money, and the other half are for an apology with a number on it. Find out which this is before you talk about the number. An honest sentence is the cheapest thing we make.", teach: ["Settlement", "Breach of contract", "Interests, not positions"] });

  add("small-purchase", "strategy", { firm: "startup", role: "Founder", side: -1, unit: "$K", term: "The price", span: 0.3, step: 10, q: [7, 20],
    limit: (d) => d.int(600, 1200, 50), title: "Buying something small", critical: 3,
    brief: (n) => `There's a tool called ${n.firm}: three people, and a feature that we'd need a year to build. The founder would sell. I'd pay ${n.limit}, everything included. It's their baby, so don't call it a feature.`,
    open: (n) => `I never thought I'd sell. I still don't know if I will. But we did a valuation, and it came out at ${n.ask}. That's before you count what it could become.`,
    trades: [
      key("name", "Keep the product's name and carry on with it", 0.12, "What would happen to it? Afterwards?", "I couldn't bear it if you bought it and shut it down. Promise that it lives, under its own name, and we can talk about a lot less.", "Every time that I've met them, they've asked what became of the last thing we bought."),
      key("team", "Jobs for all three of them, for two years", 0.25, "It isn't just me, you understand.", "The other two left good jobs for me. If they're safe for two years, I don't need to get rich.", "They're three old friends. The other two haven't had a proper salary in a year."),
      key("cash", "All of it in cash, on the day", 0.1, "I hope that we're talking about real money, and not paper.", "I've mortgaged my house for this. If it's cash, on the day, you can knock off a good part of it.", "There's a second mortgage on the founder's house. It's in the public register. I did look."),
      extra("role", "Make the founder a vice president", 0.3), extra("earn", "More money later if it does well", 0.4)],
    fallback: { strong: "A big company had made an offer that was nearly as good.", weak: "They had enough money for eleven more weeks." },
    bluffs: [["There's another buyer. I can't say who.", "Nobody else had answered their email."], ["We're growing twenty percent a month.", "They'd done so once, in March."]],
    clues: [["Corporate Development Lead", "fallback"], ["Corporate Development Analyst", "key"]],
    ours: "We build it ourselves. A year, four people, and it might be worse.",
    lesson: "You weren't buying software. You were asking someone to hand over four years of their life. A founder will take less money from a person who'll look after it. So talk about what happens on the day after. Everybody else talks about the price.", teach: ["Acqui-hire", "Earn-out", "Winner's curse"] });

  add("sponsor", "communication", { firm: "event", role: "Organizer", side: -1, unit: "$K", term: "What we pay to sponsor it", span: 0.35, step: 0.5, critical: 1,
    limit: (d) => d.int(18, 32, 1), title: "Our name on a lanyard",
    brief: (n) => `${n.firm} wants us to sponsor them again. Marketing says it's vital. Marketing says that of everything. If you can get it for ${n.limit} or less, fine. If not, we'll survive without the lanyards.`,
    open: (n) => `So exciting to have you back! We've got a couple of packages, and honestly the Gold is just made for you. It's ${n.ask}, and it includes the lanyards.`,
    trades: [
      key("speaker", "Our CEO gives the opening talk", 0.1, "The program's nearly there! Nearly.", "My opening speaker cancelled yesterday. If your CEO would do it, I could practically give you the Gold.", "Their opening speaker has dropped out. It's still a blank on their website."),
      key("crowd", "We bring thirty of our own customers", 0.12, "Ticket sales are fine. They're fine!", "I've got a room for four hundred and I've sold ninety. Bring me people, and we'll find a price.", "I looked at their seating plan. You could land a plane in it."),
      key("now", "Pay this week", 0.03, "Is there any chance that Finance could be quick about it?", "The venue wants its deposit on Friday. If you pay this week, name your price. Well, nearly.", "Their venue wants the deposit by Friday. The venue told me. They weren't discreet."),
      extra("two", "Sign up for next year as well", 0.4), extra("booth", "Do without a stand", 0.15)],
    fallback: { strong: "Our closest rival wanted the same package.", weak: "Two sponsors had just pulled out." },
    bluffs: [["There's only one Gold package left!", "There were five left. There had been five."], ["Your competitor's already signed.", "They hadn't returned the call."]],
    clues: [["Growth Specialist", "key"], ["Content Writer", "fallback"]],
    ours: "We spend the money on something that we can count.",
    lesson: "The easiest negotiation is one that you can walk away from without looking back, so use those for practice. If it'd only be nice to have, say your number, smile, and be quiet. It's remarkable what comes to fill a silence.", teach: ["Opportunity cost", "Anchoring", "Reservation price"] });

  add("budget-share", "management", { insider: ["VP of Sales & Marketing"], side: 1, unit: "$K", term: "What they give up this year", span: 0.4, step: 5, q: [3, 20],
    limit: (d) => d.int(60, 120, 10), title: "Somebody else's budget",
    brief: (n) => `I need ${n.limit} out of ${n.them}'s budget this year, for something that they won't enjoy hearing about. I could order it. Then I'd have a head of department who's been ordered. Go and get it agreed. More, if you can. And I want them still speaking to us afterwards.`,
    open: (n) => `Ah. They've sent you with the knife. I've been through it, and I could spare ${n.ask}. It hurts, but I could. Beyond that you're cutting next year's revenue, and you can tell them that I said so.`,
    trades: [
      key("credit", "They announce it themselves, as their own idea", 0.03, "And how will this look, on Monday?", "I won't have it look as though I was cut. If I'm the one who offers it, in front of everybody, I could offer rather more.", "Last time their budget was cut, it was on a slide. Before they'd seen it. They still bring it up."),
      key("back", "First claim on any money left over at year's end", 0.15, "I've given things up before. They never seem to come back.", "The last time I 'lent' something, it was gone for good. Put it in writing that I'm first in line at year's end, and I'll let more go.", "They gave up two jobs two years ago, 'for a quarter'. Ask them how long a quarter is."),
      key("target", "A lower sales target to match", 0.3, "Same target, I assume? Of course. Same target.", "You can't take my money and leave my target. Bring the number down a little, and you can have what you came for.", "It's the target. Their whole bonus hangs on it, and nobody has mentioned it to them."),
      extra("cfo", "The CFO's department gives up the same", 0.35), extra("hire", "One more salesperson next year", 0.4)],
    fallback: { strong: "They'd have gone to a friend on the board, and been heard.", weak: "They had a quarter of the budget still unspent, and were hiding it." },
    bluffs: [["Every penny of it is already promised.", "A quarter of it wasn't."], ["You'd be the one explaining it to the board.", "They'd no intention of raising it with the board."]],
    clues: [["Financial Planning Analyst", "fallback"], ["Marketing Lead", "key"]],
    ours: "I order it, and we all pay for that for a year.",
    lesson: "Outside, you haggle with someone and never see them again. In here you'll meet them at the coffee machine tomorrow. Leave them something to be proud of. If one side goes home humiliated, the bill arrives later, and you won't be told what it was for.", teach: ["Principled negotiation", "Internal politics", "Saving face"] });

  // ---- your own pay. The CEO is across the table, so nobody sets you a limit.

  globalThis.OWN_PAY = { id: "own-pay", area: "communication", own: true, side: 1, unit: "$K", term: "Your salary, a year", span: 0.2, step: 1, critical: 1, title: "Your own pay",
    brief: (n) => `You've been promoted, and the letter says ${n.limit} a year. It doesn't say that you have to accept it. People do ask. I won't be offended, provided that you've thought about it first. Come and make your case. Or sign the letter, and we'll say no more about it.`,
    open: (n) => `Come in. So, you've read the letter. I think that ${n.ask} is fair for what the job is. But I gather that you have a view.`,
    trades: [
      key("review", "Look at it again in six months, against goals we both write down", 0.1, "My trouble isn't paying for it. It's paying for it before I've seen it.", "I don't know yet what you'll be worth in the new job, and nor do you. Give me goals and a date, and I can be braver about the number.", "The CEO never minds paying for results. It's paying for promises that they can't stand."),
      key("scope", "You take on something that nobody wants", 0.2, "There's a pile of things here that keep coming back to me.", "If you took the monthly board pack off my hands, for good, I could defend a better number to the CFO. And to myself.", "The board pack ruins the CEO's weekend each month. They'd pay to be rid of it. You didn't hear that from me."),
      key("quiet", "You tell nobody what you got", 0.03, "People talk about money here. More than you'd think.", "If I give you more, the heads will know by lunch. If I can be sure that it stays in this room, I've more room myself.", "After the last raise in the executive office, three people were in there by noon. It's the talk that they dread."),
      extra("later", "Start on the new pay in three months", 0.25), extra("course", "Give up the course they'd pay for", 0.15)],
    fallback: { strong: "They'd have left it as it was, and thought no less of you.", weak: "They were afraid that you'd leave, and had said so to HR." },
    bluffs: [["The CFO has already closed the budget.", "The CFO had left some room, for exactly this."], ["I've never moved on a letter before.", "They'd moved twice."]],
    clues: [["HR Lead", "fallback"], ["Chief Financial Officer", "key"]],
    ours: "The letter as it stands. It's a decent letter.",
    lesson: "Nobody has ever thought less of someone for asking well. Asking well means a number, a reason that's about the work and not about your rent, and then silence. Those who apologize while asking get the apology accepted.", teach: ["Compensation", "Anchoring", "BATNA"] };

  // The same talk, when it's the CFO who has to find the money.
  globalThis.OWN_PAY_CFO = { ...OWN_PAY, area: "conduct",
    trades: OWN_PAY.trades.map((t) => ({ ...t, ...({
      review: { clue: "The CFO never minds paying for results. It's paying for promises that they can't stand." },
      scope: { plain: "If you took the insurance and the leases off my hands, for good, I could defend a better number to the CEO. And to myself.", clue: "The insurance renewals ruin the CFO's spring every year. They'd pay to be rid of them. You didn't hear that from me." },
      quiet: { clue: "After the last raise in Finance, three people were at the CFO's door by noon. It's the talk that they dread." },
    }[t.id] ?? {}) })),
    bluffs: [["The budget's closed.", "It's the CFO's own budget, and they'd left some room for exactly this."], ["I've never moved on a letter before.", "They'd moved twice."]],
    clues: [["HR Lead", "fallback"], ["Controller", "key"]],
    lesson: "You of all people ought to ask well. You know what the job's worth, what it'd cost me to replace you, and what I've left in the budget. A number, a reason that's about the work, and then silence. Whoever fills the silence pays for it." };

  globalThis.FIRMS = {
    customer: ["Harrow & Pike Logistics", "Bluewater Clinics", "Fenwick Tools", "Corley Foods", "Redbank Insurance", "Alder Home Loans"],
    prospect: ["Meridian Air", "Grand Union Hotels", "Halcyon Motors", "Northstar Bank", "Bellwether Foods"],
    partner: ["Tandem Systems", "Oakline Consulting", "Brightwell Partners", "Keystone Office Supply"],
    supplier: ["Stratus Hosting", "Ironclad Cloud", "Cumulo", "Bedrock Data"],
    landlord: ["Gable & Sons Property", "Millrace Estates", "Old Foundry Holdings"],
    agency: ["Whitlock Search", "Pembroke Talent", "The Sterling Bench"],
    studio: ["Studio Marmalade", "Paper Tiger", "Loud Pencil"],
    contractor: ["Freelance"],
    startup: ["Trellis", "Pocketwatch", "Little Bird"],
    event: ["SaaS Forward", "The Subscription Summit", "Midwest Software Days"],
  };
}
