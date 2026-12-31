// The inbox: which small things turn up in it, what comes of answering them, and where each
// message is kept. It has the habits of a real one: long threads, copies to everybody, sellers,
// somebody pretending to be the CEO, and now and then one line that matters, far down. It's
// rationed, because the joke is only funny once a month.
{
  const NAMES = ["cfo", "coo", "sales", "hr"];
  const OTHER = ["chatter", "noise"]; // kinds that go under Other, and never count as new

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createInbox(state, run) {
    Object.assign(state, { used: [], sent: [], ...state });
    const { crew, boss } = run;
    const { people } = crew;
    const every = Object.values(INBOX).flat();
    const from = (item) => every.find((x) => x.id === item.noise);
    const sender = (title) => people.filter((p) => p.job.title === title && !p.vacant);
    const mail = () => run.mail();

    function send(kind, d) {
      const fresh = INBOX[kind].filter((x) => !state.used.includes(x.id));
      const x = d.weighted(fresh, (y) => (run.seen.includes(`^${y.id}`) ? 0.15 : 1));
      if (!x) return null;
      const inside = typeof x.who === "string" ? d.pick(sender(x.who)) : null;
      if (typeof x.who === "string" && !inside) return null;
      state.used.push(x.id);
      const names = new Set([inside?.name]);
      const thread = (x.thread ?? []).map(([title, text]) => {
        const p = d.pick(sender(title).filter((q) => !names.has(q.name) || sender(title).length === 1));
        return { name: p?.name ?? "Somebody", text };
      });
      return run.post({
        from: inside?.id ?? null, subject: x.subject, text: run.light ? x.text.replace(/\bCEO's (office|apprentice)\b/g, "CFO's $1") : x.text, kind: kind === "buried" ? "buried" : kind === "phish" ? "stranger" : "noise", noise: x.id, thread,
        sender: inside ? null : { name: x.who.boss ? boss.name : x.who.name, address: x.who.address }, until: kind === "buried" ? run.month() : null, reply: null,
      });
    }

    /** A head of department has a view on something that's on the player's desk, and mentions it in passing. */
    function aside(d) {
      const open = run.open().filter((w) => w.kind === "lib" && !w.notes.length);
      const all = open.flatMap((w) => NAMES.filter((dept) => run.task(w.key).views?.[dept] && run.headOf(dept) !== boss && run.headOf(dept).regard > -12).map((dept) => ({ w, dept })));
      const one = all.length ? d.pick(all) : null;
      if (!one) return;
      const p = run.headOf(one.dept);
      const [subject, text] = d.pick(INBOX_ASIDES);
      run.post({ from: p.id, subject, kind: "news", text: text(p.first, run.task(one.w.key).views[one.dept], one.w.title) });
    }

    /** The first of a month. About one small thing, and never more than two. */
    function month(m) {
      for (const item of mail()) if (item.kind === "buried" && !item.reply && !item.missed && item.until < m) {
        item.missed = true;
        const x = from(item);
        const p = people[item.from];
        if (!x.miss) continue;
        crew.think(p, x.miss.think);
        run.post({ from: p.id, subject: `Re: ${item.subject}`, kind: "news", text: `${x.miss.text}\n\n${p.first}`, note: x.miss.after });
      }
      if (m < 2) return;
      const d = run.roll(`inbox-${m}`);
      const x = d.random();
      if (x < 0.42) send("noise", d);
      else if (x < 0.52) send("pitches", d);
      else if (x < 0.57 && m > 4) send("phish", d);
      else if (x < 0.65 && m > 3) send("buried", d);
      if (d.chance(0.16)) aside(d);
    }

    /** The ways that an answer to a message can go: [[id, words, what comes back]]. Empty if there's nothing to say. */
    function replies(item) {
      if (!item.noise || item.reply || (item.kind === "buried" && item.missed)) return [];
      return (INBOX.phish.some((x) => x.id === item.noise) ? PHISH_REPLIES : from(item)?.replies ?? []).map(([id, text, back]) => [id, text, back]);
    }
    function reply(id, choice, own = null) {
      const item = mail().find((x) => x.id === id);
      if (!item || item.reply) return null;
      const phish = INBOX.phish.some((x) => x.id === item.noise);
      const found = (phish ? PHISH_REPLIES : from(item)?.replies ?? []).find(([x]) => x === choice);
      if (!found) return null;
      const [, usual, came, think, terms] = found;
      const [text, back] = [own?.text ?? usual, own?.back ?? came];
      item.reply = { choice, text, back };
      const p = item.from === null ? (phish || terms ? sender("IT Support")[0] : null) : people[item.from];
      if (p) crew.think(p, think);
      if (phish || terms) run.learnTerms(phish ? ["Phishing"] : terms);
      if (!phish) sent({ to: item.sender?.name ?? p.name, subject: `Re: ${item.subject}`, text });
      return back;
    }
    /** Something that the player has written, for the Sent folder. */
    function sent({ to, subject, text }) {
      state.sent.push({ m: run.month(), to, subject, text: String(text).slice(0, 600) });
      if (state.sent.length > 60) state.sent.shift();
    }

    // ---- where things are kept

    const folderOf = (item) => item.folder ?? (OTHER.includes(item.kind) ? "other" : "inbox");
    const list = (folder) => (folder === "starred" ? mail().filter((x) => x.star && x.folder !== "bin") : mail().filter((x) => folderOf(x) === folder));
    /** Something still to be done with it: it can't be thrown away by mistake. */
    const needed = (item) => Boolean((item.task && run.work(item.task)?.status === "open") || (item.kind === "surprise" && run.urgent()) || item.kind === "crisis");
    /** To "archive", "bin", or back to where it came from with null. */
    function move(item, folder) {
      if (folder === "bin" && needed(item)) return false;
      if (folder) item.folder = folder;
      else delete item.folder;
      return true;
    }
    /** A day in the month, so that the list looks like one. The same every time, and in order. */
    function dayOf(item) {
      const month = mail().filter((x) => x.m === item.m);
      return Math.min(28, 1 + Math.floor((month.indexOf(item) * 27) / Math.max(6, month.length)));
    }
    /** What counts as new. Nobody should come running for cake. */
    const unread = () => mail().filter((item) => !item.read && folderOf(item) === "inbox").length;
    const addressOf = (item) => item.sender?.address ?? (item.from === null ? "office@ourcompany.example" : `${run.person(item.from).first}.${run.person(item.from).last}@ourcompany.example`.toLowerCase().replace(/[^a-z.@-]/g, ""));

    return { state, month, replies, reply, sent, folderOf, list, needed, move, dayOf, unread, addressOf };
  }

  globalThis.createInbox = createInbox;
}
