// The long reports the heads of department write once a quarter has closed. Each is a
// document of a page or two: what happened, as they see it, with the figures they'd choose to
// mention. They're put together from the quarter's own numbers, and people write the way
// people do: unevenly, with an axe to grind.
//
// A report is { title, by, subject, blocks }. A block is a paragraph, { h } or { table }.
{
  const k = (value) => `$${Math.round(Math.abs(value)).toLocaleString("en-US")}K`;
  const usd = (value) => k(value / 1000);
  const pct = (share, places = 0) => `${(Math.abs(share) * 100).toFixed(places)}%`;
  const signed = (share) => (Math.abs(share) < 0.005 ? "level" : `${pct(share)} ${share > 0 ? "up" : "down"}`);
  const cents = (share) => `${Math.round(share * 100)} cents`;
  const low = (text) => text.charAt(0).toLowerCase() + text.slice(1);
  const name = (account) => (/^(CRM)/.test(account) ? account : low(account));

  /** Two neighbouring digits the wrong way round, as happens to people who type at night. */
  function transpose(value) {
    const digits = [...String(Math.round(value))];
    for (let n = Math.max(0, digits.length - 4 + (digits.length > 3 ? 1 : 0)); n < digits.length - 1; n++) {
      if (digits[n] === digits[n + 1]) continue;
      const other = digits.slice();
      [other[n], other[n + 1]] = [other[n + 1], other[n]];
      const out = Number(other.join(""));
      if (other[0] !== "0" && Math.abs(out - value) / value > 0.015) return out;
    }
    return Math.round(value * 1.09);
  }
  /** What the CFO's report says was spent on selling. */
  const claimed = (n, selling) => (hasSlip(n) ? transpose(selling) : selling);
  /** Every third report from Finance has one wrong figure in it. An assignment asks for it. */
  const hasSlip = (n) => n % 3 === 2;

  function finance({ papers, who, story, d }) {
    const n = papers.closed;
    const [q, p, y] = [papers.quarter(n), papers.quarter(n - 1), papers.quarter(n - 4)];
    const accounts = papers.byAccount(n).filter((a) => !/Share-based|Depreciation/.test(a.account)).sort((a, b) => b.over - a.over);
    const [worst, second] = accounts;
    const best = accounts.at(-1);
    const why = (account) => papers.costs(n).find((r) => r.account === account && r.note)?.note;
    const costs = q.service + q.selling + q.research + q.admin + q.other;
    const was = p.service + p.selling + p.research + p.admin + p.other;
    const said = claimed(n, q.selling);
    const up = q.revenue / p.revenue - 1;
    const budget = q.revenue / q.budget - 1;
    const share = q.selling / q.revenue;
    const before = y.selling / y.revenue;
    const runway = q.operations < -30 ? Math.round(q.cash / (-q.operations / 3)) : null;
    return {
      title: `Quarter in review, ${q.label}`, subject: "my notes on the quarter",
      blocks: [
        d.pick([
          `The books for the three months to the end of ${q.ended} are shut. The numbers are in the finance pack. This is what I'd say about them if you caught me in the corridor.`,
          `Books closed on ${d.pick(["Tuesday", "Thursday", "Friday, late"])}. ${who.analyst} has the pack ready. What follows is my reading of it, and it's longer than I meant.`,
          `You asked me once to write down what I think and leave the tables to the pack, so here it is for ${q.label}.`,
        ]),
        { h: "Revenue" },
        `We took ${k(q.revenue)}, ${Math.abs(up) < 0.004 ? "the same as the quarter before, near enough" : `${pct(up, 1)} ${up > 0 ? "up" : "down"} on the quarter before`}, and ${pct(q.revenue / y.revenue - 1)} ${q.revenue >= y.revenue ? "more" : "less"} than in the same quarter a year ago. ${budget >= 0.005 ? `That's ${pct(budget, 1)} over budget. ${d.pick(["I set that budget, so I'll say it before somebody else does: it was cautious.", "Sales will tell you it was heroic. Some of it was a price rise."])}` : budget <= -0.005 ? `The budget said ${k(q.budget)}, so we're ${pct(budget, 1)} short. ${d.pick(["One late signature would explain some of that. It wouldn't explain all of it.", "I've heard three reasons. They can't all be the reason."])}` : "It's on budget to within a rounding error, which happens about once every two years."}`,
        q.revenue / y.revenue < p.revenue / (papers.quarter(n - 5)?.revenue ?? p.revenue) && papers.quarter(n - 5) ? `Against a year ago, last time was ${signed(p.revenue / papers.quarter(n - 5).revenue - 1)} and this time is ${signed(q.revenue / y.revenue - 1)}. One quarter isn't a trend. Go back over the whole row in the pack and make up your own mind.` : null,
        { h: "What we spent" },
        `${k(costs)} in all, against ${k(was)} the quarter before. Sales and marketing was ${k(said)}, engineering ${k(q.research)} and the rest of us, me included, ${k(q.admin)}. ${share < before - 0.01 ? `Selling now takes ${cents(share)} of each dollar we bring in. A year ago it took ${cents(before)}. That's the best thing on the page.` : share > before + 0.01 ? `Selling takes ${cents(share)} of every dollar we bring in, and a year ago it took ${cents(before)}. I'd like somebody to explain that to me slowly.` : `Selling takes ${cents(share)} of every dollar, much as it did a year ago.`}`,
        worst.over > 4000 ? `The account that went furthest over was ${name(worst.account)}, by ${usd(worst.over)}. ${why(worst.account) ? `The note in the ledger says "${low(why(worst.account))}". ${d.pick(["I believe it. I'd still like to have been asked first.", "Make of that what you like.", "It's true, and it was avoidable."])}` : ""}${second.over > 4000 ? ` ${second.account} was over too, by ${usd(second.over)}.` : ""} ${best.over < -4000 ? `Against that, we didn't spend ${usd(best.over)} of what was set aside for ${name(best.account)}. ${d.pick(["Money not spent isn't always money saved. Ask what didn't happen.", "Nobody boasts about those, so I'm doing it for them."])}` : ""}` : "Nothing went far over budget, for once.",
        q.other > 40 ? `There's ${k(q.other)} of one-off costs in there as well. ${q.other > 250 ? "That is a lot of money to call a one-off. We've had others." : "I use the word 'one-off' as sparingly as I can. It keeps coming back."}` : null,
        { h: "Cash" },
        { table: [["", p.label, q.label], ["Revenue", k(p.revenue), k(q.revenue)], ["Net result", p.net < 0 ? `(${k(p.net)})` : k(p.net), q.net < 0 ? `(${k(q.net)})` : k(q.net)], ["From operations", p.operations < 0 ? `(${k(p.operations)})` : k(p.operations), q.operations < 0 ? `(${k(q.operations)})` : k(q.operations)], ["Cash and securities", k(p.cash), k(q.cash)]] },
        q.operations < 0 ? `Operations used ${k(q.operations)}. ${runway ? `At that rate what we hold lasts ${runway > 48 ? "for years, and I don't lose sleep over it" : `about ${runway} months. Zero isn't the day to worry about. The day to worry is six months before, when we'd have to start asking people for money`}.` : ""}` : `Operations brought in ${k(q.operations)}${q.net < 0 ? `, though we lost ${k(q.net)} on paper. If anybody asks you how both can be true: customers pay us before we've earned it, and part of the payroll is shares.` : "."}`,
        q.debt > 0 ? `We owe ${k(q.debt)}. ${d.pick(["It's not due yet. That's the nicest thing about it.", "I put the date it falls due on my wall, where I can see it from the phone."])}` : null,
        q.receivables && p.receivables && q.receivables > p.receivables * 1.15 ? `Customers owe us ${k(q.receivables)}, up from ${k(p.receivables)}. ${who.controller} is ringing the late ones. Please don't let Sales promise anyone another thirty days.` : null,
        story?.views.cfo ? { h: `About "${story.title}"` } : null,
        story?.views.cfo ? `You know what I said. ${story.views.cfo} I haven't changed my mind${d.pick([".", ", though I've been asked to.", ", and I've looked at it again since."])}` : null,
        { h: d.pick(["What I'm watching", "Next quarter"]) },
        d.pick([
          `Whether ${name(worst.account)} comes back into line. If it's over again I'll stop calling it a surprise.`,
          "Renewals, mostly. A customer who leaves in the spring decided to in the autumn, and nobody rang to tell us.",
          `The gap between what we sign and what we collect. ${who.controller} has a list.`,
        ]),
        `If a figure in here doesn't match the pack, the pack is right. ${d.pick(["I wrote this after dinner.", "I typed this between two meetings.", "I did this one from memory and a printout."])}`,
        who.cfo,
      ],
    };
  }

  function operations({ papers, who, story, d }) {
    const n = papers.closed;
    const [q, p] = [papers.quarter(n), papers.quarter(n - 1)];
    const months = [2, 1, 0].map((back) => papers.ledger.month(n * 3 - back));
    const uptime = Math.min(...months.map((m) => m.uptime));
    const tickets = months.reduce((sum, m) => sum + m.tickets, 0);
    const earlier = n > 1 ? [5, 4, 3].reduce((sum, back) => sum + papers.ledger.month(n * 3 - back).tickets, 0) : null;
    const host = papers.byAccount(n).find((a) => a.account === "Cloud hosting");
    const hostWas = papers.byAccount(n - 1).find((a) => a.account === "Cloud hosting");
    const down = Math.round((1 - uptime / 100) * 30 * 24 * 60);
    return {
      title: `Operations, ${q.label}`, subject: "how the machine ran",
      blocks: [
        d.pick([`Short version: it ran. Long version below, for ${q.label}.`, `Here's the operations note for the quarter to ${q.ended}. I've left out everything that went as it should, which is most of it.`, `I'm told that my last one read like a shopping list. This one has verbs.`]),
        { h: "Did it stay up?" },
        `The worst month was ${uptime}%. That sounds splendid until you turn it round: about ${down} minutes when a customer pressed a button and nothing happened. ${down > 60 ? `${who.engineering} has written up the longest one. It wasn't anybody's fault, in the sense that it was three people's.` : "Most of it was at night, our time. Somebody's afternoon, all the same."}`,
        { h: "Support" },
        `${tickets} tickets over the three months${earlier ? `, against ${earlier} the quarter before` : ""}. ${earlier && tickets > earlier * 1.06 ? `More customers means more tickets, so I'd compare it with the number of customers before anyone panics. ${who.success} says that a good part of it is the same four questions.` : `${who.success} has rewritten the four help pages that everybody lands on, and I think it shows.`} ${d.pick(["I sat in on calls for a morning. You should try it. Nobody uses the product the way we draw it on the whiteboard.", "The longest reply took three days, and it was to a customer who pays us a good deal. We've talked about it."])}`,
        { h: "What it costs to run" },
        `Hosting was ${usd(host.actual)}, ${host.actual >= hostWas.actual ? "up" : "down"} from ${usd(hostWas.actual)}. ${host.over > 4000 ? `It went ${usd(host.over)} over what Finance had allowed. ${who.cfo} has mentioned it. Twice.` : "It's inside the budget, and I'd like that minuted."} Engineering came to ${k(q.research)} against ${k(p.research)}. ${q.research > p.research * 1.04 ? "That's people. It's nearly always people." : "We held it, and there are things we didn't build because of that. I keep a list, if you'd like to be sad."}`,
        d.pick([
          `One thing I'd ask for is fewer half-finished projects. ${who.product} counted, and we had ${d.int(9, 14)} open at the end of the quarter with ${d.int(4, 6)} people able to finish them. I'd close the bottom third tomorrow. Everybody agrees with me in general and has an exception in particular.`,
          `We shipped ${d.int(5, 9)} things customers can see, and ${d.int(20, 34)} that they can't. The second list is why the first one works. Nobody ever claps for it.`,
          `${who.engineering}'s people have been covering for two empty chairs since the start of the quarter. The work got done. I'd not like to see it tried for another three months.`,
        ]),
        story?.views.coo ? { h: `About "${story.title}"` } : null,
        story?.views.coo ? `For the record, since I only got half a sentence in at the meeting. ${story.views.coo} ${d.pick(["That was my view then, and nothing's happened to improve it.", "I'd say the same today.", "I'll do it whichever way you decide. I'd rather be told early than told gently."])}` : null,
        { h: "Before you ask" },
        d.pick(["Yes, the printer. We know.", "No, we can't have it by the end of the month. We could have some of it.", "The server room is meant to be that cold."]),
        who.coo,
      ],
    };
  }

  function sales({ papers, who, story, d }) {
    const n = papers.closed;
    const [q, p] = [papers.quarter(n), papers.quarter(n - 1)];
    const months = [2, 1, 0].map((back) => papers.ledger.month(n * 3 - back));
    const sum = (get) => months.reduce((t, m) => t + get(m), 0);
    const [won, lost, more] = [sum((m) => m.won), sum((m) => m.lost), sum((m) => m.expanded)];
    const large = papers.customers(n * 3);
    const top = large.slice(0, 10).reduce((t, c) => t + c.fee, 0);
    const quiet = large.filter((c) => c.used / c.seats < 0.55).sort((a, b) => b.fee - a.fee)[0];
    const cover = months.at(-1).pipeline.cover;
    return {
      title: `Customers and pipeline, ${q.label}`, subject: "what customers did",
      blocks: [
        d.pick([`${q.ended} is done, and so am I. Here's what customers did in ${q.label}, before Finance tells you what it cost.`, `A longer note than usual, as I won't be at the Monday meeting. It covers the quarter to ${q.ended}.`, `Right. ${q.label}. I'll start with the good part, because there's always somebody ready to start with the other one.`]),
        { h: "New business" },
        `New customers added ${k(won)} a month, and the ones we already have bought another ${k(more)} on top. ${sum((m) => m.customers.won)} signatures in three months. ${d.pick([`${who.manager}'s team did most of that in the last ten days, as ever. I've stopped trying to cure it.`, `The best of them came from a customer who changed jobs and took us along. You can't budget for that. You can answer the phone nicely.`, `${who.marketing} would like it known that a third of them came from marketing. ${who.manager} would like it known that they didn't.`])}`,
        { h: "Who left" },
        `We lost ${k(lost)} a month. ${lost > won ? "That's more than new customers brought in, and I'm not going to dress it up. We're running to stand still." : `New business covers it ${won > lost * 2 ? "easily" : "with something to spare"}, but it's money we'd already won once.`} ${quiet ? `Look at ${quiet.name}. They pay us $${quiet.fee.toLocaleString("en-US")} a month for ${quiet.seats} seats, and ${quiet.used} of those get used. Their year is up in ${quiet.renewsIn}. I've asked ${who.reps[quiet.rep % who.reps.length]} to go and see them and to leave the slides at home.` : "Nobody large looks unhappy at the moment. I touched wood as I typed that."}`,
        { h: "The big ones" },
        `Our ten largest customers pay us ${usd(top)} a month between them. ${large[0].name} is the largest, at $${large[0].fee.toLocaleString("en-US")}. I like every one of them, and I'd like there to be more of them, for the obvious reason.`,
        { h: "What's coming" },
        `The pipeline is ${cover} times what we need. ${cover >= 3 ? "I want three, so I'm content. Not all of it is real. It never is." : "I want three. So we're short, and it takes a good while for a lead to become a signature. What we don't start this month we won't sign next quarter."} Selling cost ${k(q.selling)}, against ${k(p.selling)} the quarter before. ${who.cfo} will tell you that it's too much. ${who.cfo} has never had to buy lunch for a hospital group.`,
        story?.views.sales ? { h: `About "${story.title}"` } : null,
        story?.views.sales ? `${story.views.sales} ${d.pick(["I said it in the room, and I'll say it here.", "Nobody wrote that down at the time, so I'm doing it now.", "I may be wrong. I haven't been shown how."])}` : null,
        `The customer workbook has every one of the larger accounts in it, if you'd rather look for yourself. ${d.pick(["Sort by seats used. It's a cheerful way to ruin a morning.", "The renewal months are the column to read."])}`,
        who.sales,
      ],
    };
  }

  function people({ papers, who, story, d, left }) {
    const n = papers.closed;
    const [q, p, y] = [papers.quarter(n), papers.quarter(n - 1), papers.quarter(n - 4)];
    const change = q.headcount - p.headcount;
    const turnover = papers.ledger.month(n * 3).turnover;
    const fees = papers.byAccount(n).find((a) => a.account === "Recruiting fees");
    const legal = papers.byAccount(n).find((a) => a.account === "Legal fees");
    const gone = left.filter((x) => papers.ledger.quarterOf(x.n) === n);
    const each = Math.round(q.revenue / q.headcount);
    return {
      title: `People and legal, ${q.label}`, subject: "people, and one or two contracts",
      blocks: [
        d.pick([`This is the people report for ${q.label}. Please don't forward it. There's nothing dreadful in it, but the last one was read aloud in the break room.`, `Notes for the quarter to ${q.ended}. I've kept individual matters out of this. If you want to talk about one, my door closes.`, `I'll keep the numbers at the top, since I know that's how far you read on the train.`]),
        { h: "How many of us there are" },
        `${q.headcount} at the end of the quarter. ${change > 0 ? `That's ${change} more than three months before` : change < 0 ? `That's ${-change} fewer than three months before` : "The same as three months before, which hides a certain amount of coming and going"}${y.headcount ? `, and a year ago we were ${y.headcount}` : ""}. ${change > 4 ? "Every new person needs a chair, a laptop and somebody patient. We ran short of the third." : change < -2 ? "Those who stayed have noticed. People count empty desks, and then they count their own savings." : "It's been a steady few months, and I'd like some more like it."}`,
        `People are leaving at a rate of ${turnover}% a year. ${turnover > 20 ? "That's high. I've read the exit interviews, and pay comes third. The first two are not knowing where we're going, and not hearing it from us." : turnover > 13 ? "I'd call that ordinary for a company like ours. Ordinary still costs about half a year's pay each time." : "That's low, and it's pleasant, and I'd still like to know who's quietly looking."}${gone.length ? ` ${gone.length === 1 ? `${gone[0].name} (${gone[0].title}) left us` : `${gone.map((x) => `${x.name} (${x.title})`).join(" and ")} left us`} this quarter. I was sorry about ${gone.length === 1 ? "it" : "some of it"}.` : ""}`,
        { h: "Finding people" },
        `Recruiting fees were ${usd(fees.actual)}${fees.over > 3000 ? `, ${usd(fees.over)} over budget. ${who.hr} would rather pay staff for a good referral than pay an agency for a tidy CV, and I agree` : `, about what we'd planned`}. ${d.pick(["We take five weeks from first call to offer. The good ones take three to be hired elsewhere.", "Two candidates withdrew because nobody rang them back for nine days. I know who, and we've spoken.", "The best interview question we have is still 'what did you get wrong last year?' It empties the room of a certain sort."])}`,
        `For what it's worth, we bring in about ${k(each)} for each person each quarter. ${each > (y.revenue / y.headcount) * 1.03 ? "That's better than a year ago. Say so to them, not only to the board." : "It hasn't moved much in a year. That isn't laziness. We've added work that customers don't pay for."}`,
        { h: "Legal" },
        `Legal fees came to ${usd(legal.actual)}. ${d.pick([`${who.counsel} is reading a customer contract that somebody in Sales described as standard. It has a clause in it from 1994.`, `Nothing in court, and nothing on its way there that I know of. ${who.counsel} asks me to say that people who write "off the record" in an email have misunderstood email.`, `${who.counsel} would like every supplier contract over $20K to go past them before it's signed. Before is the important word.`])}`,
        story?.views.hr ? { h: `About "${story.title}"` } : null,
        story?.views.hr ? `${story.views.hr} ${d.pick(["I'd ask you to keep that in mind when it comes round again.", "It's a small point. The small points are what people remember."])}` : null,
        d.pick(["One last thing. Take a holiday. They watch what you do, and they've noticed that you don't.", "That's everything I can put in writing.", "Somebody has started a sweepstake on when the CFO will next smile. I haven't seen it, officially."]),
        who.hrHead,
      ],
    };
  }

  const KINDS = { cfo: finance, coo: operations, sales, hr: people };
  /** Who writes after quarter `n`, besides Finance: the other three take turns. */
  const writers = (n) => ["cfo", ["coo", "sales", "hr"][(n - 1) % 3]];

  function report(dept, { papers, who, story = null, left = [] }) {
    const made = KINDS[dept]({ papers, who, story, left, d: papers.roll(`report-${dept}-${papers.closed}`) });
    // The writer's own way of beginning, where it's known what they were like.
    const own = Nature.reportLine(who.marks?.[dept], papers.roll(`hand-${dept}-${papers.closed}`));
    return { ...made, dept, blocks: [own, ...made.blocks].filter(Boolean).map((b) => (typeof b === "string" ? b.replace(/ {2,}/g, " ").trim() : b)) };
  }

  /** The words alone, for Claude to read. */
  const asText = ({ title, blocks }) => `${title}\n\n${blocks.map((b) => (b.h ? `[${b.h}]` : b.table ? b.table.map((row) => row.join(" | ")).join("\n") : b)).join("\n\n")}`;

  const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  /** A report, or any { title, blocks }, as the HTML that Google Drive makes a document from. */
  function asHtml({ title, blocks }) {
    const face = "font-family:Arial;font-size:11pt;line-height:1.35";
    const body = blocks.map((b) => (b.h ? `<p style="${face};margin:14pt 0 4pt"><b>${escape(b.h)}</b></p>` : b.table
      ? `<table style="border-collapse:collapse;margin:6pt 0 10pt">${b.table.map((row, n) => `<tr>${row.map((v, c) => `<td style="${face};border:1px solid #bbb;padding:3pt 9pt;text-align:${c ? "right" : "left"}">${n && c ? escape(v) : `<b>${escape(v)}</b>`}</td>`).join("")}</tr>`).join("")}</table>`
      : `<p style="${face};margin:0 0 8pt">${escape(b).replace(/\n/g, "<br>")}</p>`)).join("");
    return `<html><head><meta charset="utf-8"></head><body><p style="font-family:Arial;font-size:16pt;margin:0 0 10pt"><b>${escape(title)}</b></p>${body}</body></html>`;
  }

  Object.assign(globalThis, { writeReport: report, reportWriters: writers, documentHtml: asHtml, documentText: asText, reportSlip: hasSlip, reportClaim: claimed });
}
