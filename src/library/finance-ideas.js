// The ideas under the finance career's work that concepts.js didn't already have. The rest of
// its work practises the ideas there: each piece says which, in `concepts`. The examples are
// on something else entirely, as they are there.
{
  const add = (id, rest) => (CONCEPTS[id] = { id, by: "cfo", works: [], clep: null, ...rest });

  add("the-right-month", { name: "It belongs to the month that earned it",
    idea: "Put income in the period you earned it and a cost in the period it helped you, whenever the money moved.",
    hint: "Forget when it was paid. In which month did somebody get the good of it?",
    example: "A gardener is paid $1,200 in January to look after a garden all year, and buys a $360 mower that will last him three. In January he's earned $100 of the money and used up $10 of the mower. The rest of the money is a promise, and the rest of the mower is a thing that he owns. I ask of each amount: whose month is it? Then I write down only that month's share.",
    read: "OpenStax Principles of Accounting, Volume 1: look for the matching principle and adjusting entries" });
  add("two-sides", { name: "Everything happens twice",
    idea: "Whatever a business owns, somebody has a claim on, so every event changes two things. If only one has moved, you haven't finished.",
    hint: "You've found one thing that changed. What else had to, for that to be possible?",
    example: "A café borrows $5,000 and buys an oven for $4,000. The loan: cash up, debts up. The oven: cash down, equipment up. It now owns $5,000 more than before and owes $5,000 more, so nobody is any richer. I write the two sides next to each other before I think about names such as debit and credit. The names are only which side of the page it's on.",
    read: "OpenStax Principles of Accounting, Volume 1: look for the accounting equation and double entry" });
  add("a-dollar-later", { name: "A dollar later is worth less than a dollar now",
    idea: "Bring money from different years back to one date before you compare it. The rate is what you could have earned meanwhile.",
    hint: "When does each amount arrive, and what could you have done with the money while you waited?",
    example: "My sister was offered $1,000 now or $1,150 in two years. She could earn 10% elsewhere. $1,150 divided by 1.1, and by 1.1 again, is $950. So the larger number was the smaller offer. I do that one year at a time, from the far end, and I never add a dollar from one year to a dollar from another without it.",
    read: "OpenStax Principles of Finance: look for the time value of money and net present value" });
  add("worth-is-future-cash", { name: "A thing is worth the cash it will bring you",
    idea: "A business is worth the cash it will produce, brought back to today, and whatever others pay for the like is only a check on that.",
    hint: "What will it put in its owner's pocket each year, for how long, and how sure is that?",
    example: "A man wanted $300K for a car wash because he'd put $300K into it. I asked what it paid him, after a new pump now and then. $24K a year. Somebody who wants 12% on their money would pay about $200K for that. What he'd spent was his history. Then I looked at what two others had sold for, and they went for eight years' takings: $192K. When the two ways agree, you can start to haggle.",
    read: "OpenStax Principles of Finance: look for business valuation and discounted cash flow" });
  add("built-on-drivers", { name: "Forecast the causes, not the totals",
    idea: "Don't guess next year's revenue. Guess the few things that make it, and let the total follow. Then you can see which guess matters.",
    hint: "What are the four or five things in the real world that make this number go up or down?",
    example: "A ferry's owner forecast \"revenue up 8%\". I asked how. Sailings times seats, times how full, times the fare. Sailings are fixed by the tide and the fare by the council. So 8% more meant being 81% full and not 75%, and the ferry had never been more than 78% full. The total had looked modest. The driver was impossible.",
    read: "OpenStax Principles of Finance: look for financial forecasting" });
  add("big-enough-to-matter", { name: "Is it big enough to change anybody's mind?",
    idea: "Look at size before you look at error. A mistake matters if knowing about it would change what somebody does.",
    hint: "If this figure were right instead of wrong, who would do something different?",
    example: "The village hall's accounts were out by $11, and two trustees spent an evening on it. Meanwhile the roof was down as $4,000 and the quote in the drawer said $14,000. I put the list in order of dollars and drew a line at the amount that would change a decision. Eleven dollars was under the line. Write it down, move on, and go up and look at the roof.",
    read: "OpenStax Principles of Accounting, Volume 1: look for materiality" });
}
