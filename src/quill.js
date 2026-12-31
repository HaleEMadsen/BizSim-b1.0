// Quill's page on the computer: threads of talk, newest at the bottom, kept with the career. The
// player can begin a new one, go back to an old one, or throw one away. Pictures are shown while
// the game is open and not kept.
{
  const THREADS = 12;
  const KEPT = 30; // messages in each
  const hello = (run) => `I'm Quill. I know the org chart, how a subscription business makes its money, and a fair amount about why sensible people do foolish things. I know nothing of what goes on in here until you tell me or show me. ${run.finance ? `Ask me what anything means and why anybody cares, and I'll go on for as long as you like. The sums are yours. ${run.boss.first} had a word with me.` : "Ask, and I'll give you the reason along with the answer."}`;

  // Something to press for whoever is looking at an empty page.
  const OPENERS = ["How does a business like this one make its money?", "What do I say in a meeting when I don't know the answer?", "How do I tell my boss that I was wrong?"];
  const ABOUT_WORK = ["What is this asking me to do, in plain words?", "Why would anybody in a business do this?", "Where should I start?"];

  /** The threads themselves, over plain data in the saved game. */
  function createThreads(state) {
    state.next ??= 1;
    state.list ??= [];
    state.on ??= null;
    const find = (id) => state.list.find((t) => t.id === id) ?? null;
    const current = () => find(state.on);
    /** An empty thread is only kept once something has been said in it. */
    const begin = () => void (state.on = null);
    function add(entries, m, id = state.on) {
      let thread = find(id);
      if (!thread) {
        const words = entries[0].text.replace(/\s+/g, " ").trim() || "A picture";
        thread = { id: state.next++, title: words.length > 44 ? `${words.slice(0, 43).trimEnd()}…` : words, m, said: [] };
        state.list.push(thread);
        state.on = thread.id;
      }
      thread.m = m;
      thread.said.push(...entries.map(({ who, text, failed }) => ({ who, text: text.slice(0, 4000), ...(failed ? { failed: true } : {}) })));
      thread.said.splice(0, Math.max(0, thread.said.length - KEPT));
      // The latest used goes last, and the oldest falls off.
      state.list = [...state.list.filter((t) => t !== thread), thread].slice(-THREADS);
      return thread;
    }
    function remove(id) {
      state.list = state.list.filter((t) => t.id !== id);
      if (state.on === id) state.on = null;
    }
    return { list: () => state.list.slice().reverse(), current, begin, add, remove, find, choose: (id) => (state.on = find(id) ? id : null) };
  }

  /**
   * `put` adds to the page: see desk.js. `redraw(about)` draws it
   * again, and `showing()` is what page() returned if it's still on the screen.
   */
  function createQuillPage({ run: current, helper, put, keep, redraw, showing, toWork }) {
    let level = "basic";
    let sure = false; // whether they've been asked if they mean it
    const waiting = new Map(); // answers on their way, by thread, so that turning the page loses nothing
    const pictures = new Map(); // by message: { blob, url }, for as long as the game is open
    const sheets = new Map(); // and a piece of finance work that they let it see

    /** The thread as Claude has it: what was said, and what came with it. An answer that never came isn't in it. */
    function turnsOf(said) {
      const list = [];
      for (const entry of said) {
        if (entry.failed) list.pop(); // nor the question
        else if (entry.who === "quill-says") list.push({ role: "assistant", content: entry.text });
        else list.push({ role: "user", content: `${entry.text || "What do you make of this?"}${sheets.has(entry) ? `\n\n[They let you see their work as it stood then.]\n${sheets.get(entry)}` : ""}`, images: (pictures.get(entry) ?? []).map((item) => item.blob) });
      }
      return list;
    }

    /** `about` is work that goes along with the next question: { key, title, text }. */
    function page(about = null) {
      const run = current();
      const threads = createThreads((run.state.quill ??= {}));
      const thread = threads.current();
      const said = thread?.said ?? [];
      const log = make("div", { className: "log", tabIndex: 0, "aria-live": "polite", "aria-label": "What you and Quill have said" });
      const picture = (url) => make("img", { src: url, alt: "The picture you showed Quill", onload: () => bottom() });
      const say = (who, text, urls = []) => log.appendChild(make("div", { className: who }, ...urls.map(picture), ...(text ? paragraphs(text) : [])));
      const bottom = () => (log.scrollTop = log.scrollHeight);
      if (!said.length && !about) say("quill-says", hello(run));
      for (const entry of said) say(entry.who, entry.text, (pictures.get(entry) ?? []).map((item) => item.url));

      const go = (what) => () => {
        sure = false;
        what();
        keep();
        redraw(about);
      };
      // The threads down the side, and this one's name along the top.
      const old = threads.list();
      const side = make("nav", { className: "threads", "aria-label": "Threads" },
        make("button", { type: "button", className: "fresh", disabled: !thread, onclick: go(() => threads.begin()) }, "+ New thread"),
        old.length ? make("ul", {}, old.map((t) => make("li", {}, make("button", { type: "button", className: t === thread ? "on" : "", "aria-current": t === thread ? "true" : null, onclick: go(() => threads.choose(t.id)) }, make("span", {}, t.title), make("small", {}, run.ledger.nameOf(Math.max(1, t.m))))))) : make("p", { className: "note" }, "What you ask is kept here."));
      const top = make("header", {}, make("h2", {}, thread?.title ?? "New thread"));
      if (thread && !sure) top.append(make("button", { type: "button", onclick: () => { sure = true; redraw(about); } }, "Delete"));
      if (thread && sure) top.append(make("button", { type: "button", className: "sure", onclick: go(() => threads.remove(thread.id)) }, "Delete it for good"), make("button", { type: "button", onclick: go(() => {}) }, "Keep it"));
      const openers = !said.length && make("div", { className: "openers" }, (about ? ABOUT_WORK : OPENERS).map((text) => make("button", { type: "button", onclick: () => ask(text) }, text)));
      if (openers) log.append(openers);

      let held = []; // pictures about to be sent: { blob, url }
      const tray = make("div", { className: "tray", hidden: true });
      const trouble = make("p", { className: "note", role: "status", hidden: true });
      const complain = (text) => {
        trouble.hidden = !text;
        trouble.textContent = text;
      };
      const showTray = () => {
        tray.hidden = !held.length;
        tray.replaceChildren(...held.map((item) => make("span", {}, picture(item.url), make("button", { type: "button", "aria-label": "Take this picture out", onclick: () => { held = held.filter((other) => other !== item); showTray(); line.focus(); } }, "×"))));
      };
      async function take(files) {
        const images = [...files].filter((file) => file.type.startsWith("image/"));
        if (!images.length) return;
        const sight = await helper.sight();
        if (!sight) return complain("Quill can't look at pictures here. That needs the version of BizSim on claude.ai, and your permission.");
        const good = images.filter((file) => file.size < quillParts.LARGE && (!sight.mediaTypes || sight.mediaTypes.includes(file.type)));
        complain(good.length < images.length ? "Quill can only open PNG, JPEG, WebP and GIF pictures under 20 MB." : held.length + good.length > quillParts.PICTURES ? `Quill can look at ${quillParts.PICTURES} pictures at a time.` : "");
        held = [...held, ...good.map((blob) => ({ blob, url: URL.createObjectURL(blob) }))].slice(0, quillParts.PICTURES);
        showTray();
        line.focus();
      }

      /** Ask, and put the answer in the thread it was asked in, wherever the player has gone since. */
      async function ask(text) {
        const sent = held;
        held = [];
        showTray();
        complain("");
        line.value = "";
        const asked = { who: "you-say", text };
        const sheet = about && !about.sent ? about : null; // once, and then it's in what Quill remembers
        if (sheet) about.sent = true;
        const before = turnsOf(thread?.said ?? []);
        const home = threads.add([asked], run.state.month);
        const mine = home.said.at(-1);
        if (sent.length) pictures.set(mine, sent);
        if (sheet) sheets.set(mine, sheet.text);
        run.askedQuill(text || "(showed it a picture)");
        waiting.set(home, "");
        keep();
        redraw(about);
        const { say: answer, failed } = await helper.answer(text, {
          level, before, about: sheet, finance: Boolean(run.finance), images: sent.map((item) => item.blob),
          onText: ({ text: part }) => {
            waiting.set(home, part);
            showing()?.(home, part);
          },
        });
        waiting.delete(home);
        // Thrown away in the meantime? Then nobody wants to know.
        if (!threads.find(home.id)) return;
        if (failed === "images_unavailable") pictures.clear();
        threads.add([{ who: "quill-says", text: answer, failed: Boolean(failed) }], run.state.month, home.id);
        keep();
        showing()?.(home, answer, true);
      }

      const line = make("textarea", {
        rows: 2, maxLength: 3000, placeholder: "Ask Quill anything, or paste a screenshot", "aria-label": "Ask Quill",
        onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } },
        onpaste: (e) => { if (e.clipboardData?.files.length) { e.preventDefault(); take(e.clipboardData.files); } },
      });
      const chooser = make("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif", multiple: true, hidden: true, onchange: () => { take(chooser.files); chooser.value = ""; } });
      const option = (id, label, title) => make("button", { type: "button", title, "aria-pressed": String(level === id), className: level === id ? "on" : "", onclick(e) { level = id; for (const b of e.target.parentNode.children) { b.className = b === e.target ? "on" : ""; b.setAttribute("aria-pressed", String(b === e.target)); } } }, label);
      // One box: what's being asked, and under it everything that has to do with asking.
      const form = make("form", {
        className: "composer", onsubmit(e) {
          e.preventDefault();
          const text = line.value.trim();
          if ((text || held.length) && !waiting.has(thread)) ask(text);
        },
      }, tray, line, chooser, make("div", { className: "under" },
        make("button", { type: "button", className: "plain", title: "Show Quill a picture", onclick: () => chooser.click() }, "+ Picture"),
        make("div", { className: "toggle", role: "group", "aria-label": "How hard Quill thinks" }, option("basic", "Quick", "Basic: a quick answer"), option("advanced", "Thinks harder", "Advanced: slower, and better")),
        make("small", {}, "Enter sends it"), make("button", { type: "submit" }, "Ask")));
      const whole = make("div", {
        className: "whole",
        ondragover: (e) => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); whole.classList.add("over"); } },
        ondragleave: () => whole.classList.remove("over"),
        ondrop: (e) => { e.preventDefault(); whole.classList.remove("over"); take(e.dataTransfer.files); },
      }, top,
        about && make("div", { className: "looking" }, make("p", {}, `Quill can see your sheet for "${about.title}", as it stands now. It'll tell you what a line means, why it matters, and roughly where to look. It won't do it for you.`), make("button", { type: "button", onclick: () => toWork(about.key) }, "Back to it")),
        log, trouble, form);
      put(side, whole);

      const pending = thread && waiting.has(thread) ? say(`quill-says${waiting.get(thread) ? "" : " thinking"}`, waiting.get(thread)) : null;
      if (said.length) bottom();
      if (said.length) requestAnimationFrame(bottom); // once the page has settled to its size
      line.focus({ preventScroll: true });
      /** More of an answer. Follow it only if they're reading the end of it. */
      return (home, text, over = false) => {
        if (home !== thread || !pending) return;
        const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
        pending.className = "quill-says";
        pending.replaceChildren(...paragraphs(text));
        if (atEnd) bottom();
        if (over) line.focus({ preventScroll: true });
      };
    }
    return { page, reset: () => { waiting.clear(); pictures.clear(); sure = false; } };
  }

  Object.assign(globalThis, { createQuillPage, createThreads });
}
