// The ideas underneath the work. Each assignment practises one or two of them, whatever it seems
// to be about, so a lesson that was missed can come back in different clothes: see src/recall.js.
// `idea` is the lesson in a sentence, shown only once the work is marked. `hint` is a nudge from
// `by`, for those who are new to the subject: it may not give away the answer to an assignment.
// The primer on each idea is in primers.js. `clep` is [exam, part of it],
// as the College Board outlines it, and `read` is where to look it up; both are for the study
// page in the notebook. `works` are the assignments: a plain id is in the general library,
// "winner:3" is a story decision (counting from 0), "!wire" is a surprise, and "~" in front means
// that the idea is in it but isn't the main thing.
{
  const CONCEPTS = {};
  const add = (id, rest) => (CONCEPTS[id] = { id, ...rest, works: rest.works.split(/\s+/) });
  const M = "Principles of Management", A = "Financial Accounting", E = "Principles of Microeconomics", K = "Principles of Marketing", L = "Introductory Business Law", I = "Information Systems";
  const PM = (n, title) => `OpenStax Principles of Management, chapter ${n}: ${title}`;

  // ---- money

  add("cash-is-not-profit", { name: "Profit and cash are different things", by: "cfo",
    idea: "Profit is an opinion about when something was earned. Cash is a fact about when it moved.",
    hint: "Ask two questions of every line: was it earned yet, and has the money moved yet? The answers needn't agree.",
    clep: [A, "Statement of cash flows"], read: "OpenStax Principles of Accounting, Volume 1: look for accrual accounting and the statement of cash flows",
    works: "three-papers close-quarter cash-from-loss profit-or-cash ~two-year-discount plodder:0 plodder:1 plodder:3 winner:8" });

  add("cash-runs-out", { name: "Companies die of running out of cash", by: "cfo",
    idea: "A company doesn't die of losses. It dies on the day it can't pay, and that day comes sooner than the average says.",
    hint: "Dividing the cash by the burn gives you the hopeful answer. What would make a month worse than the average one?",
    clep: [A, "The balance sheet: analysis of liquidity and solvency"], read: "OpenStax Principles of Finance: look for liquidity, and cash budgets",
    works: "runway stress four-quarters-of-cash pay-suppliers ~own ~insurance cautionary-tale:16 !payroll !bank-call" });

  add("a-sale-is-not-cash", { name: "A sale isn't finished until it's paid for", by: "cfo",
    idea: "An unpaid invoice is a loan you've made to a customer, at no interest, without being asked.",
    hint: "Who owes it, how long have they owed it, and what do they usually do? An old debt isn't the same thing as a young one.",
    clep: [A, "The balance sheet: receivables and bad debts"], read: "OpenStax Principles of Accounting, Volume 1: look for accounting for receivables",
    works: "receivables slow-payers ~pay-suppliers ~pre-tax plodder:7 !late-invoice" });

  add("two-pairs-of-hands", { name: "Nobody should hold both keys", by: "cfo",
    idea: "Controls aren't an insult to honest people. They're what lets you go on believing that people are honest.",
    hint: "Follow one payment from the asking to the paying. How many different people had to say yes?",
    clep: [A, "The balance sheet: cash and internal controls"], read: "OpenStax Principles of Accounting, Volume 1: look for internal controls and fraud",
    works: "spot-expenses audit-letter expense-fraud ~one-wrong-figure ~contract-read !wire !intern-access" });

  add("why-it-differs", { name: "A gap has parts", by: "cfo",
    idea: "\"Over budget\" isn't an explanation. Split the gap into what we did more of and what cost more each.",
    hint: "Before you ask whether the gap is bad, ask what it's made of. How much is volume, and how much is price?",
    clep: [M, "Functional aspects: controlling and budgeting"], read: PM(17, "Organizational Planning and Controlling"),
    works: "budget-variance over-budget next-budget ~hosting-creep winner:11 cautionary-tale:2" });

  add("say-what-you-count", { name: "Decide what you're counting before you count", by: "cfo",
    idea: "When two honest people have two different totals, they've nearly always counted two different things.",
    hint: "Don't ask who's right. Ask each of them what goes in, what's left out, and on which day they counted.",
    clep: [M, "Functional aspects: controlling and problem solving"], read: PM(17, "Organizational Planning and Controlling"),
    works: "two-numbers how-big-are-we how-many-of-us were-we-up signed-or-kept one-wrong-figure ~nearly-signed !two-reports" });

  add("fixed-and-variable", { name: "Some costs follow the work, and some just sit there", by: "cfo",
    idea: "Costs that don't move make a good year better and a bad year terrible.",
    hint: "Sort the costs before you do anything else. If we sold nothing next month, which of them would still arrive?",
    clep: [E, "Production and costs"], read: "OpenStax Principles of Microeconomics: look for fixed and variable costs",
    works: "cost-cuts open-second hosting-creep ~stress ~next-budget winner:4 plodder:17 cautionary-tale:8" });

  add("price-of-money", { name: "Money has a price, and strings", by: "cfo",
    idea: "All money costs something: interest, a share of the company, or a promise. The cheapest-looking kind usually hides the third.",
    hint: "What do we pay, when must it be given back, and what are they allowed to do if things go badly?",
    clep: [A, "The balance sheet: long-term liabilities and equity"], read: "OpenStax Principles of Finance: look for the cost of capital, and the time value of money",
    works: "price-of-loan rate-rise dilution two-year-discount lease-or-buy ~buyback winner:9 winner:16 plodder:19 cautionary-tale:0 cautionary-tale:7" });

  add("once-or-always", { name: "Will it happen again?", by: "cfo",
    idea: "Before you admire or mourn a figure, take out what won't happen again and compare it with the same season.",
    hint: "Compared with what? And would this figure still look like this if the lucky, the seasonal and the one-off were taken out?",
    clep: [A, "The income statement: analysis of profitability"], read: "OpenStax Principles of Finance: look for the analysis of financial statements",
    works: "ebitda currency two-speeds long-view ~net-op-loss plodder:9 cautionary-tale:5 cautionary-tale:9 cautionary-tale:17 cautionary-tale:15" });

  add("what-a-customer-is-worth", { name: "Does each customer pay for themselves?", by: "cfo",
    idea: "If each customer loses you money, more customers lose you more. Work it out for one before you multiply.",
    hint: "Take a single customer. What does it cost to win them and serve them, and how long do they take to pay it back?",
    clep: [E, "Behaviour of firms: profit and marginal analysis"], read: "OpenStax Principles of Marketing, and any good account of customer lifetime value",
    works: "breakeven gross-vs-net cheap-customers price-of-a-customer segments ad-spend winner:0 winner:7 cautionary-tale:12" });

  // ---- choosing

  add("leaving-compounds", { name: "Small leaks empty large tanks", by: "sales",
    idea: "People who leave are a leak that compounds, and they've mostly decided long before they say so.",
    hint: "Don't look only at who has gone. What did they stop doing first, and who's doing that now?",
    clep: [K, "Target marketing: consumer behaviour"], read: "OpenStax Principles of Marketing: look for customer relationships and retention",
    works: "cust-loss quiet-customers leaving-or-growing ~signed-or-kept ~two-year-discount ~buy-rival winner:17 !big-cust-call case-leavers" });

  add("sunk", { name: "What's spent is spent", by: "ceo",
    idea: "Money already gone can't be saved by sending more after it. Only what happens next counts.",
    hint: "Suppose that you'd come in this morning and knew nothing about the past. What would you do with what's left?",
    clep: [E, "Basic economic concepts: marginal analysis"], read: PM(2, "Managerial Decision-Making"),
    works: "sunk exit-line ~tech-debt ~first-mover cautionary-tale:1 cautionary-tale:6 cautionary-tale:11" });

  add("what-you-give-up", { name: "Every yes is a no to something else", by: "ceo",
    idea: "The cost of a thing is the best other thing you could have done with the same money, people or morning.",
    hint: "It's probably a good idea. Good compared with what? Name the thing we wouldn't be doing.",
    clep: [E, "Basic economic concepts: scarcity and opportunity cost"], read: "OpenStax Principles of Microeconomics: look for opportunity cost",
    works: "roi-shootout say-no agenda roadmap brand-sponsor inventory-laptops ~breakeven ~travel cautionary-tale:10 cautionary-tale:14 winner:10 ~case-find-out" });

  add("odds-and-stakes", { name: "Weigh the odds, and what you can't afford", by: "cfo",
    idea: "Multiply what could happen by how likely it is. Then ask whether you could survive the bad one, whatever the average says.",
    hint: "Write down each outcome, its chance and its price. Which of them could you not live through?",
    clep: [M, "Functional aspects: decision making"], read: PM(2, "Managerial Decision-Making"),
    works: "option-value insurance choose-for-me travel patent-troll winner:6 case-alarm" });

  add("a-range-not-a-number", { name: "The future is a range", by: "cfo",
    idea: "One number about the future is a guess in a suit. Give a range, say what it rests on, and say what would change it.",
    hint: "What would have to be true for your figure to come out? And how would we know early that it wasn't?",
    clep: [M, "Functional aspects: planning"], read: PM(17, "Organizational Planning and Controlling"),
    works: "forecast-range scenario market-size trust-calib pre-mortem macro-brief ~lessons winner:15 plodder:6 plodder:12" });

  add("who-is-not-in-the-figures", { name: "Who's missing from the figures?", by: "coo",
    idea: "Averages and surveys hide people. Before you believe a figure, ask who never got into it.",
    hint: "Who got counted, who didn't, and would the ones left out have said the same?",
    clep: [K, "Role of marketing in an organization: marketing research"], read: "OpenStax Introductory Business Statistics: look for sampling and bias",
    works: "survey-trap ab-test average-customer ~queue ~cheap-customers cautionary-tale:19 !award case-training ~case-streak" });

  add("the-slowest-step", { name: "Find the slowest step", by: "coo",
    idea: "A line moves at the speed of its slowest step. Improving any other step only builds a bigger pile in front of it.",
    hint: "Follow one piece of work from end to end. Where does it wait?",
    clep: [M, "Operational aspects: operations planning and productivity"], read: "OpenStax Introduction to Business: look for operations management",
    works: "bottleneck funnel queue automate winner:1 plodder:8" });

  add("one-leg", { name: "Don't stand on one leg", by: "coo",
    idea: "Whatever you've only one of, whether it's a supplier, a customer or an expert, is in charge of you. It just hasn't mentioned it yet.",
    hint: "Suppose that it isn't there tomorrow morning. What stops, and for how long?",
    clep: [M, "Operational aspects: operations planning and control"], read: "OpenStax Introduction to Business: look for supply chains and operations",
    works: "supplier-single platform-risk succession resign ten-names ~big-customer plodder:4 !supplier-quit !expert-no-show" });

  add("mend-the-cause", { name: "Mend the cause, not the culprit", by: "coo",
    idea: "If one tired person could cause it, it'll happen again. Change whatever let them.",
    hint: "Suppose that we replaced whoever did it. Would it happen again? Then that wasn't the cause.",
    clep: [M, "Operational aspects: quality management"], read: PM(17, "Organizational Planning and Controlling"),
    works: "no-again quality-cost tech-debt ~uptime !server-room ~case-training case-find-out" });

  add("before-the-fire", { name: "Prepare while it's quiet", by: "coo",
    idea: "On the bad day nobody thinks clearly. Whatever isn't decided and rehearsed beforehand will be decided badly.",
    hint: "It's three in the morning and it has gone wrong. Who does what first, and do they know it now?",
    clep: [I, "Security: controls and disaster recovery"], read: "OpenStax Introduction to Business: look for managing information and its security",
    works: "security-basics data-breach-plan uptime ~incident-credit cautionary-tale:4 !data-stick !outage-now !evac ~case-leavers" });

  // ---- people

  add("you-get-what-you-pay-for", { name: "People do what they're rewarded for", by: "sales",
    idea: "Reward a number and you'll get the number, by whatever route is shortest.",
    hint: "Forget what the scheme is meant to do. If you were clever, tired and paid by it, what would you do?",
    clep: [M, "Organization and human resources: motivation"], read: PM(14, "Work Motivation for Performance"),
    works: "goal-trap motivate referral discount-habit nearly-signed ~gross-vs-net cautionary-tale:3 plodder:2 !sales-noise !quota-panic" });

  add("one-name", { name: "Everybody's job is nobody's job", by: "coo",
    idea: "A thing gets done when it has one name on it and a date.",
    hint: "Who, by name, will be embarrassed if it isn't done? If there are two of them, there's nobody.",
    clep: [M, "Functional aspects: organizing, authority and responsibility"], read: PM(10, "Organizational Structure and Change"),
    works: "no-owner minutes-actions two-heads ~delegation ~agenda cautionary-tale:18 plodder:10" });

  add("only-you", { name: "Do what only you can do", by: "ceo",
    idea: "The urgent shouts and the important waits. Keep what only you can do, and hand over the rest properly.",
    hint: "For each thing: what happens if it waits a week, and could somebody else do it nearly as well?",
    clep: [M, "Functional aspects: organizing and leading"], read: PM(1, "Managing and Performing"),
    works: "week inbox delegation span ~decline-gracefully" });

  add("same-test-for-all", { name: "Decide what you want before you meet them", by: "hr",
    idea: "Judge everybody by the same questions, chosen beforehand, or you'll hire whoever reminds you of yourself.",
    hint: "What does the job really need? And is everybody being measured against that, or against each other's charm?",
    clep: [M, "Organization and human resources: recruiting and selection"], read: PM(11, "Human Resource Management"),
    works: "two-candidates diversity-panel hiring-questions bias-review ~promote-who ~friend-hire case-streak ~case-alarm" });

  add("kind-and-clear", { name: "Being clear is being kind", by: "hr",
    idea: "Say what you saw, what it did and what has to change, early and in private. Silence is the unkind thing.",
    hint: "Could they say, afterwards, exactly what has to be different and by when?",
    clep: [M, "Organization and human resources: performance appraisal"], read: PM(11, "Human Resource Management"),
    works: "star feedback pip-or-exit promote-who notes-on-people mentor-new peer-boss cautionary-tale:13 !hot-desk" });

  add("why-people-stay", { name: "Pay stops people leaving. It doesn't make them stay", by: "hr",
    idea: "Unfair pay drives people out. Fair pay only gets you to nought: what holds them is the work, the boss and being noticed.",
    hint: "Is it really about the money? What happened in the month before they started to look?",
    clep: [M, "Organization and human resources: motivation, pay and benefits"], read: PM(14, "Work Motivation for Performance"),
    works: "pay-gap burnout onboarding resign ~motivate !resign-rumour !rival-offer" });

  add("once-you-know", { name: "Once you know, you have to act", by: "hr",
    idea: "The law often cares less about what happened than about what you did once you'd been told.",
    hint: "You've been told, so the company has been told. What does it now owe, and to whom?",
    clep: [L, "Legal environment: employment law"], read: "OpenStax Business Law I Essentials: look for employment law and discrimination",
    works: "complaint layoff-list union-drive contractor ada-access ~whistle ~pay-gap !harass-hall !tax-visit" });

  add("whose-side", { name: "Whose side is the adviser on?", by: "hr",
    idea: "A conflict of interest doesn't mean that anybody did wrong. It means that nobody can tell, and so it has to be declared.",
    hint: "Who gains, and does everybody in the room know it? Imagine it read out to them.",
    clep: [M, "Contemporary issues: ethics and social responsibility"], read: PM(5, "Ethics, Corporate Responsibility, and Sustainability"),
    works: "gift friend-hire ethics-line whistle antitrust-lunch ~brand-sponsor winner:2 plodder:18" });

  add("room-for-no", { name: "Make it safe to disagree", by: "hr",
    idea: "When nobody objects, it doesn't mean that they agree. It means that you haven't made it cheap to say so.",
    hint: "Who in that room knows something, and what would it have cost them to say it?",
    clep: [M, "Functional aspects: group dynamics, conflict and communication"], read: PM(15, "Managing Teams"),
    works: "quiet-meeting lessons culture-slogan ~two-heads ~pre-mortem !board-early !desk-swap" });

  add("losing-something", { name: "People don't resist change. They resist loss", by: "hr",
    idea: "Find out what each of them is about to lose, and say it aloud before you say what they'll gain.",
    hint: "Who loses something by this, and has anybody admitted it to them?",
    clep: [M, "Functional aspects: change"], read: PM(10, "Organizational Structure and Change"),
    works: "change-resist remote-rule rumour bad-news-staff ~culture-slogan !social" });

  // ---- words and law

  add("answer-first", { name: "The answer comes first", by: "ceo",
    idea: "Say the conclusion, then the reason, then stop. A busy reader may only get as far as your first line.",
    hint: "If they read only your first sentence, what would they know?",
    clep: [M, "Functional aspects: communication"], read: PM(16, "Managerial Communication"),
    works: "jargon one-page say-it-shorter one-page-for-the-board board-deck speech ~brief-me" });

  add("own-it", { name: "Own it, mend it, stop", by: "ceo",
    idea: "People forgive a mistake far sooner than an explanation. Say what happened, say sorry, say what's being done.",
    hint: "Read it as the person who was let down. Which sentence is there for them, and which is there for us?",
    clep: [M, "Functional aspects: communication"], read: PM(16, "Managerial Communication"),
    works: "angry-letter apology bad-review incident-credit press-call ~decline-gracefully !press-lobby !price-page plodder:16" });

  add("who-may-hear", { name: "Who may be told, and when", by: "hr",
    idea: "Say nothing that you can't prove, and nothing to one investor that you haven't told them all.",
    hint: "Is it true, can we show it, and does everybody who's entitled to it get it at the same moment?",
    clep: [L, "Legal environment: government regulation and ethics"], read: "OpenStax Business Law I Essentials: look for securities regulation",
    works: "investor-q claims-law board-minutes brief-me pre-tax ~exit-offer plodder:11 !leak !wrong-email" });

  add("what-you-signed", { name: "It means what it says", by: "hr",
    idea: "A contract is for the day you've stopped liking each other. Read it as if that day had come.",
    hint: "Read it as your worst enemy would. What does it let them do, and what does it stop you doing?",
    clep: [L, "Contracts"], read: "OpenStax Business Law I Essentials: look for contracts",
    works: "contract-read noncompete ip-leak ~price-of-loan ~platform-risk winner:12 !contract-clash !cust-lawsuit" });

  // ---- customers and rivals

  add("price-moves-people", { name: "A price is a question to the customer", by: "sales",
    idea: "What matters is who leaves when the price goes up, and who'd have paid it anyway when it comes down.",
    hint: "Who'd really behave differently at the new price? And what do you lose on everybody who wouldn't have?",
    clep: [E, "Supply and demand: elasticity"], read: "OpenStax Principles of Microeconomics: look for elasticity",
    works: "price-war price-test supply-demand bundle ~discount-habit winner:5 plodder:13" });

  add("hard-to-leave", { name: "What stops them going elsewhere?", by: "sales",
    idea: "A feature can be copied by the spring. Lasting advantage is whatever gets harder to leave the longer they stay.",
    hint: "If a richer rival did the same tomorrow, why would anybody stay? And who has that hold over us?",
    clep: [M, "Operational aspects: strategic planning"], read: PM(9, "The Strategic Management Process"),
    works: "moat forces first-mover ~platform-risk ~swot-honest winner:13 winner:18 plodder:5" });

  add("what-they-came-for", { name: "They aren't all the same customer", by: "sales",
    idea: "People don't buy what you make. They buy getting something done, and different people are getting different things done.",
    hint: "What was happening in their day when they went looking for us? Is it the same for all of them?",
    clep: [K, "Target marketing: segmentation, positioning and consumer behaviour"], read: "OpenStax Principles of Marketing: look for segmentation and consumer behaviour",
    works: "why-buy big-customer international swot-honest ~segments ~average-customer ~ada-access winner:3 winner:14 plodder:4" });

  add("who-needs-whom", { name: "Who can walk away?", by: "sales",
    idea: "The stronger side is whoever could more easily leave. Work out your own next-best choice before you talk about price.",
    hint: "What does each side do if there's no deal? Whoever minds that less is in charge.",
    clep: [M, "Operational aspects: strategic planning"], read: PM(8, "Strategic Analysis"),
    works: "partner-or-not buy-rival represent-me exit-offer ~patent-troll winner:19 !visitor" });

  add("who-it-is-for", { name: "Whose company is it?", by: "ceo",
    idea: "Those who run a company hold it in trust for others, and have to be able to show that they thought about them.",
    hint: "Who's affected, who's owed what, and could you defend how it was decided as well as what was decided?",
    clep: [M, "Contemporary issues: social responsibility"], read: PM(5, "Ethics, Corporate Responsibility, and Sustainability"),
    works: "trade-off-stake exit-offer buyback ~board-minutes net-op-loss plodder:14 plodder:15" });

  /** Which ideas an assignment practises, the main one first. `name` is as in `works`. */
  const OF = {};
  for (const main of [true, false]) for (const { id, works } of Object.values(CONCEPTS)) for (const name of works) {
    if (name.startsWith("~") === main) continue;
    (OF[name.replace("~", "")] ??= []).push(id);
  }

  /** The ideas in a piece of work: its own list if it has one, or else what's written above. */
  function conceptsOf({ kind, id }, history, task = null) {
    if (task?.concepts) return task.concepts.filter((name) => CONCEPTS[name]);
    return OF[kind === "story" ? `${history}:${id}` : kind === "surprise" ? `!${id}` : id] ?? [];
  }

  Object.assign(globalThis, { CONCEPTS, conceptsOf });
}
