// A short primer on the subject of a piece of work: what it is, why it matters to somebody who
// runs a business, who does it for a living, and where people learn it. It's in nobody's voice,
// and it may explain a subject but never answer an assignment. The keys are ids: a finance job
// has a primer of its own, and everything else goes by the idea underneath it (concepts.js).
{
  const PRIMERS = {};
  const add = (id, title, what, why, who, learn) => (PRIMERS[id] = { id, title, what, why, who, learn });

  // ---- by idea: money

  add("cash-is-not-profit", "Profit against cash",
    "Profit is worked out by accrual accounting: income counts when it's earned and costs count when they're used up. Cash simply counts money moving. The cash flow statement is the bridge between the two.",
    "An owner who watches only profit can go broke while making one, and an owner who watches only the bank can mistake customers' prepayments for success. Lenders and buyers always read both.",
    "Controllers and accountants prepare the statements. CFOs explain the gap to boards, and credit analysts at banks and stock analysts make a living from reading it.",
    "The first course in financial accounting, in college or in the first term of an MBA. It's also tested in the financial accounting section of the CPA exam (FAR).");
  add("cash-runs-out", "Liquidity and runway",
    "Liquidity is the ability to pay what's due when it's due. Runway is how long the cash lasts at the present rate of loss. Neither says anything about whether the business is a good one.",
    "Most decisions can be mended later, but missing payroll can't. Knowing your runway tells you when you must raise money, cut costs or ring the bank, while you still have a choice.",
    "Treasurers and CFOs in larger firms, and the founder in a small one. Venture investors ask about it at nearly every board meeting.",
    "Corporate finance courses cover it as working capital and liquidity. Entrepreneurship courses teach it as runway, and small business owners learn it the hard way.");
  add("a-sale-is-not-cash", "Receivables and collections",
    "When a customer is billed and pays later, the amount owed is called accounts receivable. Managing it means deciding who gets credit, on what terms, and what happens when a bill is late.",
    "Money that customers owe you is money you can't spend. A growing company can be starved by its own unpaid bills, so buyers and lenders look hard at how old those bills are.",
    "Accounts receivable clerks and credit managers day by day, the controller above them, and often the salesperson who knows the customer.",
    "Introductory accounting covers how it's recorded. Working capital management, in a corporate finance course, covers how it's run.");
  add("two-pairs-of-hands", "Internal controls",
    "Internal controls are the rules and habits that stop mistakes and theft, or catch them early: approvals, separate duties, limits, and somebody who checks.",
    "Small firms are especially exposed, because one trusted person often does everything. Public companies in the United States must report on their controls by law, and buyers and auditors ask about them everywhere.",
    "Controllers design them, internal auditors test them, and outside auditors from accounting firms rely on them. Fraud examiners are called when they've failed.",
    "Auditing courses, and the auditing section of the CPA exam (AUD). Most managers meet the subject as an expense policy that annoys them.");
  add("why-it-differs", "Variance analysis",
    "Variance analysis compares what was planned with what happened, and splits the difference into causes, such as doing more of something or paying more for each.",
    "A budget is only useful if somebody asks why reality differed. Without the causes, managers get blamed for growth and praised for luck. It's the main tool for running a company through other people.",
    "Financial planning and analysis teams (FP&A) and cost accountants prepare it. Every department head has to explain their own numbers once a month or once a quarter.",
    "Managerial accounting, a core course in most business degrees and MBA programs. It's a large part of the CMA certification as well.");
  add("say-what-you-count", "Defining a metric",
    "A metric is a number with a definition behind it: what goes in, what stays out, and on which date. Reconciling means finding out why two versions of the same number disagree.",
    "Decisions, bonuses and promises to investors all rest on numbers that people assume they share. Settling the definition ends more arguments than any amount of analysis.",
    "Data analysts, revenue operations and finance teams keep the definitions. Whoever speaks to the board or the press needs to know them cold.",
    "Rarely a course of its own. Business analytics and statistics courses touch on it, and most people learn it in their first job from an embarrassing meeting.");
  add("fixed-and-variable", "Fixed and variable costs",
    "Fixed costs stay put when sales change, such as rent. Variable costs follow the work, such as card fees. The mix between them is called cost structure, and it decides how a change in sales reaches profit.",
    "It tells you how risky a business is, how far it can cut, and whether growth will make it richer. It comes up in pricing, budgets, expansion and any plan for a bad year.",
    "FP&A analysts, cost accountants and operations managers. Consultants start here in nearly every cost-cutting project.",
    "Microeconomics and managerial accounting. In an MBA it comes back in operations, strategy and most case interviews.");
  add("price-of-money", "The cost of capital",
    "Companies are funded with debt, which must be repaid with interest, and equity, which gives away part of the ownership. Each has a price, and the price isn't only the interest rate.",
    "How you fund a business decides who gets paid first, who has a vote, and how much a bad year can hurt. Many founders have lost more to poor terms than to competitors.",
    "CFOs and treasurers choose the mix. Commercial bankers, investment bankers and venture investors sit on the other side of the table.",
    "Corporate finance, a core MBA course, under capital structure and the cost of capital. The CFA program goes into it at length.");
  add("once-or-always", "Quality of earnings",
    "Reported figures mix what's lasting with what's seasonal, lucky or one-off. Analysts strip out the second kind to see what the business really does in an ordinary year.",
    "You pay for a business, lend to it or plan for it on the strength of what will continue. A figure that won't repeat can make a poor company look fine, or a fine one look poor.",
    "Stock analysts, credit analysts, and accountants who check companies before a purchase. CFOs do it to their own figures before anybody else does.",
    "Financial statement analysis, usually an elective in a business degree or an MBA. Accounting firms sell it as a service called a quality of earnings report.");
  add("what-a-customer-is-worth", "Unit economics",
    "Unit economics looks at one customer or one sale at a time: what it brings in, what it costs to serve, and what it cost to win. If one works, many can work.",
    "It's the quickest test of whether growth will help a business or sink it. Investors in young companies often ask about it before they ask about profit.",
    "Growth and marketing analysts, FP&A teams, product managers, and venture investors who judge other people's versions of it.",
    "Marketing analytics and entrepreneurship courses. The underlying idea, contribution margin, comes from managerial accounting.");

  // ---- by idea: choosing

  add("leaving-compounds", "Churn and retention",
    "Churn is the share of customers who leave in a period, and retention is the share who stay. Because each month's loss comes off what's left, small differences add up over years.",
    "Any business that sells to the same people again lives on retention: software, gyms, insurance, banks. It has a great deal to do with how much a buyer would pay for the company.",
    "Customer success managers, account managers and marketing analysts. The head of Sales or the COO usually answers for the number.",
    "Marketing courses cover it as customer relationship management. Subscription businesses have built most of the practical knowledge, so much of it is learned on the job.");
  add("sunk", "Sunk costs",
    "A sunk cost has been paid and can't be recovered, whatever you decide next. Economics says to ignore it and compare only what's still to come. People find that remarkably hard.",
    "Projects, products and purchases go on for years because so much has been spent. Whoever can stop one calmly saves the company money that nobody else will notice.",
    "Project managers, product managers and heads of department face it. CFOs and boards are often the ones who have to say it aloud.",
    "The first weeks of microeconomics. Behavioral economics and decision making courses, common in MBA programs, explain why we get it wrong.");
  add("what-you-give-up", "Opportunity cost and priorities",
    "Opportunity cost is the value of the best thing you didn't do. Time, money and people used for one idea can't be used for another, so ranking matters more than approving.",
    "Companies seldom fail for want of good ideas. They fail from doing too many at once. Choosing what not to do is much of what a CEO, or an owner, is for.",
    "Product managers do it with roadmaps, FP&A teams with budgets, and executives with strategy. Investors call it capital allocation.",
    "Microeconomics introduces it in the first chapter. Strategy and corporate finance courses spend the rest of an MBA applying it.");
  add("odds-and-stakes", "Decisions under uncertainty",
    "Expected value weighs each possible result by how likely it is. Risk analysis then asks a second question: what would the worst result do to you?",
    "Nearly every real decision is a bet: a hire, a launch, a lawsuit, an insurance policy. Laying out the odds and the stakes lets people argue about facts and not about nerve.",
    "Risk managers, insurance underwriters, investors and strategy teams. Actuaries turn it into a whole profession.",
    "Statistics and decision analysis, both common in the first year of an MBA. Finance courses use the same tools for investments.");
  add("a-range-not-a-number", "Forecasting and scenarios",
    "A forecast is a statement about what you expect and how sure you are. Scenario planning goes further and describes several futures, with the early signs of each.",
    "Hiring, borrowing and promises to investors all depend on a view of the future. An honest range lets you prepare. A single confident number mostly lets you be wrong.",
    "FP&A teams and sales operations for the numbers, and strategy teams for the scenarios. CEOs and CFOs have to defend them in public.",
    "Statistics and operations courses teach the methods. Strategy courses teach scenarios, a practice made famous by the oil company Shell in the 1970s.");
  add("who-is-not-in-the-figures", "Sampling and bias",
    "A sample stands for a larger group only if it was chosen fairly and is big enough. Bias creeps in through who was asked, who answered, and who had already gone.",
    "Surveys, tests and averages steer real money. A manager needn't do the statistics, but needs to know which question makes a bad number fall apart.",
    "Market researchers, data scientists and user researchers. Product and marketing managers use the results every week.",
    "Introductory statistics, required in nearly every business degree and MBA, and again in marketing research.");
  add("the-slowest-step", "Bottlenecks and process flow",
    "Any piece of work passes through steps, and each step can only handle so much. Process analysis follows the work from start to finish to see where it piles up.",
    "It tells you where money and people will help and where they'll be wasted. It works for factories, hospitals, sales teams and your own week.",
    "Operations managers, industrial engineers and supply chain analysts. Consultants are often hired to do exactly this.",
    "Operations management, a core MBA course. The Goal, a novel about a failing factory by Eliyahu Goldratt, is the best-known introduction.");
  add("one-leg", "Concentration and key-person risk",
    "Concentration means depending heavily on one supplier, one customer or one person. It's often the cheapest arrangement, right up to the day it fails.",
    "Banks and buyers mark a company down for it, and it weakens you in any negotiation. For the owner of a small business, the key person is usually the owner.",
    "Purchasing and supply chain managers look after suppliers, sales leaders look after large customers, and HR and the board look after succession.",
    "Operations and supply chain courses, and risk management. Buyers of companies check it in due diligence.");
  add("mend-the-cause", "Root cause and quality",
    "Root cause analysis keeps asking why until it reaches something that can be changed for good. Quality management applies it to every process, so that problems are prevented and not only repaired.",
    "Repeated mistakes cost far more than they seem to, in rework, refunds and lost customers. A leader who hunts for causes and not culprits also hears about problems sooner.",
    "Quality managers, operations managers, and engineers after an outage. Hospitals and airlines have specialists for it.",
    "Operations management courses. The practice grew up in manufacturing, at Toyota above all, and is taught in Lean and Six Sigma certificates.");
  add("before-the-fire", "Business continuity and security",
    "Continuity planning settles in advance who does what when systems fail, data leaks or a building closes. Security work reduces the chance that you'll need the plan.",
    "Customers, insurers and regulators increasingly ask to see both. In a crisis a prepared company loses hours, and an unprepared one can lose its reputation.",
    "Information security teams, IT operations and risk managers. Lawyers and communications people are part of any serious plan.",
    "Information systems courses cover the basics. Certificates such as CISSP go deep, and IT auditors study it for the information systems section of the CPA exam (ISC).");

  // ---- by idea: people

  add("you-get-what-you-pay-for", "Incentives",
    "An incentive is anything that makes one behavior pay better than another: commission, targets, praise, prizes. People respond to what's rewarded, which isn't always what was meant.",
    "Pay plans and targets are among the strongest levers a boss has, and among the most dangerous. Several well-known corporate scandals began with a sales target.",
    "Compensation specialists in HR and sales operations write the plans. Boards set the CEO's own, usually with a consultant's help.",
    "Microeconomics calls it the principal-agent problem. Organizational behavior and managerial accounting, both MBA staples, cover it from two other sides.");
  add("one-name", "Accountability and structure",
    "Organizing means deciding who's responsible for what, who has the authority to act, and who must be told. A task without an owner tends to belong to nobody.",
    "As a company grows past the point where everybody hears everything, unclear ownership becomes its most common way of failing. Fixing it is cheap, and it's a manager's job.",
    "Every manager. COOs, chiefs of staff and project managers spend whole careers on it.",
    "Principles of management and organizational behavior courses. Project management training, such as the PMP certificate, turns it into charts and checklists.");
  add("only-you", "Delegation and time",
    "Delegation hands over a task along with the authority to do it. The art is in sorting what truly needs you from what's merely familiar, urgent or pleasant.",
    "A leader's hours are the scarcest thing in the building. Those who can't let go become the bottleneck, and the people under them never learn.",
    "Everybody who manages somebody. Executive assistants and chiefs of staff guard the time of those at the top.",
    "Principles of management and leadership courses. Military and medical training teach it well too, because there's never enough time in either.");
  add("same-test-for-all", "Structured hiring",
    "Structured hiring decides what a job needs before anybody is met, asks every candidate about the same things, and scores the answers separately. It's a guard against charm.",
    "Hiring is probably the most expensive decision that a manager makes often. A fair process finds better people and is far easier to defend if somebody challenges it.",
    "Recruiters and HR partners run the process. Hiring managers in every department make the choice.",
    "Human resource management courses, and industrial psychology, where most of the research comes from.");
  add("kind-and-clear", "Feedback and performance",
    "Performance management is telling people how they're doing, helping them improve, and acting when they don't. Useful feedback names a behavior and its effect, and not a character.",
    "It's the part of managing that people most often avoid, and avoiding it costs good colleagues first. Anyone who leads three people needs it as much as a CEO does.",
    "Every manager, with help from HR business partners when it gets serious. Employment lawyers care about what was written down.",
    "Organizational behavior and human resource courses. MBA programs often practice it aloud in leadership labs, because reading about it doesn't help much.");
  add("why-people-stay", "Motivation and retention",
    "Motivation research separates what makes people unhappy, such as unfair pay, from what makes them care, such as good work, progress and a decent boss. The two need different cures.",
    "Replacing a good person takes months and costs a good deal more than the advertisement. Owners who understand why people stay spend less on both raises and recruiters.",
    "HR leaders and people analysts watch the figures. Team leads have the most influence on them.",
    "Organizational behavior, a core MBA course. Look for Frederick Herzberg's work, and for later studies of autonomy and purpose.");
  add("once-you-know", "Employment law basics",
    "Employment law sets out what a company owes the people who work for it: safety, fair treatment, correct pay, and action when somebody reports a problem.",
    "It's one of the commonest ways for an ordinary business to end up in court. A manager's first response often matters more than the event itself, so managers need to recognize the moment.",
    "HR and employment lawyers. Any manager can start a case, or prevent one, in a corridor.",
    "Business law and human resource courses. Most firms repeat the basics in yearly training, which is duller than the cases are.");
  add("whose-side", "Ethics and conflicts of interest",
    "A conflict of interest exists when somebody's private gain could sway their judgement at work. The usual remedies are to declare it, step aside, or let somebody else decide.",
    "Trust is part of what a company sells. Customers, courts and employees judge not only what was decided but whether it could have been bought.",
    "Compliance officers, company lawyers and boards. Purchasing and sales people meet it most often.",
    "Business ethics, required in most business degrees and in accounting licences in many states. Professional bodies for lawyers, accountants and analysts each have a code.");
  add("room-for-no", "Group decisions and dissent",
    "Groups often agree in the meeting and disagree in the corridor. Psychological safety is the belief that one can speak up without paying for it, and a leader can raise or lower it.",
    "The bad news a boss needs is usually known by somebody already. Whether it arrives in time depends on how the last bearer of bad news was treated.",
    "Every leader who runs a meeting. Facilitators, HR partners and safety officers work on it directly.",
    "Organizational behavior courses, under teams and groupthink. Amy Edmondson's research on hospital teams is where most readings begin.");
  add("losing-something", "Change management",
    "Change management is the work of getting people from an old way of doing things to a new one. It deals with what they fear losing as well as with what the new way offers.",
    "New systems, mergers and policies often fail because of people and not technology. Leaders who explain the loss honestly get less resistance than those who sell the benefits.",
    "HR leaders, project managers and internal communications people. Consulting firms have whole departments for it.",
    "Organizational behavior and leadership courses. John Kotter's writing on leading change is a standard MBA reading.");

  // ---- by idea: telling

  add("answer-first", "Business writing",
    "Business writing puts the conclusion first and the support underneath, so that a reader who stops early still has the point. Shortness comes from knowing what the point is.",
    "Decisions are made by people with too much to read. Being clear in one page is one of the quickest ways to be trusted with more, at any level.",
    "Consultants, analysts and chiefs of staff write this way all day. CEOs rely on whoever does it best.",
    "Business communication courses. Consulting firms teach it as the pyramid principle, after Barbara Minto's book, and the military calls it bottom line up front.");
  add("own-it", "Service recovery and crisis communication",
    "Service recovery is what a company does after it has let somebody down. Crisis communication is the same thing in public. Both deal in facts, responsibility and what happens next.",
    "Mistakes are certain in any business. How they're handled decides whether the customer leaves, complains loudly, or stays and tells the story kindly.",
    "Customer support leads, public relations and communications managers, and the CEO when it's serious enough.",
    "Service marketing and business communication courses. Johnson & Johnson's recall of Tylenol in 1982 is the case nearly every student reads.");
  add("who-may-hear", "Disclosure",
    "Disclosure rules cover what a company may say, must say, and mustn't say, and to whom. Claims need evidence, and important news about a public company has to reach all investors fairly.",
    "One careless sentence to an investor, a reporter or a customer can become a legal matter. Leaders of public companies, and anybody near the figures, have to know where the line is.",
    "Investor relations, company lawyers and CFOs. Marketing teams face the rules for advertising.",
    "Business law and securities law, and corporate governance courses. In the United States the Securities and Exchange Commission writes many of the rules.");
  add("what-you-signed", "Contracts",
    "A contract is a set of promises that a court will enforce. The parts that matter most are often the dull ones: how it ends, who pays when things go wrong, and who owns the work.",
    "An owner signs leases, supplier terms, loans and job offers. Knowing which clauses to look for, and when to pay a lawyer, saves more than haggling over the price.",
    "Company lawyers, contract managers and purchasing teams. Salespeople negotiate them, not always after reading them.",
    "Business law, required in most business degrees and part of the regulation section of the CPA exam (REG).");
  add("price-moves-people", "Pricing and elasticity",
    "Price elasticity measures how strongly customers react when a price changes. It depends on what else they could buy, how much the thing matters, and how hard it is to switch.",
    "Price reaches profit faster than anything else a company can change. Many owners set it once, by copying a rival, and never look again.",
    "Pricing analysts, product managers and marketing leaders. In a small firm it's the owner, usually by instinct.",
    "Microeconomics for the theory, and marketing for the practice. Many MBA programs offer a whole course on pricing.");
  add("hard-to-leave", "Competitive advantage",
    "A competitive advantage is a reason you can keep earning more than rivals do after they've tried to copy you: habits, networks, scale, trust, or the trouble of switching.",
    "Without one, a good idea only shows others where to compete. It's the first thing a serious investor looks for, and a fair question to ask before starting a business.",
    "CEOs and strategy teams, product leaders, consultants and long-term investors, who call it a moat.",
    "Strategy, a core MBA course. Michael Porter's five forces is the usual starting point.");
  add("what-they-came-for", "Segments and customer needs",
    "Segmentation groups customers by what they need and how they buy, not only by size. A company then chooses whom to serve and shapes the product, the price and the message for them.",
    "Trying to please everybody leads to a product that nobody loves. Knowing which customers you're for makes hundreds of smaller decisions easy.",
    "Product marketers, product managers and market researchers. Sales leaders use it to decide whom to ring.",
    "The first marketing course, as segmentation, targeting and positioning. Clayton Christensen's idea of the job to be done is widely read in MBA programs.");
  add("who-needs-whom", "Bargaining power",
    "Bargaining power comes mostly from what each side can do if there's no deal. Negotiators call your best option without one a BATNA, and work it out before they sit down.",
    "You negotiate with suppliers, landlords, partners, buyers and staff for as long as you run anything. Preparation beats charm, and it can be learned.",
    "Salespeople, purchasing managers and business development teams. Investment bankers and lawyers do it for the large deals.",
    "Negotiation is among the most popular MBA electives. Getting to Yes, by Roger Fisher and William Ury, is where most people start.");
  add("who-it-is-for", "Corporate governance",
    "Governance is how a company is directed and who holds its leaders to account. The board acts for the owners, and leaders have to weigh owners, staff, customers and neighbors.",
    "The moment you take money from anybody else, you're running something that isn't only yours. Good governance keeps investors, and sometimes keeps the CEO out of court.",
    "Directors, CEOs and general counsel. Investors who own large stakes take a close interest.",
    "Strategy, business law and ethics courses. Directors themselves often take short programs on it at business schools.");

  // ---- by idea: finance

  add("the-right-month", "Accrual accounting",
    "Accrual accounting records income when it's earned and costs when they're used, not when money moves. The matching principle puts a cost in the same period as whatever it helped to earn.",
    "It's what makes one month comparable with the next. Without it, a company could look brilliant by paying its bills late.",
    "Staff accountants and controllers, every month end. Auditors check that things landed in the right period.",
    "The first course in financial accounting, and the financial accounting section of the CPA exam (FAR).");
  add("two-sides", "Double-entry bookkeeping",
    "Every event changes at least two accounts, and what a company owns always equals what it owes plus the owners' share. Double entry keeps both sides in step.",
    "It's the grammar of business. Once you can see both sides of an event, you can read any company's accounts, your own included.",
    "Bookkeepers and accountants use it all day. Bankers, analysts and buyers rely on it when they read a balance sheet.",
    "The first weeks of any accounting course. It was first printed in 1494, by an Italian friar called Luca Pacioli, and has hardly changed since.");
  add("a-dollar-later", "The time value of money",
    "Money now can be put to work, so it's worth more than the same amount later. Discounting turns future sums into today's money, so that they can be compared fairly.",
    "Loans, leases, investments and pensions all spread money over years. Without discounting you can't tell a good offer from a large number.",
    "Financial analysts, bankers, actuaries and real estate investors.",
    "The first topic in corporate finance, and the base for most of the rest of it. Any financial calculator or spreadsheet has the functions.");
  add("worth-is-future-cash", "Valuation",
    "Valuation estimates what a business or project is worth from the cash it should produce, and checks the answer against what others have paid for similar things.",
    "You'll need it whenever you buy, sell, raise money, or take in a partner. Knowing how a price was built is the best defence against a bad one.",
    "Investment bankers, private equity analysts, business appraisers and corporate development teams.",
    "Corporate finance and then a valuation elective in an MBA. It's central to the CFA program.");
  add("built-on-drivers", "Driver-based planning",
    "A driver is something in the real world that moves the numbers: customers won, prices, people hired. A driver-based plan forecasts those and lets the totals follow.",
    "It turns a budget from a guess into an argument you can test. When something changes, you change one figure and see what it does to the year.",
    "FP&A teams build the models. Department heads supply the drivers and get held to them.",
    "Managerial accounting introduces budgets, and financial modeling courses teach the building. Most of the skill comes from practice in a spreadsheet.");
  add("big-enough-to-matter", "Materiality",
    "Something is material if knowing about it would change what a sensible reader decides. It's a judgement about size and about kind, not a fixed percentage.",
    "Time is short and errors are endless. Materiality tells accountants, auditors and managers which ones deserve attention, and it's a legal idea as well as a practical one.",
    "Auditors set a level at the start of every audit. Controllers and CFOs apply it at each month end.",
    "Auditing courses, and the auditing section of the CPA exam (AUD). Managers pick up the habit in budget reviews.");

  // ---- three assignments with no one idea under them

  add("own", "Reading a company's health",
    "Three statements describe a company: the income statement says what it earned, the balance sheet what it owns and owes, and the cash flow statement where the money went. Health is read from all three, and against an earlier period.",
    "Whoever runs, buys, joins or lends to a business has to form a view from its figures without being talked into one. It's the most useful hour of accounting you'll ever spend.",
    "Stock and credit analysts, investors, consultants and CEOs in their first week.",
    "Financial accounting and then financial statement analysis. Yearly reports of public companies are free on the SEC's website, and make good practice.");
  add("politics-work", "Setting rules for conduct",
    "A workplace policy says what's expected of everybody in the same words. A good one deals with behavior and its effect on work, and leaves people's opinions alone.",
    "Every employer has to settle quarrels that aren't about work. The tone of one short message can calm a building or divide it, and some speech is protected by law.",
    "HR leaders write the policies, employment lawyers check them, and the CEO usually signs the message.",
    "Human resource management, business law and organizational behavior courses.");
  add("decline-gracefully", "Saying no",
    "Declining well means giving a clear answer early, a true reason, and whatever smaller yes you can honestly offer. It's a skill in communication and in managing your own time.",
    "Owners and leaders get far more requests than they have hours or money. How they refuse decides who still picks up the telephone later.",
    "Executives, investors and foundation officers do it daily. Their assistants often write the first draft.",
    "Business communication and negotiation courses. Mostly it's learned from having said yes too often.");

  // ---- the finance career: the large jobs

  add("close", "The period-end close",
    "At the end of each month or quarter, accountants add the entries that daily bookkeeping missed: costs used but not billed, income billed but not earned, equipment that has worn. Then they prove that the books balance.",
    "Every report, tax return and bonus is built on closed books. If you own a business, a quick and honest close is how you find out what happened while you can still do something about it.",
    "Staff accountants do the entries, the controller answers for them, and the CFO signs. Outside auditors test the result.",
    "Introductory financial accounting, under adjusting entries, and intermediate accounting after that. It's part of the financial accounting section of the CPA exam (FAR).");
  add("cash13", "The thirteen-week cash forecast",
    "It lists the money expected in and out of the bank, week by week, for one quarter. It uses dates of payment and ignores profit altogether. Thirteen weeks is long enough to act and short enough to be believed.",
    "It warns you of a shortfall while there's still time to move money, collect faster or borrow. Banks and turnaround advisers ask for one as soon as a company is in trouble.",
    "Treasury analysts and treasurers in large firms, the controller or owner in small ones, and restructuring consultants in bad times.",
    "Corporate finance touches on it under working capital. Most people learn to build one on the job, in treasury, banking or restructuring.");
  add("variance", "Budget against actual",
    "This report sets what was planned beside what was spent, finds the few differences that matter, and explains them. A flexible budget also asks what the plan would have been at the volume you really had.",
    "It's how somebody running a business keeps control without reading every bill. It shows where to ask questions, and stops you from punishing people for growth.",
    "FP&A analysts prepare it every month, department heads answer for it, and the CFO takes it to the CEO and the board.",
    "Managerial or cost accounting, required in most business degrees and MBA programs. The CMA certification tests it heavily.");
  add("invest", "Capital budgeting",
    "Capital budgeting decides which long-term projects deserve money. It lays out each one's yearly cash after tax, and uses net present value, internal rate of return and payback to compare them.",
    "Large investments are hard to undo, and each comes with a confident sponsor. A common method lets you compare a machine with a product and an office on the same terms.",
    "Financial analysts build the models, heads of department propose the projects, and CFOs and boards approve them. Private equity and real estate firms do little else.",
    "Corporate finance, a core course in the first year of nearly every MBA. It's in the CFA and CMA programs as well.");
  add("value", "Valuing a company",
    "There are two common ways. A discounted cash flow adds up the future cash in today's money. Comparable multiples look at what buyers paid for similar firms. Each has weaknesses that the other shows up.",
    "Sooner or later an owner buys, sells or takes in a partner. The asking price is somebody's opinion, and you need one of your own before you start to talk.",
    "Investment bankers, corporate development teams, private equity associates and certified business appraisers.",
    "Corporate finance, then a valuation elective in an MBA. It's a mainstay of the CFA program and of interviews for banking jobs.");
  add("plan", "The operating budget",
    "An annual plan turns beliefs about customers, prices and people into expected revenue, costs and cash. Scenarios run the same model with better and worse beliefs, so that the response can be agreed beforehand.",
    "It tells you whether you can afford what you want to do, and gives everybody the same yardstick. Banks and investors usually want to see one before they put in money.",
    "The FP&A team builds it, every department head feeds it, and the CEO and CFO defend it to the board.",
    "Managerial accounting covers budgets, and financial modeling courses teach the building. In an MBA it comes back in entrepreneurship as the business plan.");
  add("abc", "Activity-based costing",
    "Activity-based costing charges shared costs to products or customers by what they use, such as hours of support, and not by a rough rule such as their share of revenue.",
    "Averages hide which customers pay their way. Knowing it changes prices, service levels and whom you chase. It also raises a second question: which costs would really go if a customer did?",
    "Cost accountants and FP&A analysts do the sums. Pricing, operations and sales leaders act on them.",
    "Managerial accounting. Robert Kaplan of Harvard Business School helped to make the method famous in the 1980s, and it's still a favorite MBA case.");
  add("pricing", "Price analysis",
    "Price analysis weighs what each customer would pay against how many would leave, after the cost of serving them. Then it asks how a change would arrive over time, contract by contract.",
    "A change in price goes almost straight to profit, in either direction. It's one of the few decisions that a small team can study in a week and feel for years.",
    "Pricing analysts, product managers and FP&A teams. Consulting firms have specialists in nothing else.",
    "Microeconomics for elasticity, managerial accounting for contribution margin, and marketing for the practice. Many MBA programs have a pricing elective.");
  add("cohorts", "Cohort analysis",
    "A cohort is a group of customers who joined at the same time. Following each one separately shows how quickly people leave, without old and new customers being mixed together.",
    "It tells you which way of winning customers is worth paying for. Investors in subscription businesses nearly always ask for it, because averages flatter a company that's growing.",
    "Marketing and data analysts, growth teams, and FP&A. Venture investors check it before they put money in.",
    "Marketing analytics and data courses. Medical researchers used cohorts long before marketers did.");
  add("hiring", "Workforce planning",
    "Workforce planning works back from the work to be done to the people needed, allowing for the time it takes to hire, to train, and to replace those who leave.",
    "Pay is the largest cost in most service businesses, and people can't be ordered for next Tuesday. Hire late and you miss your promises. Hire early and you pay for idle desks.",
    "FP&A and HR analysts build the plan with sales operations and support leaders. Call centers and hospitals have full-time planners.",
    "Operations management covers capacity and lead times, and human resource courses cover the people. The model itself is usually learned at work.");
  add("budget", "Resource allocation",
    "A budget round collects what every department wants, tests the claims, and shares out limited money. Some items are compulsory. The rest compete on what they return for each dollar.",
    "Strategy is whatever gets funded. The round shows whether a company can say no, and whether people trust how it was decided, which matters for next year's round.",
    "The CFO and the FP&A team run it, department heads make their case, and the CEO settles the last arguments.",
    "Managerial accounting and corporate finance, where it's called capital rationing. The politics are covered, a little, in organizational behavior.");
  add("three", "The three-statement model",
    "It links the income statement, the cash flow statement and the balance sheet, so that one change in an assumption runs through all three. If they still balance, the logic holds.",
    "It answers questions that no single statement can, such as why a growing company needs cash. Most serious work on loans, purchases and valuations starts from one.",
    "Analysts in investment banks, private equity, credit and FP&A. CFOs seldom build them, but they notice when one's wrong.",
    "Financial accounting supplies the pieces, and a financial modeling course puts them together. Banks train new analysts on it in their first weeks.");
  add("rolling", "Rolling forecasts and forecast bias",
    "A rolling forecast is updated every quarter as facts arrive. Tracking how far each person has missed, and in which direction, shows habits that can be corrected for.",
    "Leaders commit money on the strength of what departments tell them. Knowing who's always hopeful and who's always careful is worth more than another meeting.",
    "FP&A teams and sales operations. The CFO usually has the awkward conversation.",
    "Managerial accounting and statistics. The human side, why people pad or boast, is covered in organizational behavior and behavioral economics.");
  add("loan", "Comparing loans",
    "The true cost of a loan includes fees as well as interest, spread over the time you have the money. Covenants are promises to the lender, such as keeping cash above a level, with consequences if they're broken.",
    "Most small businesses are built with bank debt. The cheapest rate can carry the most dangerous conditions, and they bite exactly when business is bad.",
    "Treasurers and CFOs borrow, commercial bankers and credit analysts lend, and lawyers write page nine.",
    "Corporate finance, under debt and capital structure. Commercial banks run their own credit training, which is well regarded.");
  add("tree", "Decision trees",
    "A decision tree lays out choices, chances and results in order, and works back from the end to see what each choice is worth. Bayes' rule says how far to change your mind after an imperfect test.",
    "Launches, trials and lawsuits all come in stages. The tree shows what information is worth before you pay for it, and when you'd be wise to stop.",
    "Strategy teams, drug companies, oil explorers and consultants. Product managers use a lighter version.",
    "Statistics and decision analysis, usually in the first year of an MBA.");
  add("funding", "Venture term sheets",
    "A term sheet sets out what investors offer: how much money, for what share, and on what terms. A liquidation preference says who's paid first when the company is sold.",
    "Founders remember the valuation, and the terms decide who gets the money. If you ever raise capital, or join a young company for shares, you'll want to read one properly.",
    "Venture investors, founders and startup lawyers. CFOs of young companies keep the table of who owns what.",
    "Entrepreneurial finance or venture capital, popular MBA electives. Venture Deals, by Brad Feld and Jason Mendelson, is the usual book.");
  add("merger", "Mergers and synergies",
    "Buyers usually pay more than a company is worth by itself, and hope to earn it back from synergies: costs saved or sales added by joining the two. The sum compares that hope with the price.",
    "Studies have long found that many purchases disappoint the buyer. An owner should know how much has to go right, and who gets the benefit, before anybody falls in love.",
    "Corporate development teams, investment bankers and consultants. Afterwards, integration managers have to make the savings come true.",
    "A mergers and acquisitions elective in an MBA, after corporate finance. Goodwill and the accounting come from advanced financial accounting.");
  add("owner", "Buying a small business",
    "The buyer first works out what the business truly earns for an owner, then checks what the loan payments would be, whether a bad year could be survived, and so what price makes sense.",
    "Many small firms have owners close to retirement, and buying one is another way to run a company besides founding one or climbing to the top. The figures are small and the risks are personal.",
    "Individual buyers, business brokers, small business lenders and accountants. Investors who back a single buyer call it a search fund.",
    "Entrepreneurship through acquisition is now an elective at several leading MBA programs. In the United States, the Small Business Administration backs many of the loans.");

  // ---- the finance career: the small ones

  add("f-equation", "The balance sheet",
    "A balance sheet is a photograph of what a company owns (assets), what it owes (liabilities) and what's left for its owners (equity), all on one day. The first always equals the other two together.",
    "It's the first page a banker turns to. For an owner, it shows whether the business is getting stronger or only busier.",
    "Bookkeepers and accountants keep it, controllers check it, and lenders, investors and buyers read it.",
    "The first week of financial accounting, in college or an MBA, and the ground under the whole CPA exam.");
  add("f-three", "Profit and cash in one month",
    "The income statement counts what was earned and used up. The bank counts what was paid. Prepaid income and equipment that lasts for years pull the two apart.",
    "Deciding whether you had a good month is an owner's most basic question, and the bank balance alone will mislead you. Subscription businesses feel it most.",
    "Accountants prepare both views. Founders, CFOs and investors compare them.",
    "Financial accounting, under accruals and depreciation. The MBA version asks you to explain it to somebody else.");
  add("f-bank", "Bank reconciliation",
    "It compares the company's own record of its cash with the bank's, explains every difference, and corrects whichever side hasn't heard the news yet.",
    "Cash is the easiest thing to lose or steal, and the bank's statement is one of the few records that comes from outside. In a small business it's a check that the owner can do personally.",
    "Bookkeepers and staff accountants, usually every month. The controller reviews it, and auditors always look at it.",
    "Introductory accounting. It's named in the outline of the financial accounting section of the CPA exam (FAR), and every bookkeeping job expects it.");
  add("f-accrual", "Accruals and prepayments",
    "An accrual records a cost you've had the benefit of but not yet paid. A prepayment is the reverse: paid already, and still to be used. Both put a cost in the period it belongs to.",
    "It keeps one month's figures honest beside the next. Without it, whoever pays the bills could choose which month looks good.",
    "Bookkeepers and staff accountants at every month end, reviewed by the controller.",
    "Introductory financial accounting, under adjusting entries and the matching principle.");
  add("f-capital", "Capital and operating spending",
    "Something that lasts for years is recorded as equipment and charged gradually, which is called depreciation. Something used up now is a cost straight away. The rules for which is which leave some room for judgement.",
    "The choice moves profit from one year to another, so owners, lenders and tax offices all care about it. It has also been at the center of some famous frauds.",
    "Accountants and controllers apply the policy, tax advisers have rules of their own, and auditors look for abuse.",
    "Financial accounting, under property, plant and equipment. Tax courses cover the separate rules for deductions.");
  add("f-breakeven", "Break-even analysis",
    "Each sale leaves something after its own costs, called the contribution margin. Break-even is the number of sales at which those contributions have paid the fixed costs.",
    "It's a first test for almost any idea: a restaurant, an event, a new product. You can do it on a napkin, and it tells you what would have to be true.",
    "Owners, product managers, event planners and cost accountants. Lenders often look for it in a business plan.",
    "Managerial accounting and microeconomics, usually called cost-volume-profit analysis. Case interviews for consulting are full of it.");
  add("f-variance", "Choosing what to investigate",
    "A budget report always shows dozens of differences. Managers look at size in dollars, size as a percentage, and whether it will happen again, and then decide which deserve a question.",
    "Attention is limited. Somebody running a company has to spend it where it changes something, and not on whatever looks strangest.",
    "FP&A analysts, department heads and controllers. Auditors do much the same when they choose what to test.",
    "Managerial accounting, as management by exception. Auditing courses call the size question materiality.");
  add("f-prepay", "Discounts for early payment",
    "A customer who pays early is lending you money, and the discount is the interest. Comparing the two needs the time value of money: what a sum is worth depends on when it arrives.",
    "Offers like this turn up from both directions, from your suppliers and to your customers. Subscription companies often live on yearly prepayments.",
    "Treasurers, pricing teams and accounts payable managers. Sales uses the discount to close a deal, not always knowing what it costs.",
    "The opening chapters of corporate finance, and working capital management after that.");
  add("f-ageing", "The allowance for doubtful accounts",
    "Unpaid bills are sorted by how late they are, and past experience says what share of each group will never be paid. The total is recorded as an expected loss, before anybody knows which customers it will be.",
    "It stops a company from boasting of sales it won't collect. For an owner, the same list shows whom to telephone this morning.",
    "Accounts receivable staff and credit managers keep the list, the controller sets the estimate, and auditors challenge it.",
    "Financial accounting, under receivables. It's in the outline of the financial accounting section of the CPA exam (FAR).");
  add("f-units", "Customer lifetime value",
    "Lifetime value estimates what a customer leaves you over their whole stay. Set against the cost of winning them, it shows whether advertising and sales are an investment or a leak.",
    "It decides how fast a company can afford to grow. Anyone who sells subscriptions, or raises money to do so, will be asked for the ratio and for how long the payback takes.",
    "Marketing analysts, growth teams and FP&A. Venture investors compare it across companies.",
    "Marketing analytics and entrepreneurship courses, with contribution margin from managerial accounting.");
  add("f-wacc", "The weighted average cost of capital",
    "Lenders want interest and owners want a return for their risk. Mixing the two by how much of each you use gives the WACC, which is the rate a normal project has to beat.",
    "It's the hurdle for investments and the discount rate in most valuations. It also explains why a project that makes a profit may still not be worth doing.",
    "Corporate finance teams, investment bankers and valuation specialists. CFOs set the rate that everybody else must use.",
    "Corporate finance, a core MBA course, along with the capital asset pricing model. It's a favorite in the CFA program and in banking interviews.");
  add("f-covenant", "Loan covenants",
    "A covenant is a promise in a loan agreement, often a ratio that has to stay above a line. If it's broken, the lender may raise the price, demand changes or ask for the money back.",
    "It means that a loan can become a problem before you've missed a payment. Owners who know how close they are to the line get to talk to the bank on their own terms.",
    "Treasurers and controllers track them, commercial bankers and credit analysts set them, and lawyers draft them.",
    "Corporate finance and financial statement analysis. Bankers learn it in credit training.");
  add("f-npv", "Net present value",
    "It brings every future payment back to today's money at the rate your money costs, adds them up, and takes off what you pay now. What's left is what the decision is worth.",
    "It's the standard test for spending money now to get money later, from a machine to a whole company. It keeps a large total from hiding a long wait.",
    "Financial analysts, real estate investors, bankers and engineers who propose projects.",
    "The first weeks of corporate finance. Every spreadsheet has the function, which is why it's worth doing once by hand.");
  add("f-claims", "Expense controls",
    "A policy says what may be claimed, what proof is needed, and who approves it. Reviewing claims means looking for patterns that honest spending seldom makes.",
    "Small dishonesties, and the habits that allow them, rarely stay small. How a boss handles the first one tells everybody what the rules really are.",
    "Accounts payable staff and controllers, internal auditors, and certified fraud examiners when it's serious.",
    "Auditing courses and fraud examination, and the auditing section of the CPA exam (AUD).");
  add("f-cutoff", "Revenue recognition and cutoff",
    "Revenue counts when a company has done what it promised, not when a contract is signed or a payment arrives. Cutoff is the check that each item fell on the right side of the period's end.",
    "Revenue is the figure that people are most tempted to stretch, because targets and bonuses hang on it. Many accounting scandals started with next quarter's sales.",
    "Revenue accountants and controllers decide, sales operations supplies the contracts, and auditors test the days around the end.",
    "Financial accounting, then intermediate accounting for the five-step model. It's in the CPA exam's financial accounting section (FAR).");
  add("f-dso", "Days sales outstanding",
    "It turns the money that customers owe you into a number of days of sales. A rising figure means that you're waiting longer to be paid.",
    "Collecting sooner frees cash without a loan or a new sale. For a growing company it can decide whether growth pays for itself.",
    "Accounts receivable teams and treasurers. Lenders and buyers work it out from your accounts in a minute.",
    "Financial statement analysis and working capital management, both part of accounting and corporate finance courses.");
  add("f-bridge", "Price and volume",
    "A revenue bridge splits a change in sales into parts: more customers, a different price, a different mix. Each part is found by changing one thing while holding the others still.",
    "Two companies can grow by the same amount for opposite reasons, and only one of them may be able to go on. Boards and buyers ask for the bridge, not the total.",
    "FP&A analysts, sales operations and consultants. Investors build their own from what you publish.",
    "Managerial accounting, as price and volume variances. Consulting and banking interviews like it too.");
  add("f-board", "Reporting to a board",
    "Directors oversee a company without running it. They need a few figures that show its condition, with a comparison and a sentence of meaning, and not everything that management knows.",
    "If you run a company with investors, this is how they judge you between meetings. Choosing the uncomfortable figures yourself builds more trust than having them found.",
    "CFOs and chiefs of staff prepare the pages, CEOs present them, and directors read them on the way there.",
    "Corporate governance and strategy courses, and business communication. The picking of measures is taught in managerial accounting.");
  add("f-mix", "Margin by product",
    "Each product leaves something different after its own costs. Total sales hide that, so analysts work out what each product leaves, year by year, and add it up again.",
    "It explains results that otherwise look impossible, and shows whether the sales team is being paid to sell the right thing.",
    "FP&A analysts, product managers and sales operations. Retailers and carmakers watch it daily.",
    "Managerial accounting, under sales mix and contribution margin.");
  add("f-lease", "Lease or buy",
    "Both ways of getting a machine are a series of payments. Bringing them back to today's money makes them comparable. Flexibility, repairs and resale value then have to be weighed as well.",
    "Offices, vehicles, equipment and software all come with this question. An owner answers it several times a year, often on a salesperson's figures.",
    "Financial analysts, purchasing managers and fleet or facilities managers. Leasing companies do the same sum from the other side.",
    "Corporate finance, as an application of net present value. The accounting for leases comes in intermediate accounting.");
  add("f-cycle", "The cash conversion cycle",
    "It counts the days between paying for goods and being paid for them: days in stock, plus days waiting for customers, less the days your own suppliers let you wait.",
    "It shows why a profitable shop can be short of cash, and why growth can make it worse. Shortening it is often cheaper than borrowing.",
    "Supply chain managers, treasurers and credit analysts. Large retailers are famous for having it work in their favor.",
    "Working capital management in corporate finance, and operations management for the stock.");
  add("f-split", "Estimating cost behavior",
    "Many bills are part fixed and part variable. Comparing a busy period with a quiet one gives a first estimate of each part, and more periods give a better one.",
    "You can't budget, price or spot waste until you know what a bill ought to be at a given level of work.",
    "Cost accountants, FP&A analysts and operations managers.",
    "Managerial accounting, where it's called the high-low method. Statistics courses improve on it with regression.");
  add("f-plan", "Sales compensation",
    "A sales plan combines a salary with commission, a quota, and often a higher rate above the quota. Each rule rewards some behavior, including some that nobody meant.",
    "It's one of the largest costs of selling, and a written statement of what a company truly wants. Salespeople read it more closely than the strategy.",
    "Sales operations and compensation analysts design it, the CFO checks what it costs, and the head of Sales defends it.",
    "Sales management and human resource courses. The theory comes from economics, as the principal-agent problem.");
  add("f-losses", "Tax losses",
    "A company that loses money can often set the loss against later profits and pay less tax then. The rules limit how much may be used in a year, and the law changes from time to time.",
    "Young companies build up large losses before their first profit, so this affects their tax bills, their balance sheet and sometimes their price.",
    "Corporate tax accountants and tax advisers. Bankers and buyers look at it in a purchase, where special limits apply.",
    "Corporate taxation, after introductory accounting. The CPA exam covers tax in its regulation section (REG).");
  add("f-makebuy", "Make or buy",
    "This compares doing a job yourself with paying somebody else. Only costs that would change count, so shared costs that stay behind have to be told apart from those that would go.",
    "Outsourcing offers arrive all the time, and they often look cheaper than they are, or dearer. Getting it wrong is slow and unpleasant to undo.",
    "Purchasing managers, operations leaders and cost accountants. Outsourcing firms prepare the other side of the sum.",
    "Managerial accounting, under relevant costs. Operations and strategy courses add the question of what a firm should be good at.");
  add("f-board-five", "Choosing key performance indicators",
    "Some measures look back at what has happened, and some give early warning. A good short list has both, and leaves out figures that rise whatever happens, which are known as vanity metrics.",
    "What a company watches is what it works on. A page of thirty numbers hides trouble as well as an empty one.",
    "CFOs, chiefs of staff and business analysts pick them. Boards and CEOs live with the choice.",
    "Managerial accounting, often through the balanced scorecard of Kaplan and Norton. Startup books cover vanity metrics.");
  add("f-bundle", "Revenue with several promises",
    "One contract may promise several things. The price is shared among them, and each share counts as revenue when that promise is kept, which may be at once or over a year.",
    "Software, telephone and equipment companies sell this way all the time. It decides when growth shows up in the accounts, so buyers and auditors read such contracts closely.",
    "Revenue accountants and controllers. Sales and legal teams write the contracts, and wish they'd asked first.",
    "Intermediate accounting, under the five-step model for revenue, also known by its number in the American rules: ASC 606.");
  add("f-sense", "Sensitivity analysis",
    "Sensitivity analysis changes one assumption at a time and watches the answer. It shows which guesses the decision really hangs on, and which you can safely leave rough.",
    "Every model is right about the arithmetic and unsure about the inputs. This tells you where to spend your time, and what to ask before you sign.",
    "Financial analysts, bankers, engineers and consultants. Good CFOs ask for it before they look at the answer.",
    "Corporate finance and financial modeling courses, right after net present value.");
  add("f-raise", "Timing a fundraise",
    "Raising money takes months, and losses often grow in the meantime. Planning means working back from the day the cash runs out, with a margin, to the day you have to begin.",
    "Investors can tell when a company is desperate, and price it accordingly. For a founder, starting in time is worth more than any clever pitch.",
    "Founders and startup CFOs, with venture investors watching the same date from the other side.",
    "Entrepreneurial finance and venture capital electives, and startup accelerators.");
  add("f-money", "Currency risk",
    "If you're paid in one currency and spend another, a change in the rate moves your profit. A forward contract fixes a future rate today, and gives up the chance of a better one.",
    "It turns up with your first foreign customer or supplier. An owner has to decide whether the business is meant to earn its living from its trade or from the exchange rate.",
    "Treasury teams at companies, and foreign exchange desks at banks.",
    "International finance, often an MBA elective, and the treatment of derivatives in advanced accounting.");
  add("f-insure", "Insurance and risk",
    "Insurance swaps a small certain cost for protection from a large uncertain one. On average the insurer comes out ahead, so the question is which risks are worth paying to be rid of.",
    "Every business buys some, often without a rule for what. Too little can end the company, and too much is a slow leak.",
    "Risk managers and CFOs buy it, brokers arrange it, and underwriters and actuaries price it.",
    "Risk management and insurance courses, with expected value from statistics. Actuaries have exams of their own.");
  add("f-impair", "Impairment",
    "If something in the books is no longer worth what they say, its value is written down. The value usually comes from the cash it should still bring in, or from what it could be sold for.",
    "Purchases go wrong, and accounts are supposed to say so. Readers learn as much from how a company explains a write-down as from its size.",
    "Accountants and valuation specialists work out the figure, auditors challenge it, and the CFO explains it.",
    "Intermediate and advanced accounting. It appears for several kinds of asset in the financial accounting section of the CPA exam (FAR).");
  add("f-lever", "Financial leverage",
    "Leverage is using borrowed money to own more than you could with your own. It changes the return on your part of the money, and the lender is paid first either way.",
    "It's how most houses, small businesses and private equity deals are bought. The question for an owner is what happens in a poor year, not an average one.",
    "Private equity firms, real estate investors, bankers and CFOs.",
    "Corporate finance, under capital structure. MBA courses on private equity and real estate rest on it.");
  add("f-options", "Stock options",
    "A stock option is the right to buy a share later at a price fixed today. It usually has to be earned over several years, which is called vesting.",
    "Young companies use options to hire people they couldn't otherwise afford. Anyone offered some, or offering them, should be able to say what they'd be worth in good and bad cases.",
    "HR and compensation teams, startup lawyers and CFOs. The employee ought to do the sum as well.",
    "Entrepreneurial finance and compensation courses. How options are priced is taught in investments courses.");
  add("f-strangers", "Reading a stranger's accounts",
    "Outsiders compare figures from one year to the next and with each other. Sales, unpaid bills and cash ought to tell the same story, and it's worth asking why when they don't.",
    "Before you prepay a supplier, take a job or buy a firm, half an hour with its accounts can save you years. Charm isn't in the statements.",
    "Credit analysts, auditors, stock analysts, short sellers and careful purchasing managers.",
    "Financial statement analysis, an elective in most accounting degrees and MBA programs. Fraud examiners study the famous cases.");
  add("f-spare", "Capital allocation",
    "Spare cash can stay in the bank, repay debt, fund projects or go back to the owners. Each use earns something and has its limits, and the comparison is made at similar risk.",
    "It's one of the most important jobs of anybody at the top, and few are trained for it. Over ten years it can matter as much as running the business well.",
    "CEOs, CFOs and boards. Investors judge them by it, and owners of family firms face it every good year.",
    "Corporate finance, under payout policy and investment decisions. Warren Buffett's letters to shareholders are often assigned as reading.");
  add("f-guesses", "Estimates and bias in accounting",
    "Accounts are full of honest estimates, such as how long a machine will last. Each has an acceptable range, and an auditor asks where in the range a company sits, and whether it always leans one way.",
    "Readers trust the figures as a whole. Choices that are each allowed can still add up to a picture that isn't fair, and it's the leader who answers for that.",
    "Controllers make the estimates, CFOs approve them, and auditors and audit committees question them.",
    "Intermediate accounting and auditing, including the auditing section of the CPA exam (AUD), and ethics courses.");
  add("f-earnout", "Earnouts",
    "An earnout pays part of a price later, and only if agreed results are reached. It bridges a gap between a hopeful seller and a careful buyer, and leaves both with reasons to behave oddly meanwhile.",
    "You may meet one from either side, buying a small firm or selling your own. The measure in the contract matters as much as the amount.",
    "Corporate development teams, business brokers, bankers and lawyers, who also handle the quarrels afterwards.",
    "Mergers and acquisitions electives and negotiation courses.");
  add("f-diligence", "Due diligence",
    "Due diligence is checking a business before you buy it: its customers, contracts, taxes, people and accounts. The aim is to find what the seller hasn't mentioned.",
    "It's the last cheap moment to change your mind. Buyers of small firms often have to do much of it themselves, at a table much like this one.",
    "Accountants, lawyers and corporate development teams. Lenders do their own before they fund a purchase.",
    "Mergers and acquisitions and entrepreneurship through acquisition, both MBA electives. Accounting firms sell it as a service.");
  add("f-letter", "Financial communication",
    "This means explaining results to people who don't read accounts. It takes plain words, a few honest figures, and an answer to what the reader is privately worried about.",
    "People work better when they know how the company stands, and they fill any silence with rumors. The skill transfers to customers, lenders and your own family.",
    "CEOs and CFOs sign the letters. Internal communications and investor relations people help to write them.",
    "Business communication courses. The yearly letters of well-known investors and CEOs are the usual models.");

  // ---- the cases: see cases.js

  add("case-leavers", "Leading indicators of churn",
    "A leading indicator moves before the result does. People's behavior usually changes well before they cancel. No sign is perfect: some who show it stay, and some leave without a sign.",
    "Keeping a customer is mostly cheaper than finding one, but only if you act in time. And since time is limited, a rough ranking of who's at risk beats treating everybody alike.",
    "Customer success managers use health scores. Data analysts build them, and banks and telephone companies have whole teams for it.",
    "Marketing analytics and customer relationship management, and statistics under prediction and classification.");
  add("case-training", "Comparing groups fairly",
    "When two groups differ in a result, they may also differ in other ways. Something behind both the choice and the result is called a confounding factor. Choosing by lot who gets what makes the groups alike, apart from luck.",
    "Every department can show that its program works. Much money goes to things that were only ever offered to people who'd have done well anyway.",
    "Product teams run such tests every week, medical researchers live by them, and so do the better marketing departments.",
    "Introductory statistics, under experiments and observational studies. MBA courses in business analytics come back to it often.");
  add("case-streak", "Luck and skill in results",
    "Every result is part skill and part luck. With few results luck has a large part, and it evens out over many. So an extreme result is usually followed by one nearer to that person's own average.",
    "Firms promote, pay and dismiss people on short records. Knowing how much a figure bounces by itself saves you from rewarding luck and from punishing it.",
    "Sales managers, HR analysts, fund investors and the coaches of every sport.",
    "Introductory statistics, under variation and regression to the mean. Organizational behavior covers it under performance appraisal.");
  add("case-find-out", "Designing a business test",
    "A test needs a question, something to compare with, one measure chosen beforehand, and a result that would change your mind. Looking at what you already have comes first, because it's cheap.",
    "Opinions are free, and wrong decisions aren't. A small test turns an argument about who's right into a question of waiting a few weeks.",
    "Product managers, growth teams and market researchers. In a small firm it's whoever is brave enough to suggest it.",
    "Marketing research and business analytics courses, and lean startup methods in entrepreneurship.");
  add("case-alarm", "Base rates and false alarms",
    "An alarm can fail in two ways: it can miss something real, or ring for nothing. How far to believe it depends on its accuracy, and also on how common the thing is to begin with. It's easiest to think of 1,000 cases and count.",
    "Fraud checks, hiring tests, credit scores and security alerts all work like this. Leaders who read only the accuracy on the box accuse the wrong people.",
    "Fraud analysts, auditors, security teams, insurers and doctors.",
    "Introductory statistics, under conditional probability and Bayes' theorem. Decision analysis in an MBA uses it again.");
  add("f-typical", "Averages, medians and lopsided data",
    "The average shares everything out equally. The median is the one in the middle when all are put in order. When a few values are very large, the two part company, and each answers a different question.",
    "Pay, prices, customer size and wealth all lean this way. Plans built on the average can describe somebody who doesn't exist, and hide how much rests on a few.",
    "Financial analysts, pricing teams and compensation specialists. Lenders look at customer concentration before anything else.",
    "The first weeks of introductory statistics. Financial analysis courses come back to it under concentration.");
  add("f-noise", "Ordinary variation and real change",
    "Every figure wobbles from month to month. The standard deviation says how widely it usually does. A change well outside that is worth explaining, and a change within it seldom is.",
    "Managers who chase every wobble waste their people's time and teach them to invent reasons. Those who ignore the steady line that moved miss the one thing that mattered.",
    "Controllers and FP&A analysts, auditors, and quality engineers, who call it a control chart.",
    "Introductory statistics for the measure, operations management for control charts, and managerial accounting for investigating variances.");
  add("f-sample", "Sampling in an audit",
    "You can judge a large pile from a small part of it, if the part was drawn by chance. The result comes with a margin of error, which shrinks as you look at more. The size of the pile itself hardly matters.",
    "Nobody can check everything. A fair sample tells you how large a problem is, and how sure you can be, for a few hours' work.",
    "External and internal auditors every day, and also government inspectors, quality teams and pollsters.",
    "Introductory statistics, under confidence intervals for proportions, and auditing courses, including the auditing section of the CPA exam (AUD).");
  add("f-trend", "Fitting a line to costs",
    "A trend line, or simple regression, is the straight line that passes closest to all the points. Its slope says what one more unit adds, and where it starts says what's there anyway. Odd points can pull it a long way.",
    "It turns 'costs go up with customers' into a figure that you can budget with, and that tells you when a bill is wrong. It can't promise anything far outside what you've seen.",
    "FP&A analysts, cost accountants, operations planners and economists.",
    "Introductory statistics, under linear regression, and managerial accounting, as an improvement on the high-low method.");
  add("f-cushion", "Sizing a cash reserve",
    "A reserve covers the gap between what you forecast and what happens. Your own past errors show whether you lean one way, and how widely you miss. How often you're willing to be short is a choice, and not a sum.",
    "Too little and an ordinary bad month becomes a crisis. Too much and money lies idle while you pay interest elsewhere. Families and firms both tend to choose by feeling.",
    "Treasurers and CFOs. Shops size their safety stock in just the same way, and banks have regulators who check it.",
    "Corporate finance, under cash management, operations courses, under safety stock, and introductory statistics, under the normal distribution.");

  Object.assign(globalThis, { PRIMERS });
}
