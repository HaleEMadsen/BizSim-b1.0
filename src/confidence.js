// How sure the player says they are, and what it's worth. Only some work asks: where a real
// CEO would. `murk` is how much anybody could know: 0, the answer is on the page; 1, a fair
// question; 2, nobody could be certain. Being right counts. So does being no surer than the
// question allows, and on a murky one that counts for more. Nobody is told which is which.
{
  const SURE = {
    // The page, or a phone call, settles it.
    0: ["over-budget", "one-wrong-figure", "sunk", "uptime", "ip-leak", "contractor", "antitrust-lunch", "complaint", "signed-or-kept", "nearly-signed", "profit-or-cash", "gross-vs-net", "pre-tax", "survey-trap", "expense-fraud", "ebitda", "were-we-up"],
    // Good judgement gets you most of the way.
    1: ["lease-or-buy", "price-test", "two-candidates", "discount-habit", "ab-test", "bottleneck", "tech-debt", "star", "span", "receivables", "supplier-single", "big-customer", "funnel", "average-customer", "rumour", "promote-who", "exit-line", "plodder:1", "plodder:4", "plodder:7", "winner:1", "winner:7", "winner:17", "cautionary-tale:2", "cautionary-tale:8"],
    // Good people get this wrong, and will go on doing so.
    2: ["buy-rival", "partner-or-not", "first-mover", "price-war", "remote-rule", "international", "open-second", "platform-risk", "pip-or-exit", "friend-hire", "option-value", "choose-for-me", "winner:0", "winner:3", "winner:5", "winner:6", "winner:10", "winner:13", "winner:14", "winner:18", "plodder:2", "plodder:5", "plodder:13", "plodder:15", "plodder:18", "cautionary-tale:5", "cautionary-tale:7", "cautionary-tale:9", "cautionary-tale:10", "cautionary-tale:14", "cautionary-tale:19"],
  };
  // Here the CEO asks what it all rests on.
  const ASSUME = ["runway", "forecast-range", "scenario", "market-size", "breakeven", "roi-shootout", "stress", "next-budget", "four-quarters-of-cash", "macro-brief", "price-of-a-customer", "long-view", "how-big-are-we", "winner:9", "winner:11", "winner:16", "winner:19", "plodder:0", "plodder:11", "plodder:17", "plodder:19", "cautionary-tale:0", "cautionary-tale:6", "cautionary-tale:16", "cautionary-tale:17"];
  const LEVELS = [[50, "A coin toss"], [60, "Leaning"], [70, "Fairly sure"], [80, "Sure"], [90, "Very sure"], [99, "I'd bet my job"]];
  const WARRANTED = [0.92, 0.76, 0.62];
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  /** Whether a piece of work asks: { kind: "sure", murk } or { kind: "assume" }, or null. */
  function hunchFor({ kind, id }, history) {
    const name = kind === "story" ? `${history}:${id}` : kind === "lib" ? id : null;
    if (ASSUME.includes(name)) return { kind: "assume" };
    const murk = Object.keys(SURE).find((level) => SURE[level].includes(name));
    return murk ? { kind: "sure", murk: Number(murk) } : null;
  }

  /** How right they were, from the parts that have an answer: 0, a half or 1. */
  function hitOf(parts) {
    const pick = parts.find((p) => p.kind === "pick");
    const sums = parts.filter((p) => p.kind === "calc");
    const share = pick ? pick.score : sums.length ? sums.reduce((a, p) => a + p.score, 0) / sums.length : 0;
    return share > 0.95 ? 1 : share >= 0.5 ? 0.5 : 0;
  }

  /** What saying `level` percent was worth, in points, and what the CEO has to say about it. */
  function weigh({ level, hit, murk }) {
    if (!level) return { points: -2, say: "You didn't say how sure you were. I'd asked. I can't use advice without knowing how hard to lean on it." };
    const said = level / 100;
    const fit = clamp(1 - Math.abs(said - WARRANTED[murk]) / 0.18, -1, 1) * 3;
    const luck = clamp((0.25 - (said - hit) ** 2) / 0.25, -2.4, 1) * [2.6, 1.7, 1][murk];
    const points = Math.round(clamp(fit + luck, -7, 6));
    const high = said > WARRANTED[murk] + 0.13;
    const low = said < WARRANTED[murk] - 0.13;
    let say = "";
    if (murk === 2) say = high ? (hit === 1 ? `You were ${level}% sure, and right. You'd no business being that sure. Nobody could know this, and next time the same certainty will cost us.` : `You were ${level}% sure of something that nobody could know. I'd sooner have had the doubt.`) : hit === 1 ? `${level}%, on a question like this one, is about what an honest person can say. Good. You left yourself room to be wrong, and I trust you more for it.` : `You had it wrong, but you told me that you might. That's what lets me plan for it. I don't hold it against you.`;
    else if (murk === 0) say = low ? (hit === 1 ? `You were right, and only ${level}% sure. This one had an answer, and it was on the page. When you've checked something, say so plainly. A hedge there is just noise.` : `Only ${level}% sure, and rightly so. But it could have been looked up. Doubt's no use to me when you could have settled it.`) : hit === 1 ? `${level}% sure, and right. It could be known, and you knew it.` : `You were ${level}% sure of something you could have checked, and it was wrong. That's the expensive kind.`;
    else say = high ? (hit === 1 ? `Right, though I'd have knocked a little off that ${level}%. There was a case for the other side.` : `${level}% was a good deal too sure. There was a case for the other side, and it won.`) : low ? (hit === 1 ? `You'd more to go on than ${level}%. If you've done the thinking, stand behind it.` : `You doubted it, and you were right to.`) : hit === 1 ? `${level}% was about right for what we knew.` : `${level}% was a fair thing to say, even though it didn't come off.`;
    return { points, say };
  }

  /** What naming an assumption was worth. `mark` is Claude's, from 0 to 100, or null without it. */
  function weighAssumption(text, mark) {
    const words = String(text ?? "").trim().split(/\s+/).filter(Boolean).length;
    if (!words) return { points: -3, say: "You didn't say what you were assuming. You always are. The danger's in the one you haven't noticed." };
    if (!Number.isFinite(mark)) return words < 5 ? { points: -1, say: "That's hardly an assumption. Say what would have to be true, so that somebody can check it." } : { points: 1, say: "Good that you wrote it down. Look at it again in six months." };
    const points = Math.round(clamp(((mark - 50) / 50) * 6, -4, 6));
    return { points, say: mark >= 70 ? "That's the right one to worry about. If it fails, the rest goes with it." : mark >= 40 ? "It's a real assumption, though not the one that would sink us." : "That assumption hardly matters here. Look for the one that would change the answer if it were wrong." };
  }

  /** The record: of the times they said about so much, how often they were right. */
  function calibration(works) {
    const all = works.map((w) => w.result?.hunch).filter((h) => h?.kind === "sure" && h.level);
    const rows = [[50, 60, "50 to 60%"], [70, 80, "70 to 80%"], [90, 99, "90% or more"]].map(([low, high, label]) => {
      const list = all.filter((h) => h.level >= low && h.level <= high);
      return { label, count: list.length, said: list.length ? Math.round(list.reduce((a, h) => a + h.level, 0) / list.length) : null, right: list.length ? Math.round((list.reduce((a, h) => a + h.hit, 0) / list.length) * 100) : null };
    });
    const [said, right] = ["level", "hit"].map((key) => (all.length ? all.reduce((a, h) => a + h[key] * (key === "hit" ? 100 : 1), 0) / all.length : 0));
    const gap = Math.round(said - right);
    const say = all.length < 4 ? "Too few to say anything yet." : gap > 12 ? `On average you were ${gap} points surer than you'd a right to be. That's most people. Most people never see the figure.` : gap < -12 ? `You're right more often than you say, by ${-gap} points. Speak up.` : "What you say and what comes true are close together. Very few people can claim that.";
    return { count: all.length, rows, said: Math.round(said), right: Math.round(right), gap, say };
  }

  Object.assign(globalThis, { hunchFor, hitOf, weighHunch: weigh, weighAssumption, calibration, SURENESS: LEVELS, hunchParts: { SURE, ASSUME } });
}
