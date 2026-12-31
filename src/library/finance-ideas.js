// The ideas under the finance career's work that concepts.js didn't already have. The rest of
// its work practises the ideas there: each piece says which, in `concepts`.
{
  const add = (id, rest) => (CONCEPTS[id] = { id, by: "cfo", works: [], clep: null, ...rest });

  add("the-right-month", { name: "It belongs to the month that earned it",
    idea: "Put income in the period you earned it and a cost in the period it helped you, whenever the money moved.",
    hint: "Forget when it was paid. In which month did somebody get the good of it?",
    read: "OpenStax Principles of Accounting, Volume 1: look for the matching principle and adjusting entries" });
  add("two-sides", { name: "Everything happens twice",
    idea: "Whatever a business owns, somebody has a claim on, so every event changes two things. If only one has moved, you haven't finished.",
    hint: "You've found one thing that changed. What else had to, for that to be possible?",
    read: "OpenStax Principles of Accounting, Volume 1: look for the accounting equation and double entry" });
  add("a-dollar-later", { name: "A dollar later is worth less than a dollar now",
    idea: "Bring money from different years back to one date before you compare it. The rate is what you could have earned meanwhile.",
    hint: "When does each amount arrive, and what could you have done with the money while you waited?",
    read: "OpenStax Principles of Finance: look for the time value of money and net present value" });
  add("worth-is-future-cash", { name: "A thing is worth the cash it will bring you",
    idea: "A business is worth the cash it will produce, brought back to today, and whatever others pay for the like is only a check on that.",
    hint: "What will it put in its owner's pocket each year, for how long, and how sure is that?",
    read: "OpenStax Principles of Finance: look for business valuation and discounted cash flow" });
  add("built-on-drivers", { name: "Forecast the causes, not the totals",
    idea: "Don't guess next year's revenue. Guess the few things that make it, and let the total follow. Then you can see which guess matters.",
    hint: "What are the four or five things in the real world that make this number go up or down?",
    read: "OpenStax Principles of Finance: look for financial forecasting" });
  add("big-enough-to-matter", { name: "Is it big enough to change anybody's mind?",
    idea: "Look at size before you look at error. A mistake matters if knowing about it would change what somebody does.",
    hint: "If this figure were right instead of wrong, who would do something different?",
    read: "OpenStax Principles of Accounting, Volume 1: look for materiality" });
}
