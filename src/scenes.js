// The parts of the game that aren't walking about: the turn of the month, the meetings, the
// CEO's note at the end of a quarter, and the final verdict. Each fills the screen, and gives
// it back with a promise that settles when the player moves on.
{
  function createScenes({ root, portrait, effect }) {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let onKey = null;

    root.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (onKey) onKey(e);
    });

    function show(className, ...nodes) {
      root.className = className;
      root.replaceChildren(...nodes.flat().filter(Boolean));
      root.hidden = false;
      root.scrollTop = 0;
      onKey = null;
    }
    const hide = () => {
      root.hidden = true;
      root.replaceChildren();
      onKey = null;
    };
    /** A button, and a promise for when it's pressed. */
    function pressed(...labels) {
      let press;
      const done = new Promise((resolve) => (press = resolve));
      return [make("div", { className: "row" }, labels.map((label, n) => make("button", { type: "button", onclick: () => press(n) }, label))), done];
    }
    const quarterName = (n) => `Year ${Math.ceil(n / 4)}, quarter ${((n - 1) % 4) + 1}`;

    /** A new month: the date, the news, and who has come and gone. */
    async function month(run, change) {
      const work = run.open().filter((w) => w.given === change.month);
      const [row, done] = pressed(change.month === 1 ? "Get to work" : "Start the month");
      show("card", make("article", {},
        make("p", { className: "over" }, quarterName(change.quarter)), make("h2", {}, change.name),
        change.news.length ? make("section", {}, make("h3", {}, "In the papers"), change.news.map((e) => make("p", {}, make("b", {}, `${e.title}. `), e.text))) : null,
        change.departures.length ? make("section", {}, make("h3", {}, "In the office"), change.departures.map((d) => make("p", {}, `${d.name} (${d.title}) has left. ${d.successor} has the desk now.`))) : null,
        make("section", {}, make("h3", {}, "On your desk"), work.length ? make("ul", {}, work.map((w) => make("li", {}, w.title))) : make("p", {}, "Nothing new. Finish what you've got.")), row));
      root.querySelector("button").focus();
      effect("paper");
      await done;
      hide();
    }

    // ---- the meeting

    async function meeting(run, keep) {
      const plan = run.meeting();
      const big = make("div", { className: "speaker" });
      const seats = make("div", { className: "seats" });
      const name = make("b", { className: "who" });
      const words = make("p", { className: "words", "aria-live": "polite" });
      const more = make("div", { className: "more" });
      show("meeting", make("div", { className: "wall" }, make("p", { className: "over" }, plan.title), big), seats, make("div", { className: "speech" }, name, words, more));

      const face = (id) => {
        const p = run.person(id);
        name.textContent = `${p.name}, ${p.job.title}`;
        big.replaceChildren(portrait(p));
        seats.replaceChildren(...plan.present.filter((other) => other !== id).map((other) => {
          const node = portrait(run.person(other));
          node.title = run.person(other).name;
          return node;
        }));
      };
      /** One line, letter by letter, and on when the player says. */
      function line(id, text, { wait = true } = {}) {
        face(id);
        more.replaceChildren();
        words.classList.remove("thinking");
        return new Promise((resolve) => {
          let at = still ? text.length : 0;
          let timer = 0;
          const finish = () => {
            clearInterval(timer);
            at = text.length;
            words.textContent = text;
            if (!wait) resolve();
            else {
              const next = make("button", { type: "button", className: "next", onclick: go }, "▼");
              next.setAttribute("aria-label", "Next");
              more.replaceChildren(next);
              next.focus();
            }
          };
          const go = () => {
            if (at < text.length) return finish();
            onKey = null;
            resolve();
          };
          onKey = (e) => {
            if (!["Enter", "NumpadEnter", "Space"].includes(e.code)) return;
            e.preventDefault();
            if (!e.repeat) go();
          };
          words.parentNode.onclick = () => (at < text.length ? finish() : null);
          words.textContent = "";
          root.focus();
          if (still) finish();
          else timer = setInterval(() => {
            at += 2;
            words.textContent = text.slice(0, at);
            if (at >= text.length) finish();
          }, 28);
        });
      }
      const ponder = (id) => {
        face(id);
        big.firstChild.classList.add("pondering");
        words.textContent = "";
        words.classList.add("thinking");
        more.replaceChildren();
        onKey = null;
      };

      effect("door");
      for (const { who, text } of plan.lines) await line(who, text);
      for (let asked = 0; asked < 2; asked++) {
        await line(run.boss.id, asked ? "Anything else?" : "Before we finish: does anybody have a question?", { wait: false });
        onKey = null;
        const wanted = await new Promise((resolve) => {
          const box = make("input", { type: "text", maxLength: 300, placeholder: "Your question", "aria-label": "Your question" });
          const to = make("select", { "aria-label": "Whom to ask" }, plan.present.map((id) => make("option", { value: id }, `${run.person(id).name}, ${run.person(id).job.title}`)));
          more.replaceChildren(make("form", { className: "row", onsubmit: (e) => { e.preventDefault(); if (box.value.trim()) resolve({ id: Number(to.value), text: box.value.trim() }); } }, to, box, make("button", { type: "submit" }, "Ask"), make("button", { type: "button", onclick: () => resolve(null) }, "No questions")));
          box.focus();
        });
        if (!wanted) break;
        ponder(wanted.id);
        const { say } = await run.question(plan, wanted.id, wanted.text);
        await line(wanted.id, say);
      }
      const { question } = plan;
      await line(question.by, `${question.by === run.boss.id ? "And you, at the end of the table." : "I'd like to hear from the apprentice."} ${question.text}`, { wait: false });
      onKey = null;
      const answer = await new Promise((resolve) => {
        const box = make("textarea", { rows: 3, maxLength: 900, placeholder: "Everyone's looking at you. Enter says it", "aria-label": "Your answer", onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (box.value.trim()) resolve(box.value.trim()); } } });
        more.replaceChildren(box, make("div", { className: "row" }, make("button", { type: "button", onclick: () => box.value.trim() && resolve(box.value.trim()) }, "Say it"), make("button", { type: "button", onclick: () => resolve("") }, "Say nothing")));
        box.focus();
      });
      ponder(question.by);
      const result = await run.speak(plan, answer);
      keep();
      await line(question.by, result.reaction);
      const [row, done] = pressed("Leave the room");
      show("card", make("article", {}, make("p", { className: "over" }, plan.title), make("h2", {}, "On the way out"), make("div", { className: `mark ${result.score >= 65 ? "good" : result.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(Math.round(result.score))), make("span", {}, result.silent ? "You said nothing" : "Your answer")),
        make("h3", {}, "What they were after"), make("p", {}, result.ceo), result.better ? make("p", {}, make("b", {}, "To improve: "), result.better) : null, row));
      root.querySelector("button").focus();
      await done;
    }

    /** While the CEO writes. */
    function writing(run, text) {
      show("card", make("article", { className: "waiting" }, make("div", { className: "speaker" }, Object.assign(portrait(run.boss), {})), make("p", { className: "thinking" }, text)));
      root.querySelector(".face").classList.add("pondering");
    }

    /** The quarter's reckoning: the note, the yearly review, a promotion or a warning. */
    async function quarter(run, words) {
      const { review, promotion, warning } = words;
      const q = run.ledger.quarter(words.n);
      const [row, done] = pressed(words.fired ? "Clear your desk" : run.last() ? "Hear the verdict" : "On to the next quarter");
      const before = run.career.state.trail.at(-2);
      const tile = (label, value, note) => make("div", {}, make("small", {}, label), make("b", {}, value), note ? make("small", {}, note) : null);
      const moved = before ? words.average - before.average : 0;
      show("card", make("article", {},
        make("p", { className: "over" }, quarterName(words.n)), make("h2", {}, promotion ? `Promoted: ${promotion.title}` : warning ? "A formal warning" : words.fired ? "You're fired" : review ? `Your review, year ${words.n / 4}` : "A note from the CEO"),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), ...paragraphs(words.note)),
        make("div", { className: "tiles" }, tile("Your average", words.done ? String(words.average) : "Nothing handed in", moved ? `${moved > 0 ? "+" : "\u2212"}${Math.abs(moved)} on last quarter` : ""), tile("Handed in", `${words.done} of ${words.done + words.skipped}`), tile("Company revenue", dollars(q.revenue), `${q.revenue >= q.budget ? "+" : "\u2212"}${percent(Math.abs(q.revenue / q.budget - 1), 1)} on budget`), tile("Net result", dollars(q.net))),
        review ? make("section", { className: "review" }, make("h3", {}, review.overall), make("p", {}, review.summary), make("h4", {}, "What you do well"), make("ul", {}, review.strengths.map((x) => make("li", {}, x))), make("h4", {}, "What to work on"), make("ul", {}, review.improve.map((x) => make("li", {}, x))), make("h4", {}, "With people"), make("p", {}, review.people), review.voices.map((v) => make("blockquote", {}, make("p", {}, v.say), make("footer", {}, `${v.name}, ${v.title}`))), make("h4", {}, "For next year"), make("p", {}, review.goal)) : null, row));
      root.querySelector(".row button").focus({ preventScroll: true });
      effect(promotion ? "hello" : "paper");
      await done;
      hide();
    }

    // ---- the verdict

    function bars(list) {
      return make("div", { className: "bars" }, list.map(([name, value, note]) => make("div", {}, make("span", {}, name), make("i", {}, make("b", { style: `width:${value}%` })), make("strong", {}, String(value)), make("small", {}, note ?? ""))));
    }
    const label = (n) => `Y${Math.ceil(n / 4)}Q${((n - 1) % 4) + 1}`;

    async function verdict(run, { data: d, words, epilogue }, earlier = []) {
      const closed = Math.min(20, run.books.closed || Math.floor(run.state.month / 3) || 0);
      const quarters = Array.from({ length: run.state.phase === "over" ? 20 : closed }, (_, k) => run.ledger.quarter(k + 1));
      const [row, done] = pressed("Play again");
      const stories = run.finished().filter((w) => w.kind === "story");
      const LABEL = { real: "This happened.", inferred: "Read between the lines of the filings.", invented: "Made up, to teach something." };
      const tiles = [
        ["Average mark", `${d.average}`], ["Handed in", String(d.done)], ["Never handed in", String(d.skipped)],
        d.sums && ["Sums right", `${d.sums.right}%`], d.choices && ["Choices", `${d.choices.right}%`], d.writing !== null && ["Reasoning", String(d.writing)],
        d.surprises.count && ["Against the clock", String(d.surprises.average)], d.meetings.count && ["In meetings", String(d.meetings.average)], ["Asked around on", `${d.asked} jobs`], ["Terms met", String(d.terms)],
      ].filter(Boolean);
      show("verdict", make("article", {},
        make("p", { className: "over" }, d.fired ? "How it ended" : "Five years later"), make("h1", {}, d.rank),
        make("p", { className: "lead" }, `${d.title}. ${d.meaning}`),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), ...paragraphs(words.letter), words.pattern ? make("p", {}, words.pattern) : null),
        make("section", {}, make("h2", {}, "Your five years"), make("div", { className: "tiles" }, tiles.map(([name, value]) => make("div", {}, make("small", {}, name), make("b", {}, value)))),
          d.trail.length > 1 ? make("div", { className: "charts" },
            dataChart(d.trail.map((t) => [label(t.n), t.average, `${t.done} handed in`]), { title: "Your average mark, quarter by quarter", range: [0, 100], format: (v) => String(Math.round(v)) }),
            dataChart(d.trail.map((t) => [label(t.n), t.trust]), { title: "How far the CEO trusted you", range: [0, 100], format: (v) => String(Math.round(v)), mark: d.promotions.map((p) => ({ at: d.trail.findIndex((t) => t.n === p.n), text: "Promoted" })).filter((p) => p.at >= 0) })) : null,
          make("p", { className: "note" }, "Trust follows the work, some way behind. It's the same everywhere."),
          make("h3", {}, "By subject"), bars(d.skills.filter((s) => s.count).map((s) => [s.name, s.average, `${s.count}${s.change === null ? "" : `, ${s.change >= 0 ? "+" : "\u2212"}${Math.abs(s.change)} from early to late`}`]))),
        make("section", { className: "two" }, make("div", {}, make("h2", {}, "To work on: the business"), make("ul", {}, words.technical.map((x) => make("li", {}, x)))), make("div", {}, make("h2", {}, "To work on: people"), make("ul", {}, words.personal.map((x) => make("li", {}, x))))),
        words.next.length ? make("section", {}, make("h2", {}, "In real life, this month"), make("ol", {}, words.next.map((x) => make("li", {}, x)))) : null,
        d.moments.length ? make("section", {}, make("h2", {}, "Moments"), make("ul", { className: "moments" }, d.moments.slice(-18).map((x) => make("li", { className: x.kind }, make("small", {}, quarterName(x.n)), ` ${x.text}`)))) : null,
        d.best.length ? make("section", { className: "two" }, make("div", {}, make("h2", {}, "Your best work"), make("ol", {}, d.best.map((r) => make("li", {}, `${r.title}: ${Math.round(r.score)}`)))), make("div", {}, make("h2", {}, "Your worst"), make("ol", {}, d.worst.map((r) => make("li", {}, `${r.title}: ${Math.round(r.score)}`))))) : null,
        make("section", {}, make("h2", {}, "What they say about you"), make("div", { className: "voices" }, d.voices.map((v) => make("blockquote", {}, faceBadge(run, portrait, v.id), make("p", {}, v.say))))),
        make("section", { className: "reveal" }, make("p", { className: "over" }, "Where you really were"), make("h1", {}, epilogue.name), make("p", { className: "lead" }, `${epilogue.outcome} ${epilogue.years}.`), make("p", {}, epilogue.text),
          make("h3", {}, "Why"), make("ul", {}, epilogue.why.map((x) => make("li", {}, x))), make("h3", {}, "How much was luck"), make("p", {}, epilogue.luck),
          quarters.length > 1 ? make("div", { className: "charts" }, dataChart(quarters.map((q) => [label(q.n), q.revenue]), { title: "Revenue each quarter", kind: "bar", format: moneyShort }), dataChart(quarters.map((q) => [label(q.n), q.net]), { title: "Net result", kind: "bar", format: moneyShort })) : null,
          stories.length ? make("details", {}, make("summary", {}, "The big decisions, and which of them were real"), stories.map((w) => { const s = run.stories[w.id]; return make("div", { className: "part" }, make("b", {}, `${quarterName(w.id + 1)}: ${w.title}`), make("p", {}, `${LABEL[s.basis] ?? ""}${s.later ? ` ${s.later[1]}` : ""}`)); })) : null,
          make("p", { className: "note" }, `${epilogue.sources} The people, the conversations and most of the assignments are invented. The company went the way it did whatever you answered: only your own story was yours to change.`)),
        earlier.length ? make("section", {}, make("h2", {}, "Earlier careers"), dataTable([["Company", "Ended as", "Months", "Average"], ...earlier.slice(-6).reverse().map((r) => [EPILOGUE[r.history]?.name ?? "", r.rank, String(r.months), String(r.average)])])) : null,
        row));
      root.focus();
      await done;
    }

    return { month, meeting, quarter, writing, verdict, hide, key: (e) => onKey?.(e), isOpen: () => !root.hidden };
  }

  globalThis.createScenes = createScenes;
}
