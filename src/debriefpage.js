// Two parts of the last page: the sealed file, and the Oracle, who'll now talk about anything at all.
// What's asked and answered is kept with the career, for as long as the career is.
{
  const KEPT = 40; // things said, by either side
  const SHORT = { competence: "Able", integrity: "Honest", conscientiousness: "Orderly", agreeableness: "Agreeable", neuroticism: "Nervous", openness: "Open", extraversion: "Outgoing", gossip: "Gossip", beauty: "Looks" };

  function createDebriefPage({ oracle, keep }) {
    const { TRAITS, signed } = debriefParts;

    /** Everything that was hidden and has no other place on the page. */
    function secrets(run, file) {
      const groups = file.groups.filter((group) => !group.shown);
      const by = [...file.people].sort((a, b) => b.rank - a.rank || a.id - b.id);
      return make("section", { className: "sealed" }, make("h2", {}, "The sealed file"), make("p", {}, "Everything that the game kept from you while you were playing. Open what you like."),
        groups.map((group) => make("details", {}, make("summary", {}, `${group.title} (${group.items.length})`), group.note ? make("p", { className: "note" }, group.note) : null,
          group.items.map((x) => make("div", { className: "part" }, make("b", {}, x.head), x.tag ? make("small", {}, ` ${x.tag}`) : null, make("p", {}, x.text))))),
        make("details", {}, make("summary", {}, `Everybody, by the numbers (${by.length})`), make("p", { className: "note" }, "Traits run from 1 to 100, and 50 is ordinary. Politics runs from 1, progressive, to 100, conservative. \u201cOf you\u201d is what they thought of you, from \u2212100 to 100."),
          dataTable([["Who", "Job", "Of you", ...TRAITS.map((trait) => SHORT[trait]), "Politics"], ...by.map((p) => [p.name, p.title, signed(p.regard), ...TRAITS.map((trait) => String(p.traits[trait])), String(p.politics)])], { className: "wide" })),
        make("details", {}, make("summary", {}, "Who was on whose side"), make("p", { className: "note" }, "Friendship goes both ways here. Enmity doesn't: the other one often had no idea."),
          dataTable([["Who", "Friends", "Saw as enemies", "Seen as an enemy by"], ...by.map((p) => [p.name, ...[p.allies, p.enemies, p.against].map((names) => names.join(", ") || "\u2013")])])));
    }

    /** Things worth asking, for whoever doesn't know where to begin. */
    const starters = (run, d) => [
      "What was my worst mistake, and what should I have done?", `What did ${run.boss.first} really think of me?`, "Who was working against me, and what did I miss?",
      ...(d.done ? ["Which habit of mine would cost me most in a real job?"] : []), "How was the real company different from what I thought I was seeing?",
    ];

    function questions(run, verdict, file) {
      const talk = (run.state.debrief ??= []);
      let busy = false;
      const log = make("div", { "aria-live": "polite" });
      const mine = (text) => make("p", { className: "mine" }, make("b", {}, "You: "), text);
      for (const turn of talk) log.append(turn.role === "user" ? mine(turn.content) : make("blockquote", {}, ...paragraphs(turn.content)));

      async function put(text) {
        if (!text || busy) return;
        busy = true;
        go.disabled = true;
        line.value = "";
        const box = make("blockquote", { className: "thinking" }, "The Oracle is thinking");
        log.append(mine(text), box);
        const turns = [...talk, { role: "user", content: text }];
        const { say, failed } = await oracle.debrief(run, { ...verdict, file }, turns, ({ text: part }) => {
          box.className = "";
          box.replaceChildren(...paragraphs(part));
        });
        box.className = "";
        box.replaceChildren(...paragraphs(say));
        busy = false;
        go.disabled = false;
        // What failed isn't kept, so the question can simply be asked again.
        if (failed) return void (line.value ||= text);
        talk.push(turns.at(-1), { role: "assistant", content: say });
        talk.splice(0, Math.max(0, talk.length - KEPT));
        keep();
      }

      const line = make("input", { type: "text", maxLength: 800, placeholder: "Ask about anything that happened, or argue", "aria-label": "Ask the Oracle about your career" });
      const go = make("button", { type: "submit" }, "Ask");
      return make("section", { className: "asking" }, make("h2", {}, "Ask the Oracle"),
        make("p", {}, "It's over, so it no longer has to hold its tongue. It has read the sealed file, everything you handed in, and what became of the real company."),
        make("div", { className: "ways" }, starters(run, verdict.data).map((text) => make("button", { type: "button", onclick: () => put(text) }, text))),
        log, make("form", { className: "row", onsubmit: (e) => { e.preventDefault(); put(line.value.trim()); } }, line, go));
    }

    return { secrets, questions };
  }

  globalThis.createDebriefPage = createDebriefPage;
}
