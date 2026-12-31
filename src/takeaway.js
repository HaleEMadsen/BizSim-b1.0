// What to keep doing and what to change, in one line each, for anything that has been marked.
// Claude's own words come first. Without them it's the best and the worst of what was marked.
// Everything else there is to say goes below, for whoever wants it.
{
  /** The first sentence or two, and no more than `most` characters. */
  function brief(text, most = 170) {
    const sentences = String(text ?? "").trim().split(/(?<=[.!?]["\u201d']?)\s+/);
    let out = "";
    for (const sentence of sentences) {
      if (out && `${out} ${sentence}`.length > most) break;
      out = out ? `${out} ${sentence}` : sentence;
    }
    return out;
  }
  const lower = (text) => (/^[A-Z][a-z']* /.test(text) ? text[0].toLowerCase() + text.slice(1) : text);
  const named = (part) => (part.kind === "pick" ? "your choice" : `"${(part.label ?? part.note ?? "the exercise").replace(/[.?]$/, "")}"`);

  /** `sealed` work may still be tried again, so nothing here may give an answer away. */
  function takeaway({ parts = [], written = {}, legwork = 0, hunch = null } = {}, { sealed = false } = {}) {
    const sorted = parts.slice().sort((a, b) => b.score - a.score);
    const [best, worst] = [sorted[0], sorted.at(-1)];
    const found = written.found ?? [];
    const [had, missed] = [found.find((f) => f.ok), found.find((f) => !f.ok)];
    const keep = written.strong
      || (best?.score > 0.9 ? (best.kind === "pick" ? "You chose well." : `You got ${named(best)} right.`) : "")
      || (had && `You thought of this: ${lower(had.label)}.`)
      || (legwork ? "You went and asked before you answered." : "")
      || (parts.length || found.length ? "You handed it in. That's more than some do." : "");
    const wrong = worst && worst.score < 0.9 ? worst : null;
    const fix = written.better
      || (wrong && (sealed ? `Go back over ${named(wrong)}.` : wrong.kind === "pick" ? brief(wrong.why) : /^left blank/i.test(wrong.note ?? "") ? `Don't leave ${named(wrong)} blank. A rough figure beats none.` : `Go back over ${named(wrong)}. ${brief(wrong.kind === "calc" ? wrong.note : "", 120)}`.trim()))
      || (missed && `Say something next time about this: ${lower(missed.label)}.`)
      || (hunch?.points < 0 ? brief(hunch.say) : "")
      || (keep ? "Nothing worth your time. Do it again next month." : "");
    return { keep: brief(keep), fix: brief(fix, 200) };
  }

  /** The same for a question against the clock. */
  function urgently({ given, right, asked, late, why, clues = [] }) {
    const got = given === right;
    return {
      keep: got && asked ? `You asked ${asked === 1 ? "somebody" : `${asked} people`}, and then you made up your mind.` : got ? "You got to the bottom of it." : asked ? "You went and asked. That was the right instinct." : late ? "" : "You were in time.",
      fix: !got ? brief(why) || "Find out what would tell one answer from the other before you choose." : !asked ? `You were right by luck. Ask next time: the ${clues[0]?.[0] ?? "right person"} knew.` : late ? "Report while it still helps, even if you're only fairly sure." : "Nothing. Be this quick again.",
    };
  }

  /** The two lines on a page. */
  const twoThings = ({ keep, fix }) => (keep || fix ? make("dl", { className: "two" }, ...(keep ? [make("dt", {}, "Keep"), make("dd", {}, keep)] : []), ...(fix ? [make("dt", {}, "Fix"), make("dd", {}, fix)] : [])) : null);

  Object.assign(globalThis, { takeaway, urgently, twoThings, briefly: brief });
}
