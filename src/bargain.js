// The pages of a negotiation on the computer: the plan beforehand, telling the CEO afterwards,
// and then the opened envelope, with everything the other side was keeping back.
{
  const FIELDS = [
    ["target", "What do you want to walk out with?", "A figure, and why it's fair"],
    ["fallback", "What will you do if there's no deal?", "Decide it now, so that nobody can frighten you with it later"],
    ["guess", "What might they really be after?", "Besides the figure"],
  ];

  /** `onTalks(key, practice)` goes into the room. `onOracle(about)` asks for a debrief. */
  function createBargain({ run: current, portrait, put, show, keep, onTalks, onOracle, badge }) {
    const words = (score) => (score >= 85 ? "Excellent" : score >= 65 ? "Good" : score >= 42 ? "Fair" : "Poor");
    const face = (run, talks) => {
      const them = run.parley.personOf(talks);
      return make("div", { className: "badge" }, portrait(them), make("div", {}, make("b", {}, talks.who.name), make("span", {}, [talks.who.title, talks.firm].filter(Boolean).join(", "))));
    };

    function trades(kase, env) {
      return make("section", {}, make("h3", {}, "What else you could put in"), make("p", { className: "note" }, kase.own ? "What each would be worth to you, by your own reckoning. What it's worth to the " + current().ceo.job + ", you'd have to find out." : "Finance has put a cost on each, and it counts against your limit. What it's worth to them, nobody here knows."),
        dataTable([["", kase.own ? "What it costs you" : "What it costs us"], ...env.trades.map((t) => [t.label, figureOf(t.cost)])]));
    }

    const plan = (prep, save, practice) => make("fieldset", { className: "plan" }, make("legend", {}, "Your plan"), make("p", { className: "note" }, practice ? "Only for you." : "Only for you, and for the Oracle afterwards. People who have decided beforehand give away less."),
      FIELDS.map(([id, label, hint]) => make("label", {}, make("span", {}, label), make("textarea", { rows: 2, maxLength: 400, value: prep[id], placeholder: hint, oninput: (e) => { prep[id] = e.target.value; save(); } }))));

    /** Before: who, how far, what else, and what you mean to do. */
    function before(run, item, back) {
      const kase = caseOf(item.id);
      const { talks } = item;
      const known = [...new Set(kase.clues.map(([title]) => run.holder(title)).filter((p) => p && p !== run.parley.personOf(talks)))];
      put(back, make("h2", {}, item.title), make("p", { className: "note" }, `A negotiation · due this month${item.critical > 2 ? ` · The ${current().ceo.job} says that this one matters` : ""}`),
        make("section", { className: "brief" }, badge(run, portrait, run.boss.id), ...paragraphs(talks.brief)));
      if (!kase.own) put(make("h3", {}, "Across the table"), face(run, talks));
      put(make("p", {}, make("b", {}, "If there's no deal: "), kase.ours), trades(kase, talks.env));
      if (known.length) put(make("p", {}, make("b", {}, "Who might know something: "), known.map((p) => `${p.name} (${p.job.title})`).join(" and "), ". Ask them before you sit down."));
      if (item.notes.length) put(make("section", { className: "heard" }, make("h3", {}, "What people told you"), item.notes.map((note) => make("blockquote", {}, make("p", {}, note.say), make("footer", {}, `${note.name}, ${note.title}`)))));
      if (!talks.sit) put(plan(talks.prep, () => keep(true)));
      put(make("div", { className: "row" }, make("button", { type: "button", onclick: () => onTalks(item.key, false) }, talks.sit ? "Go back in" : "Go in"), kase.own && !talks.sit ? make("span", { className: "note" }, "Or leave it. If you haven't gone in by the end of the month, you've accepted the letter.") : null));
    }

    /** Between the talks and the mark: the CEO wants to hear it from you. */
    function telling(run, item, back) {
      const { talks } = item;
      const r = reckonTalks(talks.sit, { asked: item.notes.length });
      const box = make("textarea", { id: "account", rows: 6, maxLength: 2500, value: item.draft?.text ?? "", oninput: (e) => { (item.draft ??= {}).text = e.target.value; keep(true); } });
      const status = make("p", { className: "alert", hidden: true, role: "status" });
      const form = make("form", { async onsubmit(e) {
        e.preventDefault();
        if (box.value.trim().length < 4) {
          status.hidden = false;
          status.textContent = "Say something. Silence would be taken for an answer.";
          return;
        }
        for (const field of form.elements) field.disabled = true;
        status.hidden = false;
        status.className = "alert thinking";
        status.textContent = `${run.boss.first} is listening`;
        await run.parley.account(item.key, box.value.trim());
        delete item.draft;
        keep();
        show("work", item.key);
      } }, make("fieldset", {}, make("legend", {}, make("label", { htmlFor: "account" }, `Tell ${run.boss.first} how it went, and why`)), box, make("small", {}, "What you were after, what they really needed, what you gave for what, and what you'd do differently. A bad result that you can explain costs you much less.")), status, make("div", { className: "row" }, make("button", { type: "submit" }, "Tell them")));
      put(back, make("h2", {}, item.title), make("p", { className: "lead" }, run.parley.yourLine(item, r)), said(run, item), form);
    }

    function said(run, item) {
      const kase = caseOf(item.id);
      const { env, sit } = item.talks;
      const deal = (d) => tableParts.describe(kase, env, d);
      return make("details", { className: "said" }, make("summary", {}, "Everything that was said"), sit.lines.map((l) => make("p", { className: l.by }, make("b", {}, `${l.by === "you" ? "You" : item.talks.who.name.split(" ")[0]}: `), l.text || (l.took ? "Agreed." : l.left ? "(You got up and left.)" : ""), l.by === "you" && l.offer ? make("i", {}, ` [${l.took ? "Took" : l.final ? "Final offer" : "Offer"}: ${deal(l.offer)}]`) : l.ask ? make("i", {}, ` [Asking: ${deal(l.ask)}]`) : "")));
    }

    /** What they knew all along. */
    function envelope(item) {
      const kase = caseOf(item.id);
      const { env, sit, prep, result: r } = item.talks;
      const deal = (d) => tableParts.describe(kase, env, d);
      const wanted = kase.trades.find((t) => t.id === env.wants);
      const rows = [["", "Figure"], [kase.own ? "What the letter said" : `The ${current().ceo.job}'s limit`, figureOf(env.limit)], ["The first thing they asked for", figureOf(env.first)], ["The furthest they'd have gone, on the figure alone", figureOf(env.reserve)]];
      if (r.deal) rows.push(["Where you settled", figureOf(r.deal.price)]);
      const used = env.bluffs.filter((_, n) => sit.bluffed.includes(n));
      return make("section", { className: "envelope" }, make("h3", {}, "The envelope, opened"), dataTable(rows),
        make("p", {}, make("b", {}, "What they really wanted: "), `${wanted.label}. "${wanted.plain}"`, prep.guess ? make("span", {}, ` You had guessed: "${prep.guess}"`) : ""),
        make("p", {}, make("b", {}, "If there had been no deal: "), env.fallback),
        used.length ? make("p", {}, make("b", {}, "What wasn't true: "), used.map((b) => `"${b.say}" ${b.so}`).join(" ")) : null,
        make("p", {}, make("b", {}, r.possible ? "The best deal there was: " : "Was there a deal to be had? "), r.possible ? `${deal(bestDeal(env))}.${r.deal ? (r.broke ? " Yours went past the limit." : r.left >= env.step ? ` That's ${figureOf(r.left)} better for ${kase.own ? "you" : "us"} than what you got.` : " And you got it, near enough.") : ""}` : "No. Not within the limit, whatever you'd said."),
        make("details", {}, make("summary", {}, "What each thing was worth to them"), dataTable([["", kase.own ? "Cost you" : "Cost us", "Worth to them"], ...env.trades.map((t) => [t.label, figureOf(t.cost), figureOf(t.worth)])])));
    }

    /** The Oracle's part. What you were thinking goes in with it. */
    function debrief(run, item) {
      const { talks } = item;
      const asked = Boolean(item.reading);
      return make("section", { className: "debrief" }, make("h3", {}, "Go through it with the Oracle"), asked ? null : make("label", {}, make("span", {}, "What were you thinking? Leave it empty if you'd rather hear first."), make("textarea", { rows: 3, maxLength: 2500, value: talks.thoughts ?? "", placeholder: "Why you opened where you did, when you felt cornered, what you nearly said", oninput: (e) => { talks.thoughts = e.target.value; keep(true); } })),
        make("button", { type: "button", onclick: () => onOracle({ kind: "parley", item }) }, asked ? "Read it again, or ask more" : "Debrief"));
    }

    function points(r) {
      return make("div", { className: "parts" }, r.points.map((p) => make("div", { className: `part ${p.good ? "right" : "wrong"}` }, make("b", {}, p.what), make("p", {}, p.why), p.instead ? make("p", {}, make("b", {}, "Instead: "), p.instead) : "")));
    }

    function after(run, item, back) {
      const { result, talks } = item;
      const kase = caseOf(item.id);
      const w = result.written;
      put(back, make("h2", {}, item.title), make("div", { className: `mark ${words(result.score).toLowerCase()}` }, make("strong", {}, String(result.score)), make("span", {}, words(result.score))),
        make("p", { className: "lead" }, result.line), twoThings(takeaway({ written: w })),
        make("section", { className: "brief" }, badge(run, portrait, run.boss.id), make("p", {}, result.reaction), w.remark && make("p", {}, w.remark)),
        make("p", { className: "note" }, `Out of 100: the result ${talks.result.outcome}, how you went about it ${talks.result.conduct}, your account of it ${w.score}.${result.eased ? " You prepared, kept your manners and could explain it, so the result counts against you less." : ""}`),
        envelope(item), make("h3", {}, "How you went about it"), points(talks.result), debrief(run, item), said(run, item));
      if (item.answer.text) put(make("section", {}, make("h3", {}, `What you told the ${current().ceo.job}`), make("blockquote", {}, ...paragraphs(item.answer.text))));
      put(make("section", { className: "view" }, make("h3", {}, "What I think"), ...paragraphs(kase.lesson)));
      if (result.terms?.length) put(make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, result.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term] ?? "")]))));
      if (w.by === "skim") put(make("p", { className: "note" }, "Your account was only checked for key points, because the game couldn't reach Claude."));
      const box = make("section", { className: "rematch" }, make("h3", {}, "Again, for practice"), make("p", {}, "The same person and the same quarrel, with new figures and a new secret. It counts for nothing, and nobody hears of it."), make("button", { type: "button", onclick: () => onTalks(item.key, true) }, "Have another go"));
      const last = item.practice;
      if (last?.talks.sit?.over) {
        run.parley.practised(item.key);
        const { result: r } = last.talks;
        box.append(make("h4", {}, "Your last rehearsal"), make("p", {}, `${r.deal ? `You agreed ${tableParts.describe(kase, last.talks.env, r.deal)}. ` : "There was no deal. "}Out of 100: the result ${r.outcome}, how you went about it ${r.conduct}.`), envelope(last), points(r), debrief(run, last), said(run, last));
      }
      put(box);
    }

    /** The page for a negotiation, whatever state it's in. */
    function page(item) {
      const run = current();
      run.parley.seat(item);
      const back = make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work");
      if (item.status === "done") after(run, item, back);
      else if (item.status !== "open") put(back, make("h2", {}, item.title), make("p", {}, caseOf(item.id).own ? "You signed the letter as it was." : item.excused ? "They were gone before you could sit down." : "You never went. They noticed."));
      else if (item.talks.sit?.over) telling(run, item, back);
      else before(run, item, back);
    }
    return { page };
  }

  globalThis.createBargain = createBargain;
}
