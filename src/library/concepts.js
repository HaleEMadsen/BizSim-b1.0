// The ideas underneath the work. Each assignment practises one or two of them, whatever it seems
// to be about, so a lesson that was missed can come back in different clothes: see src/recall.js.
// `idea` is the lesson in a sentence, shown only once the work is marked. `hint` is a nudge and
// `example` a case worked through by `by`, on something else entirely, for those who are new to
// the subject: neither may give away the answer to an assignment. `clep` is [exam, part of it],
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
    example: "A wedding hall I used to keep the books for took $6,000 in March for a party in September. In March: cash up by $6,000, revenue nothing, and a debt of one party. In September: revenue of $6,000, and no cash at all. The owner looked rich in spring and poor in autumn, and he was the same man. So I go through it in two columns, one for what was earned and one for what moved, and I never let a figure sit in both without a reason.",
    clep: [A, "Statement of cash flows"], read: "OpenStax Principles of Accounting, Volume 1: look for accrual accounting and the statement of cash flows",
    works: "three-papers close-quarter cash-from-loss profit-or-cash ~two-year-discount plodder:0 plodder:1 plodder:3 winner:8" });

  add("cash-runs-out", { name: "Companies die of running out of cash", by: "cfo",
    idea: "A company doesn't die of losses. It dies on the day it can't pay, and that day comes sooner than the average says.",
    hint: "Dividing the cash by the burn gives you the hopeful answer. What would make a month worse than the average one?",
    example: "A bakery has $90K and loses $10K a month. Nine months, says everybody. But the oven lease renews in month five for $20K. And flour is paid for before bread is sold. I put the months side by side and wrote in what's due in each. The money ran out in month seven. Nobody had been lying. They'd divided once and stopped. Always look for the worst month, not the average one, and then ask what you'd have to decide before it.",
    clep: [A, "The balance sheet: analysis of liquidity and solvency"], read: "OpenStax Principles of Finance: look for liquidity, and cash budgets",
    works: "runway stress four-quarters-of-cash pay-suppliers ~own ~insurance cautionary-tale:16 !payroll !bank-call" });

  add("a-sale-is-not-cash", { name: "A sale isn't finished until it's paid for", by: "cfo",
    idea: "An unpaid invoice is a loan you've made to a customer, at no interest, without being asked.",
    hint: "Who owes it, how long have they owed it, and what do they usually do? An old debt isn't the same thing as a young one.",
    example: "My uncle sold boats. One year he sold the most he ever had, and couldn't pay the electricity. Forty per cent of the money was still out, and most of that was with two men he liked. I sorted the list by age and not by size: under a month, leave it; past two, telephone; past three, assume that you'll lose half and be pleased if you don't. Then he changed the terms for the next boat. Chasing gets back this year's money. The terms get next year's.",
    clep: [A, "The balance sheet: receivables and bad debts"], read: "OpenStax Principles of Accounting, Volume 1: look for accounting for receivables",
    works: "receivables slow-payers ~pay-suppliers ~pre-tax plodder:7 !late-invoice" });

  add("two-pairs-of-hands", { name: "Nobody should hold both keys", by: "cfo",
    idea: "Controls aren't an insult to honest people. They're what lets you go on believing that people are honest.",
    hint: "Follow one payment from the asking to the paying. How many different people had to say yes?",
    example: "A golf club lost $40K over three years to a treasurer whom everybody adored. He opened the post, wrote up the book, and paid in the cheques. Three jobs, one man. I didn't ask who seemed shifty. I drew the path of a dollar and marked each place where the same person asked and approved. There were four. Adored people pass every test except that one.",
    clep: [A, "The balance sheet: cash and internal controls"], read: "OpenStax Principles of Accounting, Volume 1: look for internal controls and fraud",
    works: "spot-expenses audit-letter expense-fraud ~one-wrong-figure ~contract-read !wire !intern-access" });

  add("why-it-differs", { name: "A gap has parts", by: "cfo",
    idea: "\"Over budget\" isn't an explanation. Split the gap into what we did more of and what cost more each.",
    hint: "Before you ask whether the gap is bad, ask what it's made of. How much is volume, and how much is price?",
    example: "The canteen spent $13,200 against a plan of $10,000, and somebody wanted the cook's head. I split it. They'd planned 1,000 lunches at $10. They served 1,200 at $11. The extra 200 people account for $2,000. The dearer lunch accounts for $1,200. The first part is success with a bill attached. Only the second is a question for the cook, and it's a third of the size of the shouting.",
    clep: [M, "Functional aspects: controlling and budgeting"], read: PM(17, "Organizational Planning and Controlling"),
    works: "budget-variance over-budget next-budget ~hosting-creep winner:11 cautionary-tale:2" });

  add("say-what-you-count", { name: "Decide what you're counting before you count", by: "cfo",
    idea: "When two honest people have two different totals, they've nearly always counted two different things.",
    hint: "Don't ask who's right. Ask each of them what goes in, what's left out, and on which day they counted.",
    example: "Two wardens counted visitors to the same castle: 4,100 and 5,300. One counted tickets. The other counted heads at the gate, and children go in free. Neither was wrong, and they hadn't spoken since April. I wrote each definition down in one line, found the 1,200 children between them, and asked which question we were answering. Income? Tickets. Lavatories? Heads.",
    clep: [M, "Functional aspects: controlling and problem solving"], read: PM(17, "Organizational Planning and Controlling"),
    works: "two-numbers how-big-are-we how-many-of-us were-we-up signed-or-kept one-wrong-figure ~nearly-signed !two-reports" });

  add("fixed-and-variable", { name: "Some costs follow the work, and some just sit there", by: "cfo",
    idea: "Costs that don't move make a good year better and a bad year terrible.",
    hint: "Sort the costs before you do anything else. If we sold nothing next month, which of them would still arrive?",
    example: "A ferry costs the same whether it carries two people or two hundred: crew, fuel, harbour. Only the sandwiches vary. On a full crossing nearly every extra ticket is profit. In a wet February it's the same sum the other way round. When the owner wanted ten per cent off costs, he began with the sandwiches, because they were easy to see. I showed him that the whole sandwich bill came to three per cent. You can't save what isn't there.",
    clep: [E, "Production and costs"], read: "OpenStax Principles of Microeconomics: look for fixed and variable costs",
    works: "cost-cuts open-second hosting-creep ~stress ~next-budget winner:4 plodder:17 cautionary-tale:8" });

  add("price-of-money", { name: "Money has a price, and strings", by: "cfo",
    idea: "All money costs something: interest, a share of the company, or a promise. The cheapest-looking kind usually hides the third.",
    hint: "What do we pay, when must it be given back, and what are they allowed to do if things go badly?",
    example: "A farmer had two offers for $100K. The bank wanted 8%, and his field as security. His cousin wanted no interest at all, only a fifth of the farm. The farm made $60K a year. I wrote down what each would cost in a good year: the bank $8K, the cousin $12K, and the cousin never stops. Then I did it for a bad year: the bank takes the field, and the cousin takes a fifth of nothing. There's no free one. There's the one whose bad year you can live with.",
    clep: [A, "The balance sheet: long-term liabilities and equity"], read: "OpenStax Principles of Finance: look for the cost of capital, and the time value of money",
    works: "price-of-loan rate-rise dilution two-year-discount lease-or-buy ~buyback winner:9 winner:16 plodder:19 cautionary-tale:0 cautionary-tale:7" });

  add("once-or-always", { name: "Will it happen again?", by: "cfo",
    idea: "Before you admire or mourn a figure, take out what won't happen again and compare it with the same season.",
    hint: "Compared with what? And would this figure still look like this if the lucky, the seasonal and the one-off were taken out?",
    example: "An ice cream shop doubled its sales between March and July and asked for a loan to build a second one. I put this July beside last July: up by four per cent. Then I took out the week when a film crew ate there: up by one. It's a pleasant shop that isn't growing. The question to ask of any fine figure is what it would be next year if nobody did anything clever.",
    clep: [A, "The income statement: analysis of profitability"], read: "OpenStax Principles of Finance: look for the analysis of financial statements",
    works: "ebitda currency two-speeds long-view ~net-op-loss plodder:9 cautionary-tale:5 cautionary-tale:9 cautionary-tale:17 cautionary-tale:15" });

  add("what-a-customer-is-worth", { name: "Does each customer pay for themselves?", by: "cfo",
    idea: "If each customer loses you money, more customers lose you more. Work it out for one before you multiply.",
    hint: "Take a single customer. What does it cost to win them and serve them, and how long do they take to pay it back?",
    example: "A gym spends $180 in advertising and free sessions on each new member, who pays $40 a month and costs $10 to serve. So each brings in $30 a month, and pays us back after six. The average member stays for five. The place was packed, and every new face made it poorer. I'd have sworn it was thriving. Do it for one person first, and only then for the crowd.",
    clep: [E, "Behaviour of firms: profit and marginal analysis"], read: "OpenStax Principles of Marketing, and any good account of customer lifetime value",
    works: "breakeven gross-vs-net cheap-customers price-of-a-customer segments ad-spend winner:0 winner:7 cautionary-tale:12" });

  // ---- choosing

  add("leaving-compounds", { name: "Small leaks empty large tanks", by: "sales",
    idea: "People who leave are a leak that compounds, and they've mostly decided long before they say so.",
    hint: "Don't look only at who has gone. What did they stop doing first, and who's doing that now?",
    example: "My old choir had 200 members, and lost two in every hundred each month. It sounds like nothing. After a year 43 had gone, and we'd been so busy recruiting that nobody noticed. I went back through the register. Nearly all of them had missed three rehearsals before they resigned. So we stopped printing posters and started telephoning whoever had missed two. It's cheaper to keep an alto than to find one.",
    clep: [K, "Target marketing: consumer behaviour"], read: "OpenStax Principles of Marketing: look for customer relationships and retention",
    works: "cust-loss quiet-customers leaving-or-growing ~signed-or-kept ~two-year-discount ~buy-rival winner:17 !big-cust-call" });

  add("sunk", { name: "What's spent is spent", by: "ceo",
    idea: "Money already gone can't be saved by sending more after it. Only what happens next counts.",
    hint: "Suppose that you'd come in this morning and knew nothing about the past. What would you do with what's left?",
    example: "I once spent two years restoring a motorcycle. By the end I'd put in $4,000 and it was worth $1,500. The last part was going to cost $900. Everybody asked me how I could stop now. Wrong question. The right one: would I pay $900 today to own a motorcycle worth $1,500? As it happens, yes. Had the part been $1,600, no, however many weekends I'd given it. The $4,000 isn't in the sum either way. It only shouts from the back of the room.",
    clep: [E, "Basic economic concepts: marginal analysis"], read: PM(2, "Managerial Decision-Making"),
    works: "sunk exit-line ~tech-debt ~first-mover cautionary-tale:1 cautionary-tale:6 cautionary-tale:11" });

  add("what-you-give-up", { name: "Every yes is a no to something else", by: "ceo",
    idea: "The cost of a thing is the best other thing you could have done with the same money, people or morning.",
    hint: "It's probably a good idea. Good compared with what? Name the thing we wouldn't be doing.",
    example: "A museum had one free gallery and three proposals for it, each of them worthy. Everybody argued about which was good. They all were. So I ranked them by what each would bring in for a month of the room: school visits 900 people, a sculptor 400, a café 600. Then I asked what we'd be turning away with each choice. The sculptor would've cost us nine hundred children. Put like that, it took four minutes.",
    clep: [E, "Basic economic concepts: scarcity and opportunity cost"], read: "OpenStax Principles of Microeconomics: look for opportunity cost",
    works: "roi-shootout say-no agenda roadmap brand-sponsor inventory-laptops ~breakeven ~travel cautionary-tale:10 cautionary-tale:14 winner:10" });

  add("odds-and-stakes", { name: "Weigh the odds, and what you can't afford", by: "cfo",
    idea: "Multiply what could happen by how likely it is. Then ask whether you could survive the bad one, whatever the average says.",
    hint: "Write down each outcome, its chance and its price. Which of them could you not live through?",
    example: "A farmer can plant wheat, which earns $50K whatever happens, or grapes: $150K if there's no frost, and nothing if there is. The chance of frost is 40%. On average grapes bring $90K, so grapes win. But he owes the bank $30K in the autumn. Four years in ten he'd lose the farm for the sake of an average that he'd never live to collect. So he plants grapes on half. Do the sum first. Then ask what the sum has left out.",
    clep: [M, "Functional aspects: decision making"], read: PM(2, "Managerial Decision-Making"),
    works: "option-value insurance choose-for-me travel patent-troll winner:6" });

  add("a-range-not-a-number", { name: "The future is a range", by: "cfo",
    idea: "One number about the future is a guess in a suit. Give a range, say what it rests on, and say what would change it.",
    hint: "What would have to be true for your figure to come out? And how would we know early that it wasn't?",
    example: "Asked how many people would come to the summer fair, I said between 600 and 1,400, and probably a thousand. They groaned: they wanted a number. So I told them what it hung on, which was rain, and that the forecast on Wednesday would settle most of it. We ordered for 800, and held an option on 500 more until Thursday. That's what a range is for. It tells you what to put off deciding, and until when.",
    clep: [M, "Functional aspects: planning"], read: PM(17, "Organizational Planning and Controlling"),
    works: "forecast-range scenario market-size trust-calib pre-mortem macro-brief ~lessons winner:15 plodder:6 plodder:12" });

  add("who-is-not-in-the-figures", { name: "Who's missing from the figures?", by: "coo",
    idea: "Averages and surveys hide people. Before you believe a figure, ask who never got into it.",
    hint: "Who got counted, who didn't, and would the ones left out have said the same?",
    example: "A hospital found that patients who were visited daily got better more slowly. Stop the visits? I asked who gets visited daily. The very ill do. The figure was true, and the conclusion would've been a disgrace. Another time, average waiting was ten minutes: half the people waited none, and the other half waited twenty and were furious. So I ask for the list behind the figure, and I look at both ends of it before the middle.",
    clep: [K, "Role of marketing in an organization: marketing research"], read: "OpenStax Introductory Business Statistics: look for sampling and bias",
    works: "survey-trap ab-test average-customer ~queue ~cheap-customers cautionary-tale:19 !award" });

  add("the-slowest-step", { name: "Find the slowest step", by: "coo",
    idea: "A line moves at the speed of its slowest step. Improving any other step only builds a bigger pile in front of it.",
    hint: "Follow one piece of work from end to end. Where does it wait?",
    example: "Our village bakery wanted a second oven because the queue went out of the door. I stood there for an hour. Bread was piling up on the shelf behind the counter. The oven was well ahead. One person was both wrapping and taking the money, and nobody could pay while she wrapped. A second oven would've given us a larger pile of cooling bread. A stool and a teenager gave us no queue. Look for the pile. The trouble's just after it.",
    clep: [M, "Operational aspects: operations planning and productivity"], read: "OpenStax Introduction to Business: look for operations management",
    works: "bottleneck funnel queue automate winner:1 plodder:8" });

  add("one-leg", { name: "Don't stand on one leg", by: "coo",
    idea: "Whatever you've only one of, whether it's a supplier, a customer or an expert, is in charge of you. It just hasn't mentioned it yet.",
    hint: "Suppose that it isn't there tomorrow morning. What stops, and for how long?",
    example: "A theatre had one man who understood the lights. Wonderful man. He took a fortnight's holiday, and they performed Macbeth in daylight. I made a list of everything where the answer to \"who else?\" was \"nobody\", and put beside each how long we'd be dark without it. Most didn't matter. Three did. For those three you pay for a second leg, though it looks wasteful on every ordinary day.",
    clep: [M, "Operational aspects: operations planning and control"], read: "OpenStax Introduction to Business: look for supply chains and operations",
    works: "supplier-single platform-risk succession resign ten-names ~big-customer plodder:4 !supplier-quit !expert-no-show" });

  add("mend-the-cause", { name: "Mend the cause, not the culprit", by: "coo",
    idea: "If one tired person could cause it, it'll happen again. Change whatever let them.",
    hint: "Suppose that we replaced whoever did it. Would it happen again? Then that wasn't the cause.",
    example: "A nurse gave the wrong bottle. Sack her? I asked why. The bottles looked alike. Why? They were bought from one maker, to save four cents. Why were they side by side? Alphabetical order. By the fifth why we'd a red label, a second shelf and no sacking, and it never happened again. Had we stopped at the first why, we'd have had a new nurse and the same two bottles.",
    clep: [M, "Operational aspects: quality management"], read: PM(17, "Organizational Planning and Controlling"),
    works: "no-again quality-cost tech-debt ~uptime !server-room" });

  add("before-the-fire", { name: "Prepare while it's quiet", by: "coo",
    idea: "On the bad day nobody thinks clearly. Whatever isn't decided and rehearsed beforehand will be decided badly.",
    hint: "It's three in the morning and it has gone wrong. Who does what first, and do they know it now?",
    example: "On ships they practise abandoning them, in good weather, with everybody complaining. The one I sailed on had a card at each post, with three lines: where to go, what to bring, who counts heads. Not a manual. Nobody reads a manual in the water. When I plan for trouble I begin with the first ten minutes and the names, and I put what's likely before what's spectacular. More people are hurt on the stairs than by icebergs.",
    clep: [I, "Security: controls and disaster recovery"], read: "OpenStax Introduction to Business: look for managing information and its security",
    works: "security-basics data-breach-plan uptime ~incident-credit cautionary-tale:4 !data-stick !outage-now !evac" });

  // ---- people

  add("you-get-what-you-pay-for", { name: "People do what they're rewarded for", by: "sales",
    idea: "Reward a number and you'll get the number, by whatever route is shortest.",
    hint: "Forget what the scheme is meant to do. If you were clever, tired and paid by it, what would you do?",
    example: "A town paid a dollar for every rat's tail that was brought in. Within a month people were breeding rats. Nobody was wicked. The town had bought tails and hoped for fewer rats. When somebody shows me a target, I play the villain for five minutes: what's the laziest way to hit this? If it hurts us, the target's wrong. Then I pair it with a second measure that the villain would have to spoil.",
    clep: [M, "Organization and human resources: motivation"], read: PM(14, "Work Motivation for Performance"),
    works: "goal-trap motivate referral discount-habit nearly-signed ~gross-vs-net cautionary-tale:3 plodder:2 !sales-noise !quota-panic" });

  add("one-name", { name: "Everybody's job is nobody's job", by: "coo",
    idea: "A thing gets done when it has one name on it and a date.",
    hint: "Who, by name, will be embarrassed if it isn't done? If there are two of them, there's nobody.",
    example: "Our street agreed that somebody ought to see to the broken lamp. Forty households agreed, warmly, for two years. Then I wrote on a piece of paper: Mrs Okafor rings the council by Friday, and tells the rest of us what they said. It was mended in nine days. Look at how small that is. One name, one verb, one day, and somebody waiting to hear.",
    clep: [M, "Functional aspects: organizing, authority and responsibility"], read: PM(10, "Organizational Structure and Change"),
    works: "no-owner minutes-actions two-heads ~delegation ~agenda cautionary-tale:18 plodder:10" });

  add("only-you", { name: "Do what only you can do", by: "ceo",
    idea: "The urgent shouts and the important waits. Keep what only you can do, and hand over the rest properly.",
    hint: "For each thing: what happens if it waits a week, and could somebody else do it nearly as well?",
    example: "My first week in charge of a kitchen, I spent an hour peeling carrots because I was the fastest peeler. The menu for the wedding never got written. I made two lists that night: things only I could decide, and things I merely liked being good at. The carrots were on the second. Now I sort by two questions, whether it can wait and whether it needs me, and whatever needs me and can't wait goes first, before the pleasant ones.",
    clep: [M, "Functional aspects: organizing and leading"], read: PM(1, "Managing and Performing"),
    works: "week inbox delegation span ~decline-gracefully" });

  add("same-test-for-all", { name: "Decide what you want before you meet them", by: "hr",
    idea: "Judge everybody by the same questions, chosen beforehand, or you'll hire whoever reminds you of yourself.",
    hint: "What does the job really need? And is everybody being measured against that, or against each other's charm?",
    example: "An orchestra chose its players by listening, and somehow they were all somebody's pupil. Then they put up a curtain, and laid a carpet so that nobody could hear the shoes. The winners changed. The judges weren't bad people. They'd been hearing with their eyes. So before I meet anybody I write down four things that the job needs and how I'd know them, ask each person the same, and score it before I've discussed it with a soul.",
    clep: [M, "Organization and human resources: recruiting and selection"], read: PM(11, "Human Resource Management"),
    works: "two-candidates diversity-panel hiring-questions bias-review ~promote-who ~friend-hire" });

  add("kind-and-clear", { name: "Being clear is being kind", by: "hr",
    idea: "Say what you saw, what it did and what has to change, early and in private. Silence is the unkind thing.",
    hint: "Could they say, afterwards, exactly what has to be different and by when?",
    example: "We'd a receptionist who sighed at people. For a year everybody told me about it, and nobody told her. I said: \"Yesterday, when the man with the parcel asked for a pen, you sighed, and he apologized for coming in. I need people to feel welcome.\" She was horrified. She'd no idea. One occasion, what it did, what I needed. No \"always\", no \"attitude\", and no biscuit on either side of it to hide the taste.",
    clep: [M, "Organization and human resources: performance appraisal"], read: PM(11, "Human Resource Management"),
    works: "star feedback pip-or-exit promote-who notes-on-people mentor-new peer-boss cautionary-tale:13 !hot-desk" });

  add("why-people-stay", { name: "Pay stops people leaving. It doesn't make them stay", by: "hr",
    idea: "Unfair pay drives people out. Fair pay only gets you to nought: what holds them is the work, the boss and being noticed.",
    hint: "Is it really about the money? What happened in the month before they started to look?",
    example: "Three waiters left the same café in one summer, and the owner put up wages. A fourth left. I asked the fourth. The rota came out on Sunday night for Monday morning, so nobody could ever promise their children anything. It cost nothing to put it up on Thursdays. If the pay's unfair, mend it at once, because nothing else will be heard until you do. But then keep asking. The first reason that people give is the one that's easiest to say.",
    clep: [M, "Organization and human resources: motivation, pay and benefits"], read: PM(14, "Work Motivation for Performance"),
    works: "pay-gap burnout onboarding resign ~motivate !resign-rumour !rival-offer" });

  add("once-you-know", { name: "Once you know, you have to act", by: "hr",
    idea: "The law often cares less about what happened than about what you did once you'd been told.",
    hint: "You've been told, so the company has been told. What does it now owe, and to whom?",
    example: "A swimming pool attendant was told about a loose tile, in confidence, by somebody who didn't want a fuss. He kept the confidence. A week later a child fell. Nobody asked him about the tile. They asked when he'd known. So when somebody says \"don't tell anyone\", I say, before they go on, that there are things I can't keep to myself. Then I act, I tell them what I've done, and I make sure that it doesn't cost them for having spoken.",
    clep: [L, "Legal environment: employment law"], read: "OpenStax Business Law I Essentials: look for employment law and discrimination",
    works: "complaint layoff-list union-drive contractor ada-access ~whistle ~pay-gap !harass-hall !tax-visit" });

  add("whose-side", { name: "Whose side is the adviser on?", by: "hr",
    idea: "A conflict of interest doesn't mean that anybody did wrong. It means that nobody can tell, and so it has to be declared.",
    hint: "Who gains, and does everybody in the room know it? Imagine it read out to them.",
    example: "The man who judged the vegetable show was married to the woman who'd grown the winning marrow. It was a fine marrow. It would've won anywhere. It didn't matter: by teatime no one believed any of the prizes. He needn't have cheated to do harm. He only had to say nothing. If he'd stood up at ten in the morning and said \"that one's my wife's, somebody else do marrows\", there'd have been a laugh and no story.",
    clep: [M, "Contemporary issues: ethics and social responsibility"], read: PM(5, "Ethics, Corporate Responsibility, and Sustainability"),
    works: "gift friend-hire ethics-line whistle antitrust-lunch ~brand-sponsor winner:2 plodder:18" });

  add("room-for-no", { name: "Make it safe to disagree", by: "hr",
    idea: "When nobody objects, it doesn't mean that they agree. It means that you haven't made it cheap to say so.",
    hint: "Who in that room knows something, and what would it have cost them to say it?",
    example: "A captain I knew always gave his opinion last. As a young man he'd given it first, and six people had nodded him on to a sandbank that two of them had seen. They'd assumed that he'd seen it too. After that he'd go round the table from the youngest up, and ask each what could go wrong. Not \"any objections?\", because everybody knows the answer to that one. \"Tell me one thing I'll regret.\"",
    clep: [M, "Functional aspects: group dynamics, conflict and communication"], read: PM(15, "Managing Teams"),
    works: "quiet-meeting lessons culture-slogan ~two-heads ~pre-mortem !board-early !desk-swap" });

  add("losing-something", { name: "People don't resist change. They resist loss", by: "hr",
    idea: "Find out what each of them is about to lose, and say it aloud before you say what they'll gain.",
    hint: "Who loses something by this, and has anybody admitted it to them?",
    example: "A library moved its catalogue on to a computer. The new one was better in every way, and the librarians hated it. I asked the oldest one why. For thirty years people had come to her desk to ask, and now they'd go to a screen. It wasn't the computer. It was her desk. So she became the one who taught people to use it. Tell them what's ending, tell them what isn't, and give whoever loses the most something real to do in the new arrangement.",
    clep: [M, "Functional aspects: change"], read: PM(10, "Organizational Structure and Change"),
    works: "change-resist remote-rule rumour bad-news-staff ~culture-slogan !social" });

  // ---- words and law

  add("answer-first", { name: "The answer comes first", by: "ceo",
    idea: "Say the conclusion, then the reason, then stop. A busy reader may only get as far as your first line.",
    hint: "If they read only your first sentence, what would they know?",
    example: "My first report was eleven pages about a leaking roof. On page nine it said that the ceiling might fall. My boss read page one and went to lunch. Now I write the last line first: \"Close the east room today. The ceiling isn't safe. Mending it costs $4,000 and takes a week.\" Then the evidence, for whoever wants it. If I can't write that first line, it isn't that I haven't got the words. I haven't finished thinking.",
    clep: [M, "Functional aspects: communication"], read: PM(16, "Managerial Communication"),
    works: "jargon one-page say-it-shorter one-page-for-the-board board-deck speech ~brief-me" });

  add("own-it", { name: "Own it, mend it, stop", by: "ceo",
    idea: "People forgive a mistake far sooner than an explanation. Say what happened, say sorry, say what's being done.",
    hint: "Read it as the person who was let down. Which sentence is there for them, and which is there for us?",
    example: "A hotel lost my father's suitcase. The first letter said that luggage \"may on occasion be subject to delay\". He never went back, and told everybody. Another hotel burnt his shirt. The manager came up himself: \"We burnt your shirt. I'm sorry. Here's the money, and my card if you're ever here again.\" He went there for twenty years. Look at who does what in the second one. We burnt it. Not \"it was burnt\".",
    clep: [M, "Functional aspects: communication"], read: PM(16, "Managerial Communication"),
    works: "angry-letter apology bad-review incident-credit press-call ~decline-gracefully !press-lobby !price-page plodder:16" });

  add("who-may-hear", { name: "Who may be told, and when", by: "hr",
    idea: "Say nothing that you can't prove, and nothing to one investor that you haven't told them all.",
    hint: "Is it true, can we show it, and does everybody who's entitled to it get it at the same moment?",
    example: "The secretary of a horse-racing club mentioned over dinner that the favourite was lame. One friend at the table changed his bet. Nobody had lied. But it wasn't his to give to one person: it belonged to everybody who'd bought a ticket. I keep three boxes. What's public, I may say. What's private, I say isn't mine to tell. And whatever I only hope, I call a hope. Trouble always begins with something from the third box that's told as if it were in the first.",
    clep: [L, "Legal environment: government regulation and ethics"], read: "OpenStax Business Law I Essentials: look for securities regulation",
    works: "investor-q claims-law board-minutes brief-me pre-tax ~exit-offer plodder:11 !leak !wrong-email" });

  add("what-you-signed", { name: "It means what it says", by: "hr",
    idea: "A contract is for the day you've stopped liking each other. Read it as if that day had come.",
    hint: "Read it as your worst enemy would. What does it let them do, and what does it stop you doing?",
    example: "My sister rented a stall at a market. A friendly man, a handshake, and one page she signed without her glasses. In November she wanted to stop. Line nine said that it renewed each year unless she'd written by September. He was still friendly. He was also right. Now I read the ends first: how does it end, who pays if it goes wrong, and up to how much? What people promised aloud isn't in it. If it matters, it goes on the page before the pen comes out.",
    clep: [L, "Contracts"], read: "OpenStax Business Law I Essentials: look for contracts",
    works: "contract-read noncompete ip-leak ~price-of-loan ~platform-risk winner:12 !contract-clash !cust-lawsuit" });

  // ---- customers and rivals

  add("price-moves-people", { name: "A price is a question to the customer", by: "sales",
    idea: "What matters is who leaves when the price goes up, and who'd have paid it anyway when it comes down.",
    hint: "Who'd really behave differently at the new price? And what do you lose on everybody who wouldn't have?",
    example: "A cinema halved its Tuesday price. Tuesday filled up, and they opened champagne. I asked where the people had come from. Two in three used to come on a Friday, at full price. They'd paid their best customers to change days. A cut costs you on everybody who'd have come regardless, and earns you only the ones who wouldn't. Count both before you print the poster. For a rise it's the same sum backwards.",
    clep: [E, "Supply and demand: elasticity"], read: "OpenStax Principles of Microeconomics: look for elasticity",
    works: "price-war price-test supply-demand bundle ~discount-habit winner:5 plodder:13" });

  add("hard-to-leave", { name: "What stops them going elsewhere?", by: "sales",
    idea: "A feature can be copied by the spring. Lasting advantage is whatever gets harder to leave the longer they stay.",
    hint: "If a richer rival did the same tomorrow, why would anybody stay? And who has that hold over us?",
    example: "Two barbers on the same street, and the same haircut. The new one's cheaper and has better chairs. The old one's full, because he knows how each of them likes it, and never has to ask. That can't be bought with chairs. When I look at any business, I cross out everything that a rich man could copy by Christmas, and look at what's left on the page. Sometimes it's nothing. It's better to know.",
    clep: [M, "Operational aspects: strategic planning"], read: PM(9, "The Strategic Management Process"),
    works: "moat forces first-mover ~platform-risk ~swot-honest winner:13 winner:18 plodder:5" });

  add("what-they-came-for", { name: "They aren't all the same customer", by: "sales",
    idea: "People don't buy what you make. They buy getting something done, and different people are getting different things done.",
    hint: "What was happening in their day when they went looking for us? Is it the same for all of them?",
    example: "A shop sold more drills in December than in the rest of the year. The owner put up posters about power and torque. I asked the buyers. They were women, buying presents, who wanted to know whether it could be exchanged. Two kinds of customer, one drill, and the poster was talking to the one who wasn't there. So I don't ask people whether they like the product. I ask what was going on on the day they bought it.",
    clep: [K, "Target marketing: segmentation, positioning and consumer behaviour"], read: "OpenStax Principles of Marketing: look for segmentation and consumer behaviour",
    works: "why-buy big-customer international swot-honest ~segments ~average-customer ~ada-access winner:3 winner:14 plodder:4" });

  add("who-needs-whom", { name: "Who can walk away?", by: "sales",
    idea: "The stronger side is whoever could more easily leave. Work out your own next-best choice before you talk about price.",
    hint: "What does each side do if there's no deal? Whoever minds that less is in charge.",
    example: "I bought a house from a man who mentioned, while showing me the garden, that he started work in Oslo in three weeks. He'd told me everything. His other choice was an empty house a thousand miles away. Mine was to go on renting, and I was comfortable. We were both perfectly pleasant, and I paid nine per cent less. Before any deal I write two lines: what I'll do if we don't agree, and what they will. The price is usually already in there.",
    clep: [M, "Operational aspects: strategic planning"], read: PM(8, "Strategic Analysis"),
    works: "partner-or-not buy-rival represent-me exit-offer ~patent-troll winner:19 !visitor" });

  add("who-it-is-for", { name: "Whose company is it?", by: "ceo",
    idea: "Those who run a company hold it in trust for others, and have to be able to show that they thought about them.",
    hint: "Who's affected, who's owed what, and could you defend how it was decided as well as what was decided?",
    example: "The trustees of a school were offered a fortune for the playing field. Sell, said the bank balance. I asked whose field it was. Not the trustees': they were looking after it. So they wrote down who'd be affected and what each was owed, got a second valuation, and sent the one who was a cousin of the buyer out of the room. In the end they said no. They might have said yes. What kept them out of court wasn't the answer. It was that anybody could see how they'd come to it.",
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
