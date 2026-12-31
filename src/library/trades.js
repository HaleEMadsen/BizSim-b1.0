// What everybody here does for a living, in their own words: how their days go, what's on the
// desk this month, what the job has taught them, and what gets in its way. One entry for each job title.
//
// `desk` lines may use the month's real figures. x is made in src/knowhow.js: x.c is what the
// ledger's facts() gives, x.now this month, x.s what the boards show, x.name("Controller") who
// has that job, x.big the largest customers, x.due those who renew within three months, x.idle
// one that has stopped using what it pays for, x.mine this salesperson's own, x.over the account
// that went furthest over budget last quarter, x.beat this person's own corner of a shared job.
// A line that returns nothing isn't said. Nothing here may give away which company it really was,
// or look ahead, or bring news: that's for the ledger and the library's stories.
{
  // What we sell. The same in every game, so it can't be a clue to the history.
  globalThis.WARES = {
    what: "Our software keeps an office's work in one place: its customer records, its documents and its messages, with reports on top. It runs on the web, so there's nothing to install.",
    who: "Companies buy it for their staff. Clinics, credit unions, freight firms, hotels, law offices, schools. Mostly mid-sized, with no big IT department.",
    how: "They pay by the seat, by the month or the year, for as long as they stay. That's a subscription, so keeping a customer matters as much as winning one.",
  };

  // Where people who share a title divide the work between them, in the order of their desks.
  globalThis.BEATS = {
    Accountant: ["what we owe: suppliers' bills, expense claims and the bank reconciliation", "revenue and what we own: contracts, deferred revenue, equipment and depreciation"],
    Developer: ["customer records", "documents and file handling", "messages and notifications", "reports and search", "sign-in, permissions and security fixes", "the billing code and the links to other companies' software"],
    "Account Executive": ["a third of the accounts, the larger ones among them", "a third of the accounts", "a third of the accounts"],
    "Sales Development Representative": ["people who've asked us for something: a demo, a price, a brochure", "cold calls and emails to companies that have never heard of us"],
    "Support Representative": ["sign-in, accounts and invoices", "how-do-I questions, and new customers finding their feet", "faults, which I have to reproduce before Engineering will look at them"],
  };

  globalThis.TRADES = {
    "Chief Executive Officer": {
      days: "I decide where the money and the people go, I hire the four who run the departments, and I answer to the board for all of it. The rest of my day is hearing things too late and pretending I hadn't.",
      desk: [
        (x) => `The quarter. We took ${x.$(x.c.rev)} last time, against ${x.$(x.c.lastRev)} the one before, and the board will ask what's behind it.`,
        (x) => (x.c.burn ? `Cash. We hold ${x.$(x.c.cash)} and use about ${x.$(x.c.burn)} a month, so every new hire is a bet with a date on it.` : `What to do with the money we make. We hold ${x.$(x.c.cash)}, and everybody in the building has a plan for it.`),
        (x) => `Whether ${x.c.heads} people are pointed the same way. Ask four departments what matters most and count the answers.`,
      ],
      knows: [
        "Strategy is mostly saying no. If a plan doesn't tell you what we'll stop doing, it's a wish list.",
        "Look at opportunity cost. The question is never whether a thing's worth doing, it's what the same people would have done instead.",
        "Bad news travels up slowly and gets better-looking at every floor. That's why I ask people two levels down.",
        "Decide the reversible things fast and the irreversible ones slowly. Most people do it the other way round.",
      ],
      snag: "Everybody who comes in here wants something, so nobody tells me anything straight.",
    },
    Receptionist: {
      days: "Front door, switchboard, post, visitors' badges and the meeting-room diary. I see everyone who comes in and who they came to see.",
      desk: [
        () => "Sorting out the conference room. Two meetings booked for the same hour, and both say theirs is the important one.",
        () => "The visitors' book. Everybody signs in, including the ones who say they're only here for a minute, because in a fire that's the list we count from.",
        (x) => `Calls. A good few are customers who want support, so I put them through to ${x.name("Customer Success Lead")}'s team before they've told me the whole story.`,
      ],
      knows: [
        "Take the name, the number and what it's about, and read the number back. Half of all lost messages are one wrong digit.",
        "When someone rings asking who runs payroll or for a boss's mobile, I don't say. That's how fraudsters start. It's called social engineering.",
        "Suppliers who turn up without an appointment want to see somebody who can sign. I give them a leaflet and the general email address.",
        "If you want to know how a visit went, watch them on the way out and not on the way in.",
      ],
      snag: "People don't tell me who's coming, and then the visitor and I look at each other.",
    },

    "Chief Financial Officer": {
      days: "The books, the budget, the bank and the board's figures. I say what we can afford, and I'm the one who's blamed when we couldn't.",
      desk: [
        (x) => `The quarter's results. ${x.$(x.c.rev)} of revenue against a budget of ${x.$(x.c.budget)}, and a net result of ${x.$(x.c.net)}.`,
        (x) => (x.c.burn ? `The cash forecast. ${x.$(x.c.cash)} in the bank and about ${x.$(x.c.burn)} a month going out. That's our runway: roughly ${x.c.runway} months.` : `The cash forecast. ${x.$(x.c.cash)} in the bank, and operations bring in more than they use, which I enjoy quietly.`),
        (x) => x.over && `${x.over.account}. It went ${x.usd(x.over.over)} over budget last quarter, and I'd like to hear why from somebody other than the ledger.`,
        (x) => (x.c.debt > 0 ? `The debt. We owe ${x.$(x.c.debt)}, and I know the date by heart.` : null),
      ],
      knows: [
        "Profit is an opinion and cash is a fact. A company can show a profit and still miss payroll, if its customers pay slowly.",
        "Gross margin first. It's what's left of each dollar after serving the customer, and it's what pays for everything else.",
        "A budget isn't a prediction. It's an agreement about what we'd do if the prediction were right. The useful part is the variance.",
        "Customers who pay a year ahead lend us money for nothing. It sits in the books as deferred revenue, because we still owe them the work.",
      ],
      snag: "Sales gives terms to close a deal, and I find out when the money doesn't come.",
    },
    Controller: {
      days: "I run Accounting: the month-end close, the financial statements, the controls and the auditors. If a number leaves the building, it went past me.",
      desk: [
        (x) => (x.c.place === 1 ? "Closing the quarter. Accruals first, then the reconciliations, then the arguments." : "The month-end close. We aim for five working days. We manage seven, and eight if the expense claims are late."),
        (x) => `Late payers. Customers owe us ${x.$(x.now.receivables)} in all, and I've a list of the old ones by age.`,
        (x) => x.over && `Finding out why ${x.over.account.toLowerCase().replace("crm", "CRM")} ran ${x.usd(x.over.over)} over last quarter. The note in the ledger isn't an explanation.`,
      ],
      knows: [
        "Nobody here both approves a payment and makes it. That's segregation of duties. It isn't distrust, it's so that a thief needs a friend.",
        "We book revenue as we earn it and not when the cash lands. A customer who pays $12,000 for the year is $1,000 a month to us, and the rest is a liability until then.",
        "An accrual is a cost we've had and not been billed for. Leave them out and this month looks lovely and next month looks like a burglary.",
        "Look at receivables by age, not in total. Past ninety days you're not collecting a debt, you're negotiating one.",
      ],
      snag: "Contracts with side promises in an email. If I don't see it, I've booked it wrong.",
    },
    Accountant: {
      days: "I keep the ledger straight. My half is {beat}.",
      desk: [
        (x) => (x.k ? `The deferred revenue schedule. Customers have paid us ${x.$(x.now.deferred)} for months we haven't delivered yet, and each contract has to come across a month at a time.` : `The payables run. We owe suppliers ${x.$(x.now.payables)}, and I pay on the day it's due, not the day it arrives.`),
        (x) => (x.k ? "The fixed asset register. There are laptops on it that nobody's seen since they were bought." : "Expense claims. A receipt that says 'sundries' isn't a receipt, it's a cry for help."),
        (x) => (x.k ? "Matching signed contracts to what we've been billing. Now and then somebody's been getting ten seats free." : "The bank reconciliation. What the bank says against what we say, line by line, until they agree."),
      ],
      knows: [
        "Reconcile first, explain second. If two records of the same thing disagree, one is wrong, and it's better to know which before you have a theory.",
        "Every entry has two sides, a debit and a credit. If you can't say where the other side goes, you haven't understood what happened.",
        "Depreciation spreads a cost over the years you use the thing. The cash went on day one. That's why profit and the bank balance never match.",
        "Whether you book a cost to the right account matters more than people think. Get it wrong and somebody's budget looks awful for no reason.",
      ],
      snag: "Everyone sends their invoices on the last day, as if the month end were a surprise.",
    },
    "Billing & Payroll Specialist": {
      days: "I send customers their invoices and I pay everybody here. Payroll runs twice a month, on the 15th and the last working day, and the cut-off for changes is three days before.",
      desk: [
        (x) => `Invoices. About ${Math.round(x.c.customers).toLocaleString("en-US")} customers, most on automatic payment and the rest needing a purchase order number that they didn't give us.`,
        (x) => `Payroll for ${x.c.heads}. New starters, leavers, commissions, and whoever's moved house and told nobody.`,
        () => "Failed card payments. Cards expire, so I write to people before we switch anything off. Most of them never noticed.",
      ],
      knows: [
        "What a person costs isn't their salary. Add payroll taxes, health cover and the rest, and it's a fifth to a third more.",
        "If an email asks me to change somebody's bank details, I ring them on the number we already have. It's the oldest payroll fraud there is, and it nearly always looks like it's from the boss.",
        "A lot of customers we lose never decided to leave. Their card expired. It's called involuntary churn, and a polite reminder gets most of them back.",
        "An invoice with the wrong name or no PO number doesn't get paid late. It doesn't get paid at all until you ask.",
      ],
      snag: "Sales changes a price and tells the customer, and I hear about it when the customer rings me.",
    },
    "Financial Planning Analyst": {
      days: "I build the budget and the forecast, and each month I explain where we didn't land on them. People call it FP&A.",
      desk: [
        (x) => `Budget against actual. Last quarter we budgeted ${x.$(x.c.budget)} of revenue and took ${x.$(x.c.rev)}.`,
        (x) => x.over && `The variance report. ${x.over.account} is top of it, ${x.usd(x.over.over)} over.`,
        (x) => `The headcount forecast. People are most of what we spend, so if I've got ${x.c.heads} right, I've got nearly everything right.`,
      ],
      knows: [
        "Split a variance into price and volume. Did we sell fewer, or sell cheaper? Same shortfall, and two entirely different problems.",
        "Forecast from drivers and not from last year plus ten percent: customers, times price, less churn. Then when it's wrong you can see which part was wrong.",
        "Always run three cases, and write down what would have to be true for each. Nobody argues with the middle one, which is why it's the least useful.",
        "Fixed costs don't care how many customers we have, and variable ones do. Past the break-even point that's lovely. Below it, it's what kills you.",
      ],
      snag: "Every department sends me a forecast with a cushion in it, and swears that it hasn't.",
    },
    "Corporate Development Lead": {
      days: "Buying companies, partnerships, and now and then somebody who'd like to buy us. Mostly I say no, politely, after a lot of reading.",
      desk: [
        () => "The target list. Small firms with something we'd otherwise build. Most drop off once you ask to see their customer list.",
        (x) => `Keeping our own numbers ready. We run at about ${x.$(x.c.arr)} a year of recurring revenue, and that's the first thing any partner asks.`,
        () => "A partner agreement. The price took a week. Who owns the customer has taken five.",
      ],
      knows: [
        "Most acquisitions disappoint, and it's nearly always the integration and not the price. Ask who'll run it on the first Monday.",
        "Due diligence is looking for what they forgot to mention: contracts that end if the owner changes, one customer who's half the revenue, code that somebody's cousin owns.",
        "Software companies get priced on a multiple of recurring revenue. How fast it grows and how much of it stays decide the multiple.",
        "Synergy is a word for savings nobody has a name for yet. I want the name, the figure and the month.",
      ],
      snag: "Everybody loves a deal until it's their team that has to absorb it.",
    },
    "Corporate Development Analyst": {
      days: "I build the models behind the deals: what a company's worth, what we'd get for it, and how wrong we could be.",
      desk: [
        () => "A valuation model for a small firm. It's worth three different amounts depending on one cell, and I've told them which cell.",
        () => "Going through a target's contracts, one at a time, and noting which of them end if the firm is sold.",
        (x) => `Comparing us with other firms. Growth, margin, retention. Ours was ${x.pct(x.c.margin)} gross margin last quarter.`,
      ],
      knows: [
        "Money later is worth less than money now, so you discount it. Raise the discount rate a couple of points and watch a brilliant deal become a bad one.",
        "Never trust one valuation. I do what similar firms sold for, and then the cash flows, and if they're miles apart I've misunderstood something.",
        "Show the sensitivity. If the answer flips when growth is three points lower, that's the finding, and not the number in bold.",
        "Take out the one-offs before you compare firms. Everyone's bad year is full of one-offs. Funny, that.",
      ],
      snag: "They want the answer first and the model to match.",
    },

    "Chief Operating Officer": {
      days: "Engineering, Product and Customer Success are mine. I see that what we sold gets built, stays up and gets answered when it doesn't.",
      desk: [
        (x) => `Uptime. We were at ${x.now.uptime}% this month. That sounds perfect until you work out the minutes.`,
        (x) => `Support load. About ${x.now.tickets} tickets this month, for ${x.c.customers.toLocaleString("en-US")} customers.`,
        (x) => `Deciding what we stop. ${x.name("Product Manager")} has a list, and everybody agrees with it apart from their own line.`,
      ],
      knows: [
        "Find the bottleneck and fix that. Speed up anything else and you've only made a longer queue in front of it.",
        "Work in progress is the enemy. Ten things half done are worth nothing to a customer. Three finished ones are.",
        "When something breaks, ask what let it happen and not who did it. People hide mistakes from a boss who wants a name.",
        "Every handover between teams drops something. If a process has nine steps and five owners, that's your problem right there.",
      ],
      snag: "Sales promises dates. I've asked them to promise features instead. At least we could argue about those.",
    },
    "Engineering Lead": {
      days: "I run the developers and the systems: what gets built, in what order, and whether it's fit to ship. I still read code. I'm not allowed to write much.",
      desk: [
        (x) => `Sprint ${x.s.boards.sprint.round}. ${x.s.boards.sprint.todo} cards to do and ${x.s.boards.sprint.doing} in progress. A sprint is two weeks, and we demo at the end.`,
        () => "Technical debt. I'm trying to keep a fifth of our time for cleaning up, and every quarter somebody wants that fifth.",
        (x) => `Reviewing what went wrong at the last outage with ${x.name("DevOps Engineer")}. We write it down without names, so that people tell us the truth.`,
      ],
      knows: [
        "An estimate isn't a promise. Ask for a range, and ask what would make it the long one. That second answer is the useful part.",
        "Technical debt is a loan. A shortcut gets you there today and you pay interest on every change after that. Sometimes it's worth it. Know that you've borrowed.",
        "Adding people to a late project makes it later. The ones who know it have to stop and teach the ones who don't.",
        "Small releases, often. If something breaks you know which change did it, and you can take that one back.",
      ],
      snag: "Being asked how long something will take before anyone's said what it is.",
    },
    Developer: {
      days: "I write and look after the code. My corner is {beat}. We work in two-week sprints, and nothing goes out until somebody else has read it.",
      desk: [
        (x) => ({ 0: "Making a customer's list open faster. It's fine with a hundred records and dreadful with a hundred thousand.", 1: "Large uploads. They fail at ninety percent, which is worse than failing at once.", 2: "Notifications. People get four for the same thing. I've got it down to two.", 3: "A report that adds up differently from the page it came from. Both are right. They round at different points.", 4: "Two-step sign-in. It's not hard to build. It's hard to build so that people don't switch it off.", 5: "Proration: what somebody pays when they add three seats halfway through the month. It's more code than you'd think." })[x.k],
        (x) => ({ 0: "Moving a customer's old records in. Their dates are in three formats, one of which is 'spring'.", 1: "Version history on documents, so that people can undo each other.", 2: "Search in old messages. It finds everything, which isn't the same as finding it.", 3: "An export button. Customers trust us more when they know that they could leave.", 4: "Who can see what. One wrong line there and a customer reads another customer's mail, so it's tested to death.", 5: "A connection to another firm's software. They changed theirs and didn't tell anyone." })[x.k],
        (x) => `Code review for the others. ${x.s.boards.sprint.doing} things are in progress this sprint, and each needs a second pair of eyes.`,
      ],
      knows: [
        "Tell me the problem and not the solution. 'They can't find last month's invoice' I can fix in an hour. 'Build a dashboard' is a month.",
        "Fixing a bug takes ten minutes. Finding it takes the day. If you can tell me exactly what they clicked, you've done half my work.",
        "Automated tests are slow to write and they pay for themselves the first time somebody else touches your code.",
        "An API is just an agreed way for two programs to ask each other for things. Change it without warning and you break people you've never met.",
      ],
      snag: "Interruptions. It takes me twenty minutes to get back to where I was. I'm not being rude. All right, a bit.",
    },
    "DevOps Engineer": {
      days: "I keep it all running: the servers, the releases, the backups and the alarms. If nobody's heard of me, it's going well.",
      desk: [
        (x) => `This month's uptime. ${x.now.uptime}%, so about ${x.down} minutes down.`,
        (x) => (x.over?.account === "Cloud hosting" ? `The cloud bill. It went ${x.usd(x.over.over)} over last quarter, and Finance has found my extension number.` : "The cloud bill. I go round switching off test machines that people have left on."),
        () => "A restore test. Anybody can make a backup. I like to know that it comes back.",
      ],
      knows: [
        "Each extra nine of uptime costs about ten times the last one. 99.9% is three quarters of an hour a month. Ask what the customer needs before you buy another.",
        "A backup you've never restored is a rumour.",
        "Find your single point of failure, the one thing that takes the rest down with it. It's often a person. For a while here it was me.",
        "Most outages come straight after somebody changed something. So the first question is always what changed, and the first fix is to put it back.",
      ],
      snag: "Releases on a Friday afternoon. I've put up a sign.",
    },
    "Product Manager": {
      days: "I decide what we build next and, more to the point, what we don't. I talk to customers, I write down the problem, and Engineering tells me what it'll cost.",
      desk: [
        () => "The roadmap. Everybody reads it as a list of promises. It's a list of guesses, in order.",
        () => "Customer interviews. Five this month. I ask what they did last time and not what they'd like, because people are hopeless at the second.",
        (x) => x.idle && `Why ${x.idle.name} has ${x.idle.seats} seats and only ${x.idle.used} people using them. They bought a thing they don't need, or can't find the thing they do.`,
      ],
      knows: [
        "Customers are right about their problem and usually wrong about the solution. Write down the first and thank them for the second.",
        "Rank things by how many people it helps, how much, how sure we are, and what it costs. The sums are rough. It's the arguing over them that helps.",
        "Ship the smallest version that would teach us something. That's what a minimum viable product is. It isn't a bad version of the big one.",
        "Usage beats opinion. If they say they love it and don't open it, they don't love it.",
      ],
      snag: "One loud customer. Sales thinks they're the market. They're one customer, with a telephone.",
    },
    "Associate Product Manager": {
      days: "I do the legwork for Product: reading support tickets, writing up what a feature has to do, and checking that what we built is what we meant.",
      desk: [
        (x) => `Sorting this month's tickets by cause. About ${x.now.tickets}, and a handful of causes are most of it.`,
        () => "Acceptance criteria for the next feature. That's the list of what has to be true before we call it done.",
        () => "Watching five people use a new screen, without helping. It's agony.",
      ],
      knows: [
        "It's usually about eighty-twenty. A few causes make most of the complaints, so count before you fix anything.",
        "Write down what 'done' means before anyone starts. Otherwise you find out at the end that there were three versions of it.",
        "Try it on half the users and compare the two halves. That's an A/B test. If you change it for everybody you'll never know whether it was you or the weather.",
        "Ask why a few times running. The first answer's the symptom. The one that makes somebody uncomfortable is the cause.",
      ],
      snag: "I'm responsible for things that nobody has to do because I said so.",
    },
    "Product Designer": {
      days: "I design the screens: what's on them, in what order, and what happens when somebody presses the wrong thing.",
      desk: [
        () => "The first ten minutes. What a new customer sees before they've put anything in. At the moment it's an empty page and a cheerful message.",
        () => "Error messages. 'Something went wrong' isn't information. I'm rewriting them to say what to do next.",
        (x) => `A sketch to try with customers before ${x.name("Engineering Lead")}'s people build it. Paper's cheap and code isn't.`,
      ],
      knows: [
        "If people keep making the same mistake, it's the screen's mistake. Move the button before you write the manual.",
        "Five people trying it will find most of what's wrong. You don't need five hundred, you need to shut up and watch.",
        "Every option you add makes the other options harder to find. The best thing I did last year was take something away.",
        "Design for the person who can't see well, or can't use a mouse. It's the law in places, and it's better for everyone else too.",
      ],
      snag: "Being brought in at the end to 'make it nice'.",
    },
    "Customer Success Lead": {
      days: "My team answers customers and keeps them. I look after the ones who might leave, ideally before they know it themselves.",
      desk: [
        (x) => x.due.length && `Renewals. ${x.due.slice(0, 2).map((c) => `${c.name} is up in ${c.renewsIn}`).join(", and ")}. I ring three months ahead, not three weeks.`,
        (x) => x.idle && `${x.idle.name}. They pay for ${x.idle.seats} seats and ${x.idle.used} people sign in. That's what leaving looks like, about six months early.`,
        (x) => `The queue. About ${x.now.tickets} tickets this month, and we get back to people in ${x.s.service.reply} hours on average.`,
      ],
      knows: [
        "Watch what they use and not what they say. People stop using a thing months before they stop paying for it.",
        "Churn is the share of customers, or money, you lose in a month. It sounds small. Two percent a month is over a fifth of them gone in a year.",
        "Customers mostly leave because they never got going in the first place. So the first month, the onboarding, is worth more than any discount later.",
        "A complaint is somebody who still thinks we might fix it. It's the silent ones I lie awake over.",
      ],
      snag: "Sales signs them and moves on. We get a name, a start date and a promise nobody wrote down.",
    },
    "Support Representative": {
      days: "I answer customers. Mine are mainly {beat}. Someone else picks up when I'm full, and faults go on to Engineering once I can make them happen twice.",
      desk: [
        (x) => `The queue. The four of us share about ${x.now.tickets} tickets a month, and we try to answer within ${x.s.service.reply} hours.`,
        (x) => ["A customer locked out of their account who also can't get into the email we'd send the reset to.", "A new customer who imported their whole address list twice.", "A fault that only happens on Tuesdays. I've been laughed at. It does, though."][x.k],
        () => "Rewriting a help page. If I've typed the same answer five times, it ought to be a page.",
      ],
      knows: [
        "Say what you've understood before you say what you'll do. Half the time they calm down there and then, and the other half you'd got it wrong.",
        "How many people a fault stops matters more than how loudly one of them shouts. We sort by severity. We try to.",
        "Tell them when they'll hear from you, and then write even if there's no news. It's the silence that makes people furious.",
        "Most tickets are the same few questions. Fix the cause of one and it's gone for good. Answer it nicely and it's back tomorrow.",
      ],
      snag: "Finding out from a customer that something's changed.",
    },

    "VP of Sales & Marketing": {
      days: "Everything that brings customers in: Sales, Marketing, the number for the quarter, and the excuses if there are any. I also do the big accounts myself.",
      desk: [
        (x) => `The pipeline. It's ${x.now.pipeline.cover} times what we need. I want three, because two thirds of it will never sign.`,
        (x) => x.big[0] && `${x.big[0].name}. Our biggest, at ${x.usd(x.big[0].fee)} a month, and they renew in ${x.big[0].renewsIn}. I send a card at Christmas. I sign it myself.`,
        (x) => `New business. ${x.now.customers.won} signed this month and ${x.now.customers.lost} left, and I'm only ever asked about the second.`,
      ],
      knows: [
        "Pipeline coverage is how much you're chasing against how much you need. Below three times, you're not forecasting, you're hoping.",
        "What you pay people for is what you get. Pay on signatures and you'll have signatures, including some you'll wish you hadn't.",
        "Know what a customer costs to win and how long they take to pay it back. Past about eighteen months, you're lending them the money.",
        "Never discount without getting something for it: two years, cash up front, their name on the website. A discount for nothing only teaches them to ask.",
      ],
      snag: "Finance thinks that customers appear by themselves, and that lunch is a luxury.",
    },
    "Sales Manager": {
      days: "I run the salespeople: who has which account, what's really going to close, and coaching them through the ones that won't.",
      desk: [
        (x) => `The forecast. ${x.now.pipeline.proposals} proposals out this month and ${x.now.pipeline.signed} signed. I go through the open ones by hand on Mondays.`,
        (x) => `Deal reviews with ${x.name("Account Executive")} and the others. I ask who signs, when, and what happens if they do nothing. If nobody knows, it isn't a deal.`,
        () => "Territories. Whoever I ask, the other two have the good accounts.",
      ],
      knows: [
        "Most deals aren't lost to a rival. They're lost to nobody doing anything. Find out what it costs them to stay as they are.",
        "Work the ratios backward. So many calls to a meeting, so many meetings to a proposal, so many proposals to a signature. Then you know which bit's broken.",
        "Talk to whoever holds the budget. The person who loves us in the demo often can't sign for a stapler.",
        "If a deal keeps slipping by a month, it's dead, and nobody's told the salesperson.",
      ],
      snag: "The last week of the quarter. Everything I've asked for since January arrives in four days.",
    },
    "Account Executive": {
      days: "I take people from interested to signed, and then I look after them. I have {beat}. Demos, proposals, haggling, paperwork.",
      desk: [
        (x) => x.mine[0] && `${x.mine[0].name}. They're my biggest: ${x.mine[0].seats} seats, ${x.usd(x.mine[0].fee)} a month. They're in ${x.mine[0].industry.toLowerCase()}, so they buy slowly and ask about everything.`,
        (x) => { const c = x.mine.find((y) => x.due.includes(y)); return c && `${c.name} renews in ${c.renewsIn}. ${c.used / c.seats < 0.6 ? `Only ${c.used} of their ${c.seats} seats get used, so that'll be a conversation.` : `${c.used} of their ${c.seats} seats are in use, so I'll be asking them for more.`}`; },
        (x) => `Proposals. ${x.now.pipeline.proposals} are out across the team this month. A proposal's what you send once they've agreed. Send it earlier and it's a brochure.`,
      ],
      knows: [
        "Shut up and ask. If I'm talking more than half the time in a first meeting, I'm losing it.",
        "Don't defend the price. Ask what the problem costs them now. If it's ten thousand a month, then we're cheap.",
        "End every call with a next step in both diaries. 'We'll be in touch' means goodbye.",
        "It's easier to sell more to a customer we have than to win a new one. That's expansion, and it costs a lunch.",
      ],
      snag: "Legal. I get a yes on Tuesday and a contract a fortnight later.",
    },
    "Sales Development Representative": {
      days: "I find people who might buy and get them to a first meeting. After that it goes to an account executive. Mine are {beat}.",
      desk: [
        (x) => `Leads. ${x.now.pipeline.leads} came in this month, and they made ${x.now.pipeline.meetings} meetings between us.`,
        (x) => (x.k ? "A call list of freight companies. I've learnt more about pallets than I ever wanted to." : "Demo requests. If I ring in the first five minutes they answer. After a day they've forgotten that they asked."),
        () => "Rewriting my first email. It's down to four lines, and the replies went up.",
      ],
      knows: [
        "Qualify before you book. Have they got the problem, the money, and somebody who can say yes? If not, I'm only wasting an account executive.",
        "Most people answer after the fifth or sixth try, and most of us stop at two.",
        "Nobody cares what we do. Open with something about their business, and get the name right.",
        "It's a funnel. A lot go in at the top and a few come out as customers. When it's a bad month, look for the step where they fell out.",
      ],
      snag: "Marketing counts anybody who downloaded a checklist as a lead. Some of them are students.",
    },
    "Marketing Lead": {
      days: "I make sure the right people have heard of us before Sales rings them: campaigns, events, the website, the brand and the budget for all of it.",
      desk: [
        (x) => `Campaigns. Round ${x.s.boards.campaigns.round}: ${x.s.boards.campaigns.todo} to do and ${x.s.boards.campaigns.doing} running.`,
        (x) => `The leads row with Sales. ${x.now.pipeline.leads} this month. I say that they're good and slow to be called. They say the opposite.`,
        () => "Next year's trade fair. Eleven thousand dollars for a carpet and a bowl of mints. I'm trying to work out whether last year's paid.",
      ],
      knows: [
        "Pick who it's for before you pick what to say. That's positioning. If it's for everybody, nobody thinks that it's for them.",
        "Cost per lead is a trap. Cheap leads who never buy are the most expensive thing we do. Count to the signature.",
        "Half the credit goes to whatever they clicked last. They'd heard of us four times before that. Attribution is mostly manners.",
        "Say one thing. A page with five messages has none.",
      ],
      snag: "When sales are down it's the leads, and when they're up it's the salespeople.",
    },
    "Content Writer": {
      days: "I write whatever goes out with our name on it: the website, emails, case studies, the brochure, the odd speech for the boss.",
      desk: [
        (x) => x.big[2] && `A case study on ${x.big[2].name}. They're happy to be in it. Their lawyer's happy to be asked, repeatedly.`,
        () => "The pricing page. Everybody wants a say in forty words.",
        () => "A guide that people find when they search for the problem. They don't know our name. They know what's annoying them.",
      ],
      knows: [
        "Write about what it does for them and not what it has. 'Close the month two days sooner' beats 'advanced reporting' every time.",
        "A customer saying it is worth ten of us saying it. That's all a case study is: a name, a number, and before and after.",
        "If a claim can't be proved, Legal takes it out. 'Used by' with a count is fine. 'The best' is an argument.",
        "One email, one thing to click. Give them three and they'll do none.",
      ],
      snag: "Eleven people edit it and it ends up sounding like all of them.",
    },
    "Growth Specialist": {
      days: "I run the paid advertising and the experiments: what we spend, what comes back, and which version of the page works.",
      desk: [
        (x) => `The leads count: ${x.now.pipeline.leads} this month. I'm tracing which adverts the real buyers came from.`,
        () => "Two versions of the sign-up page, half the visitors each. The ugly one's winning. It always is.",
        (x) => (x.over?.account === "Advertising" ? `The ad budget. We went ${x.usd(x.over.over)} over last quarter, so I'm cutting whatever I can't defend.` : "Moving money out of an advert that gets clicks and into one that gets customers."),
      ],
      knows: [
        "Customer acquisition cost: everything we spend on selling, divided by the customers we win. All of it, salaries too, or you're fooling yourself.",
        "Set that against what a customer's worth over their whole stay. You want about three times. At one time you're buying revenue at cost.",
        "Don't stop a test early because you like the answer. With small numbers, luck looks exactly like skill.",
        "Every channel gets worse as you spend more on it. The first thousand finds the people who were looking anyway.",
      ],
      snag: "Being asked for more leads by Friday. I can get you more. You won't like them.",
    },
    "Marketing Designer": {
      days: "I do how we look: adverts, slides, the website's pictures, the trade-fair stand, and rescuing other people's slides.",
      desk: [
        () => "A sales deck that's come back with eleven fonts in it.",
        () => "Adverts, in nine sizes. The same idea has to work on a bus shelter and on something the size of a stamp.",
        () => "The brand guide. Four pages. If it were forty nobody would open it.",
      ],
      knows: [
        "One idea to a slide. If you've got to say 'I know you can't read this', take it out.",
        "Consistency does the work. People have to see the same thing a lot of times before they know that it's you, and by then we're all sick of it.",
        "Ask for the brief in writing: who's it for, what should they do, when's it due. No brief, no picture.",
        "We need a licence for every photograph. 'I found it online' costs more than buying one.",
      ],
      snag: "'Can you make the logo bigger.' No. Well. Yes, but no.",
    },

    "VP of People & Legal": {
      days: "Hiring, pay, the law, the office and the policies. I'm where it lands when two people can't work together, or when one of them has a lawyer.",
      desk: [
        (x) => `Staffing. ${x.c.heads} people, ${x.s.people.openRoles} open ${x.s.people.openRoles === 1 ? "role" : "roles"}, and about ${x.c.turnover}% leave in a year.`,
        (x) => `The audit. ${x.s.compliance.audit}. ${x.s.compliance.training}% of people have done their security training, and I know who hasn't.`,
        () => "The pay bands. If two people do the same job, I want to be able to say why one's paid more, out loud, to the other.",
      ],
      knows: [
        "Write it down on the day. A dated note beats a good memory, in front of a judge and in front of a manager.",
        "People join a company and leave a boss. When one team keeps losing people I don't look at the pay first.",
        "Treat like cases alike. It isn't the harsh decision that gets you sued, it's the one you didn't make for the last person.",
        "Replacing somebody costs half a year's pay or more, once you count the search and the months of learning. A raise is often the cheap option.",
      ],
      snag: "I'm told about things when they've already been said, usually by email.",
    },
    "Legal Counsel": {
      days: "Contracts, mostly. What we promise, what happens if we don't, and who pays. Also privacy, disputes, and stopping people from putting things in writing.",
      desk: [
        (x) => `Contract review. ${x.s.legal.reviewing} on my desk, and ${x.s.legal.disputes ? "one dispute" : "no disputes, touch wood"}.`,
        (x) => `A renewal to watch: ${x.s.legal.renewals}. They renew by themselves unless we say no in time.`,
        () => "Our standard terms. Every time Sales changes them for one customer, I've another contract to remember.",
      ],
      knows: [
        "Read the limitation of liability first. It caps what we'd owe if it all goes wrong. The price is what you win, that clause is what you can lose.",
        "An offer, an acceptance and something given on each side: that's a contract. It needn't be on paper. An email saying 'agreed' has cost people a great deal.",
        "Watch for automatic renewal and the notice period. Most bad contracts aren't bad, they're just still going.",
        "If there may be a dispute, don't delete anything. Destroying it looks worse than whatever it said.",
      ],
      snag: "Being sent it at five to be signed by six.",
    },
    Paralegal: {
      days: "I keep the contracts: the drafts, the signatures, the filing, and every date that matters. Counsel does the arguing.",
      desk: [
        (x) => `Tracking what's out for signature. ${x.s.legal.reviewing} contracts are being reviewed.`,
        () => "The calendar of notice dates. If we miss one, we've bought another year of something.",
        () => "Hunting for a signed copy. We've got four drafts and a photograph of page three.",
      ],
      knows: [
        "Check that it's the last version, that both sides have signed, and that whoever signed was allowed to. You'd be amazed.",
        "An NDA only covers what it says is confidential. Sign it before the meeting. Afterwards it's a souvenir.",
        "File it the day it's signed, under the name that people will look for. Nobody looks under 'Agreement final FINAL'.",
        "Dates in a contract count from the day it takes effect, and that isn't always the day it's signed.",
      ],
      snag: "People sign things themselves and tell us about it afterwards, if we're lucky.",
    },
    "Compliance Analyst": {
      days: "I check that we do what we say we do: the security audit, privacy requests, training, the policies. I collect evidence for a living.",
      desk: [
        (x) => `The audit. ${x.s.compliance.audit}. An outsider checks our security controls, and big customers won't buy without it.`,
        (x) => `Security training. ${x.s.compliance.training}% done. The rest get another email from me, and then their boss does.`,
        (x) => (x.s.compliance.findings ? `Closing ${x.s.compliance.findings} ${x.s.compliance.findings === 1 ? "finding" : "findings"} from the last review. A finding's just a gap with a deadline.` : "Nothing open from the last review, for once. I keep checking."),
      ],
      knows: [
        "If it isn't written down, it didn't happen. An auditor wants the record and not your word for it.",
        "Give people the least access that lets them do the job, and take it away the day they leave. Old accounts are how you get burgled.",
        "Don't keep personal data you don't need. You can't lose what you haven't got.",
        "A policy nobody follows is worse than none, because now we've proved that we knew.",
      ],
      snag: "Everybody thinks I'm here to stop things. I'm here so that we can say yes and prove it.",
    },
    "HR Lead": {
      days: "People's working lives: reviews, pay rounds, benefits, complaints, and helping managers say things they'd rather not.",
      desk: [
        (x) => `Turnover. About ${x.c.turnover}% a year. I do the exit interviews, and I look for the same boss coming up twice.`,
        () => "Review season. Half the managers write 'great year!' and then want to know why they can't let the person go.",
        () => "A complaint I can't tell you about. There's nearly always one.",
      ],
      knows: [
        "Praise in public, correct in private, and do either within the week. Nothing in a yearly review should be news to them.",
        "Say what they did, what it caused and what you want instead. 'Your attitude' isn't something a person can fix by Monday.",
        "I can't promise to keep a complaint secret. If I know about harassment I have to act on it. I say so before they start.",
        "Interview everybody with the same questions. Otherwise you're hiring whoever's most like you, and calling it a good fit.",
      ],
      snag: "Managers who come to me after a year with no notes and want it over by Friday.",
    },
    Recruiter: {
      days: "I fill the jobs: writing the advert, finding people, the first call, the interviews, the offer, and talking them out of the other offer.",
      desk: [
        (x) => (x.s.people.openRoles ? `${x.s.people.openRoles} open ${x.s.people.openRoles === 1 ? "role" : "roles"}. It takes us about two months to fill one.` : "No open roles just now, so I'm keeping up with the good ones we couldn't take last time."),
        () => "An engineer with two other offers. We're not the highest. We might be the quickest.",
        () => "A job advert with nineteen 'essential' requirements. I've got the manager down to five.",
      ],
      knows: [
        "Referrals are the best source. They're cheaper, they start sooner and they stay longer. An agency takes about a fifth of the first year's salary.",
        "Give them a small piece of the real work. It tells you more than an hour of asking about their weaknesses.",
        "Good people are gone in ten days. If your process takes six weeks, you're choosing from whoever's left.",
        "Write what the person will have done by the end of a year. It's easier to hire for that than for ten adjectives.",
      ],
      snag: "Managers who can't find an hour to interview, for the job they said was urgent.",
    },
    "Office Manager": {
      days: "The building, the suppliers, the furniture, the cleaning, the budget for all that, and Reception. If it has a socket or a lease, it's mine.",
      desk: [
        () => "Three quotes for the cleaning contract. The cheapest has left out the kitchen.",
        (x) => `Desks. ${x.c.heads} people on the books, and it's never the number of chairs I was told.`,
        () => "The fire drill. The last one took nine minutes, because somebody went back for a sandwich.",
      ],
      knows: [
        "Always get three quotes, and make them quote for the same list. Otherwise you're comparing an apple with a van.",
        "Look at the total cost of ownership. A cheap printer is a subscription to toner.",
        "A lease is the longest promise a company makes. We'd be paying for these floors whether or not there was anyone standing on them.",
        "Mend small things the same day. People will put up with a lot, but not with a broken chair and nobody asking.",
      ],
      snag: "Being invisible until the heating stops.",
    },
    "IT Support": {
      days: "Laptops, passwords, the network, the software licences and the printers. New starters get set up on day one, and leavers get switched off on the last.",
      desk: [
        () => "The printer. It isn't broken. It's sulking.",
        () => "Software licences. We pay for people who left. I go through the list every quarter and it pays for my coffee several times over.",
        () => "Setting up laptops: encrypted, updated, and with a sensible password on them before anybody can object.",
      ],
      knows: [
        "Turn it off and on again. It clears whatever state it had got itself into. It's embarrassing how often that's all of it.",
        "Use a different password everywhere, and a password manager to remember them. One leaky shop shouldn't open your work account.",
        "If an email's urgent, secret and wants money or a password, it's phishing. Ring the person. Forward it to me. I won't laugh.",
        "Tell me what you saw, word for word, and what you did just before. 'It doesn't work' is where I start crying.",
      ],
      snag: "People who report it three weeks later, when it's an emergency.",
    },
    "Office Coordinator": {
      days: "Orders, travel, catering, parcels, birthdays, and setting up whatever meeting somebody forgot to mention.",
      desk: [
        () => "Travel bookings. The same flight costs twice as much in the last week, and we always book in the last week.",
        () => "The supply order. Somebody's taking the good pens. I've a theory.",
        () => "Lunch for the quarterly meeting. Two vegetarians, one nut allergy, and one who says that he's 'flexible' and isn't.",
      ],
      knows: [
        "Send the agenda with the invitation. If you can't write one, you don't need the meeting.",
        "Set a reorder point. When we're down to two boxes I order, because it takes a week to come. Then we never run out and never have a cupboard full.",
        "Keep the receipt and write on it what it was for, the same day. Finance can smell a guess.",
        "If you want something done here, ask who has the key, not who's in charge.",
      ],
      snag: "'It's only a small meeting.' It's fourteen people and they want soup.",
    },
  };
}
