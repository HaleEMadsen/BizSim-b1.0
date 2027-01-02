// The Oracle's side of the screen: a list of what you've lately done, and what it makes of
// whichever you ask about. O opens it anywhere. It never speaks first. The most it does is put
// an exclamation mark on its button when something has gone badly.
{
  const TAGS = { barge: "You broke in", queue: "Somebody waited for you", busy: "Turned away", cold: "Snubbed", close: "Too close", bump: "A collision", meeting: "A meeting, interrupted", ignored: "Somebody spoke to you", "told-off": "Told off", easing: "A quiet favour", accused: "An accusation", leak: "It got out", apology: "An apology" };

  const SKILLS = { connect: "Getting through to people", clear: "Being clear", firm: "Holding the line" };
  const FRESH = 75; // seconds after a real conversation in which the button offers to go over it

  /** A crystal ball, in a few square pixels. */
  function ball() {
    const art = ["..bbbbb..", ".baaaaab.", "baawaaaab", "baaaaaaab", "baaaaacab", ".baaacab.", "..bbbbb..", ".gggggg..", "gggggggg."];
    const colours = { a: "#456075", b: "#2e1d17", w: "#f3e9cd", c: "#9db5b0", g: "#c79a3e" };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 9 9");
    svg.setAttribute("aria-hidden", "true");
    art.forEach((row, y) => [...row].forEach((c, x) => {
      if (!colours[c]) return;
      const dot = document.createElementNS(svg.namespaceURI, "rect");
      for (const [key, value] of Object.entries({ x, y, width: 1.03, height: 1.03, fill: colours[c] })) dot.setAttribute(key, value);
      svg.append(dot);
    }));
    return svg;
  }

  function createShrine({ button, panel, run: current, oracle, onOpen, onClose, keep }) {
    let run = null;
    let subject = null; // { kind, item }, or null for the list
    let busy = false;
    let turns = [];
    let shown = "";
    let shownMost = 18; // how far back the list goes
    const asked = { run: null, turns: [] }; // the free questions
    const label = make("span", {}, "Oracle");
    button.append(ball(), label, make("kbd", {}, "O"));
    const mark = make("strong", { hidden: true }, "!");
    button.append(mark);

    const isOpen = () => !panel.hidden;
    function close() {
      if (panel.hidden) return;
      panel.hidden = true;
      onClose();
    }
    /** Open it, at one thing if one is named: { kind, item }. */
    function open(about = null) {
      run = current();
      if (!run?.state.month) return;
      onOpen();
      subject = null;
      panel.hidden = false;
      if (about) choose(about);
      else fill();
      panel.focus();
    }

    let last = { talk: null, at: -Infinity, run: null }; // the latest conversation, and when it ended
    /** A conversation with enough in it to learn from, and not gone over yet. */
    const worth = (talk) => Boolean(talk && !talk.reading && talk.lines.filter((line) => line.by === "you").length > 1);

    /** Each frame, and cheap: is there anything that went badly? */
    function update() {
      run = current();
      const talk = run?.state.month ? run.journal.latest() : null;
      if (last.run !== run) last = { talk, at: -Infinity, run }; // a game just opened
      if (talk !== last.talk) last = { talk, at: worth(talk) ? performance.now() : -Infinity, run };
      const fresh = worth(talk) && performance.now() - last.at < FRESH * 1000;
      const text = run?.state.month ? `on${run.journal.flagged()?.id ?? ""}${fresh ? "fresh" : ""}` : "";
      if (text === shown) return;
      shown = text;
      button.hidden = !text;
      const flagged = Boolean(run?.state.month && run.journal.flagged());
      mark.hidden = !flagged;
      button.classList.toggle("flagged", flagged);
      label.textContent = fresh ? "Go over that talk" : "Oracle";
      button.classList.toggle("fresh", fresh);
      button.title = fresh ? `Go over your talk with ${talk.who?.name ?? "them"} (O)` : flagged ? "That could have gone better. Ask the Oracle (O)" : "Ask the Oracle (O)";
    }

    /** Everything there is to ask about, the latest first. */
    function subjects() {
      const entries = run.journal.entries.map((item) => ({ kind: "entry", item, m: item.m, at: item.id }));
      const work = run.finished().filter((item) => item.status === "done" && item.result).slice(-30).map((item) => ({ kind: item.kind === "parley" ? "parley" : "work", item, m: item.done, at: 0 }));
      const meetings = run.state.meetings.slice(-3).map((item) => ({ kind: "meeting", item, m: item.n * 3, at: 1e6 }));
      const crises = run.crises.state.past.map((item) => ({ kind: "crisis", item, m: item.m, at: 1e5 }));
      return [...work, ...entries, ...meetings, ...crises].map((s, n) => ({ ...s, n })).sort((a, b) => b.m - a.m || b.at - a.at || b.n - a.n);
    }
    const titleOf = ({ kind, item }) => {
      if (["work", "meeting", "parley", "crisis"].includes(kind)) return item.title;
      if (kind === "pattern") return "How you've been doing";
      if (item.kind === "incident") return `${TAGS[item.tag] ?? "Something seen"}${item.mended && item.tag !== "apology" ? ", and an apology" : ""}${item.who ?? item.to ? `: ${(item.who ?? item.to).name}` : ""}`;
      if (item.title) return item.title;
      return `${item.kind === "refused" ? "Turned away by" : "Talking to"} ${item.who.name}`;
    };
    const kindOf = ({ kind, item }) => (kind === "crisis" ? "A crisis" : kind === "parley" ? "A negotiation" : kind === "work" ? "Your work" : kind === "meeting" ? "In a meeting" : item.kind === "incident" ? "Seen in passing" : item.lines.some((line) => line.by === "you") ? `${item.lines.filter((line) => line.by === "you").length} things you said` : item.lines.length ? "Said to you" : item.minor ? "Something that happened" : "Seen in passing");
    const readingOf = ({ item }) => item.reading ?? null;

    function fill() {
      const head = make("header", {}, make("h2", {}, ball(), "The Oracle"), make("button", { type: "button", className: "close", onclick: close, "aria-label": "Leave the Oracle" }, "×"));
      if (subject) return consultation(head);
      const all = subjects();
      const flagged = run.journal.flagged();
      const nodes = [head, make("p", { className: "note" }, "It sees what anybody watching would have seen, your work and what you had to go on, and nothing of what people keep to themselves.")];
      if (flagged) nodes.push(make("section", { className: "omen" }, make("p", {}, "Something went badly. You may want to look at it while it's fresh."), make("button", { type: "button", onclick: () => choose({ kind: "entry", item: flagged }) }, titleOf({ kind: "entry", item: flagged }))));
      const talk = run.journal.latest();
      if (talk) nodes.push(make("section", { className: "omen talk" }, make("h3", {}, talk.title ?? `Your talk with ${talk.who?.name ?? "them"}`), make("p", {}, talk.reading ? "You've been over this one. It still has every word, if you want to go on." : "It's your latest conversation, and the Oracle has every word. It'll say how your lines landed, what to say instead, and where to stand firm."), make("button", { type: "button", onclick: () => choose({ kind: "entry", item: talk }) }, talk.reading ? "Look at it again" : "Go over it with me")));
      const drill = run.journal.drillFor();
      if (drill) nodes.push(make("p", { className: "drill" }, make("b", {}, "You're practicing: "), drill.drill));
      if (all.length > 2) nodes.push(make("button", { type: "button", onclick: () => choose({ kind: "pattern", item: {}, items: subjects().slice(0, 8).reverse() }) }, "How have I been doing lately?"));
      nodes.push(anything());
      nodes.push(make("h3", {}, "Or ask about one thing"));
      if (!all.length) nodes.push(make("p", {}, "Nothing yet. Talk to somebody, or hand something in, and come back."));
      nodes.push(make("ul", { className: "list" }, all.slice(0, shownMost).map((s) => make("li", {}, make("button", { type: "button", onclick: () => choose(s) },
        make("b", {}, titleOf(s)), make("small", {}, run.ledger.nameOf(s.m)), make("span", {}, kindOf(s)), s.kind === "entry" && s.item.grave ? make("i", { className: "urgent" }, "!") : readingOf(s) ? make("i", { className: "done" }, "Asked") : null)))));
      if (all.length > shownMost) nodes.push(make("button", { type: "button", onclick: () => { const at = panel.scrollTop; shownMost += 30; fill(); panel.scrollTop = at; } }, "Show older"));
      panel.replaceChildren(...nodes);
      panel.scrollTop = 0;
      return undefined;
    }

    /** A question about anything that's going on. The talk stays until another game is opened. */
    function anything() {
      if (asked.run !== run) Object.assign(asked, { run, turns: [] });
      const { turns: said } = asked;
      const log = make("div", { "aria-live": "polite" }, said.map(({ role, content }) => (role === "user" ? make("p", { className: "you" }, make("b", {}, "You: "), content) : make("blockquote", {}, paragraphs(content)))));
      const line = make("textarea", { rows: 2, maxLength: 1500, placeholder: "How do I go about this? Whom should I see? What did I miss?", "aria-label": "Ask the Oracle anything" });
      const send = make("button", { type: "submit" }, "Ask");
      const form = make("form", { async onsubmit(e) {
        e.preventDefault();
        const text = line.value.trim();
        if (!text || busy) return;
        busy = true;
        line.value = "";
        said.push({ role: "user", content: text });
        const box = make("blockquote", { className: "thinking" }, "The Oracle is looking");
        log.append(make("p", { className: "you" }, make("b", {}, "You: "), text), box);
        const { say, failed } = await oracle.counsel(run, said, ({ text: part }) => box.replaceChildren(...paragraphs(part)));
        busy = false;
        if (failed) said.pop();
        else said.push({ role: "assistant", content: say });
        box.className = "";
        box.replaceChildren(...paragraphs(say));
      } }, line, make("div", { className: "row" }, send));
      line.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
      });
      return make("section", { className: "anything" }, make("h3", {}, "Ask me anything"), log, form);
    }

    async function choose(wanted) {
      if (busy) return;
      subject = wanted;
      turns = [];
      if (wanted.kind === "entry") wanted.item.read = true;
      if (!wanted.item.reading) await consult();
      else fill();
    }

    async function consult() {
      const [asked, mine] = [subject, run];
      busy = true;
      fill();
      const reading = asked.kind === "pattern" ? await oracle.pattern(mine, asked.items) : await oracle.judge(mine, asked);
      busy = false;
      asked.item.reading = reading;
      if (mine === current()) keep();
      if (isOpen() && subject === asked) fill();
    }

    function consultation(head) {
      const { item, kind } = subject;
      const nodes = [head, make("button", { type: "button", className: "link", disabled: busy, onclick: () => { subject = null; fill(); } }, "← Ask about something else"), make("h3", {}, titleOf(subject))];
      if (kind === "entry") nodes.push(make("details", {}, make("summary", {}, "What happened"), item.near?.length ? make("p", { className: "note" }, `${item.room ? `${item.room.charAt(0).toUpperCase()}${item.room.slice(1)}. ` : ""}Others there: ${item.near.join(", ")}.`) : null, item.seen.map((text) => make("p", { className: "note" }, text)), item.lines.map((line) => make("p", { className: line.by }, make("b", {}, `${line.by === "you" ? "You" : line.name || item.who.name.split(" ")[0]}: `), line.text, line.face && make("i", {}, ` (${line.face})`)))));
      const { reading } = item;
      if (!reading) {
        nodes.push(make("p", { className: "thinking" }, "The Oracle is looking"));
        panel.replaceChildren(...nodes);
        return;
      }
      nodes.push(make("p", { className: "verdict" }, reading.verdict));
      if (reading.reading) nodes.push(make("h4", {}, "What was going on"), make("p", {}, reading.reading));
      const DID = { yes: "You did it.", partly: "You half did it.", no: "Not this time." };
      if (reading.before && DID[reading.did]) nodes.push(make("p", { className: "drill" }, make("b", {}, "You were practicing: "), `${reading.before} `, make("b", {}, DID[reading.did])));
      if (reading.moments?.length) nodes.push(make("h4", {}, "Your words, and how they landed"), ...reading.moments.map((x) => make("div", { className: `part ${x.good ? "right" : "wrong"}` }, make("b", {}, `\u201c${x.said}\u201d`), make("p", {}, x.landed), x.better && !x.good && make("p", {}, make("b", {}, "Say instead: "), `\u201c${x.better.replace(/^["\u201c]|["\u201d]$/g, "")}\u201d`))));
      if (reading.good.length) nodes.push(make("h4", {}, "What went well"), ...reading.good.map((p) => make("div", { className: "part right" }, make("b", {}, p.what), make("p", {}, p.why))));
      if (reading.awkward.length) nodes.push(make("h4", {}, "What didn't"), ...reading.awkward.map((p) => make("div", { className: "part wrong" }, make("b", {}, p.what), make("p", {}, p.why), p.instead && make("p", {}, make("b", {}, "Instead: "), p.instead))));
      if (reading.tips?.length) nodes.push(make("h4", {}, "For the next one"), ...reading.tips.map((x) => make("p", {}, make("b", {}, `${SKILLS[x.skill]}: `), x.tip)));
      if (reading.next) nodes.push(make("h4", {}, "What to do now"), make("p", {}, reading.next));
      if (reading.lesson) nodes.push(make("h4", {}, "To carry away"), make("p", {}, reading.lesson));
      if (reading.practice && !reading.note) nodes.push(make("h4", {}, "Practice this"), make("p", { className: "drill" }, reading.practice));
      if (reading.note) nodes.push(make("p", { className: "note" }, reading.note), make("button", { type: "button", onclick: () => { item.reading = null; consult(); } }, "Ask again"));
      const log = make("div", { "aria-live": "polite" });
      const line = make("input", { type: "text", maxLength: kind === "parley" || reading.talk ? 1500 : 500, placeholder: reading.talk ? "Argue, try a line out, or say \"play them\"" : kind === "parley" ? "Tell it what you were thinking, or argue" : "Ask it more", "aria-label": "Ask the Oracle more" });
      nodes.push(log, make("form", { className: "row", async onsubmit(e) {
        e.preventDefault();
        const text = line.value.trim();
        if (!text || busy) return;
        busy = true;
        line.value = "";
        turns.push({ role: "user", content: text });
        const box = make("blockquote", { className: "thinking" });
        log.append(make("p", { className: "you" }, make("b", {}, "You: "), text), box);
        const { say, failed } = await oracle.follow(run, subject, reading, turns, ({ text: part }) => box.replaceChildren(...paragraphs(part)));
        busy = false;
        if (failed) turns.pop();
        else turns.push({ role: "assistant", content: say });
        box.className = "";
        box.replaceChildren(...paragraphs(say));
      } }, line, make("button", { type: "submit" }, "Ask")));
      panel.replaceChildren(...nodes);
      panel.scrollTop = 0;
    }

    panel.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape" || (e.code === "KeyO" && !["INPUT", "TEXTAREA"].includes(e.target.tagName))) close();
    });
    button.addEventListener("click", () => (isOpen() ? close() : open()));
    return { open, close, isOpen, update, fresh: () => worth(last.talk) && performance.now() - last.at < FRESH * 1000 };
  }

  globalThis.createShrine = createShrine;
}
