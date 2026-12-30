// The board's nastiest questions, for the week before each annual meeting. The player gets
// six that might come up and time to prepare three; the directors ask three. `weight` is how
// tempting a question is given the year we've had, so somebody who reads the figures can
// guess which they'll be. `ceo` is what a good answer would be, and `dodge` is what the CEO
// says when nobody has prepared one.
{
  const BOARD = [
    { id: "cash", weight: (c) => (c.burning ? 5 : 1), ask: (c) => `There's ${dollars(c.cash)} in the bank. If nobody lent you another cent, when would it be gone?`, ceo: (c) => (c.runway ? `About ${c.runway} months at the present rate. Say the number first, then what we'd cut and when we'd start, because a runway without a date for deciding is only a countdown.` : "We're bringing in more than we spend, so it wouldn't be. Then say what would have to go wrong for that to change, before they do."), dodge: "I'd rather come back to you on the exact month." },
    { id: "loss", weight: (c) => (c.net < 0 ? 4 : 0.2), ask: (c) => `You ${c.net < 0 ? `lost ${dollars(-c.net)}` : `made only ${dollars(c.net)}`} last quarter. Which year does this become a business?`, ceo: () => "Give a year, and the one or two things that have to be true for it. Separate what we spend to stay alive from what we choose to spend to grow. If we don't know, say what we're waiting to find out.", dodge: "We're investing. It's a, well, it's an investment phase." },
    { id: "slow", weight: (c) => (c.slowing ? 5 : 0.6), ask: (c) => `Growth is ${percent(c.yoy)}. ${c.slowing ? "It used to be better. What broke?" : "What happens to you when it stops?"}`, ceo: () => "Don't blame the size, though it's part of it. Name what's really changed in how we win or keep customers, show one figure for it, and say what we've stopped doing.", dodge: "I think that the market's been, broadly, rather mixed." },
    { id: "leavers", weight: (c) => (c.turnover > 14 ? 4 : 1), ask: (c) => `${c.turnover}% of your staff leave every year. Is it the pay, or is it you?`, ceo: () => "Take the second half of the question seriously. Say who's leaving, not only how many, what they said on the way out, and one thing that you've done differently because of it.", dodge: "People move on. It's that sort of generation." },
    { id: "selling", weight: (c) => (c.selling / c.rev > 0.45 ? 4 : 1), ask: (c) => `You spend ${percent(c.selling / c.rev)} of what you earn on finding more customers. How do you know that it isn't being wasted?`, ceo: () => "Say what a customer costs, what one brings in, and how many months it takes to earn it back. Admit which part of the spending we can't measure. There always is one, and pretending otherwise is what loses the room.", dodge: "Our marketing people have a very good chart about that." },
    { id: "debt", weight: (c) => (c.debt > 0 ? 4 : 0), ask: (c) => `You owe ${dollars(c.debt)}. Who loses sleep first, you or the lender?`, ceo: () => "When it falls due, how we mean to pay it, and what we'd do if nobody would lend again that year. In that order.", dodge: "It isn't due for quite some time." },
    { id: "rival", weight: () => 2, ask: () => "If one of the giants gave away what you sell, for nothing, would anyone still pay you?", ceo: () => "Some wouldn't, and say so. Then say who would, and why, in a customer's words and not ours: what they'd lose on the day they switched.", dodge: "We don't really see them as competitors." },
    { id: "successor", weight: () => 1.6, ask: () => "Suppose that you were hit by a bus tonight. Who's in your chair tomorrow morning?", ceo: () => "A name for tomorrow, and another for next year, since they're seldom the same person. If there isn't a name for next year, say what you're doing about it.", dodge: "I look both ways." },
    { id: "budget", weight: (c) => (c.rev < c.budget ? 5 : 0.8), ask: (c) => (c.rev < c.budget ? `You told us ${dollars(c.budget)} last quarter and brought in ${dollars(c.rev)}. Why should we believe next year's plan?` : `You beat your own budget again. Are you good, or are you setting it low?`), ceo: () => "Own the gap, in whichever direction it went. Say which assumption was wrong, and what in next year's plan rests on the same one. A forecast is believed when its author has shown that they know where it broke last time.", dodge: "Plans are, by their nature, plans." },
    { id: "one-thing", weight: () => 1.4, ask: () => "What are you not telling us?", ceo: () => "Have one true thing ready: something you're worried about that isn't in the papers, with what you're doing about it. 'Nothing' is the worst answer there is. Nobody believes it, and one day it'll be read back to you.", dodge: "Nothing. Nothing at all. Why?" },
    { id: "breach", weight: () => 1.4, ask: () => "If all our customers' data were on the internet tomorrow, when would you know, and who'd tell you?", ceo: () => "Say honestly how we'd find out, who rings whom, and when we last practised. If we never have, say when we will. The law gives you days, not weeks.", dodge: "We take security extremely seriously." },
    { id: "pay", weight: (c) => (c.net < 0 ? 2.4 : 1.2), ask: (c) => `${c.net < 0 ? "The company loses money" : "The shares have done nothing remarkable"}, and your own pay went up. Would you like to explain that to my sister, who's a nurse?`, ceo: () => "Say what it is, who set it and what it depends on, in a sentence that a nurse would accept as straight, even if she didn't like it. Don't mention what other CEOs get.", dodge: "It's benchmarked. By consultants." },
  ];
  const LOOKS = ["answers it in the first sentence|\\.", "gives a figure or a date|\\d|month|year|quarter|half|third", "admits the weak spot|wrong|don't know|not yet|haven't|worse|mistake|risk|worr|admit|true", "says what's being done|we've|we'll|will|plan|stopped|changed|by "];

  /** Six for the player to choose from: the likeliest, and a couple that are only possible. */
  function boardQuestions(c, d) {
    const left = BOARD.filter((q) => q.weight(c) > 0);
    const out = [];
    while (out.length < 6) {
      const q = d.weighted(left.filter((x) => !out.includes(x)), (x) => x.weight(c));
      out.push(q);
    }
    return d.shuffle(out).map((q) => q.id);
  }
  /** The three that the directors really ask, of those six. */
  function boardAsks(ids, c, d) {
    const out = [];
    while (out.length < 3) out.push(d.weighted(ids.filter((id) => !out.includes(id)), (id) => BOARD.find((q) => q.id === id).weight(c) ** 1.6));
    return out;
  }
  Object.assign(globalThis, { BOARD, BOARD_LOOKS: LOOKS, boardQuestions, boardAsks });
}
