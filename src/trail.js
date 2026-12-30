// What's in writing, and what was promised. Notes are the player's own: dated when they're
// made and never changed afterwards. A lawyer may one day read them aloud, so a plain fact
// is worth something and an insult costs. Promises are noticed in ordinary conversation.
// Keep them, and doors stay open. Forget them, and people quietly stop helping.
{
  const KEPT = 60;
  const FACTS = {
    "when it was": /\b(today|this morning|this afternoon|yesterday|just now|at (about |around )?\w+( o'clock)?|\d{1,2}([:.]\d\d)?\s?(am|pm)|mon|tues|wednes|thurs|fri)(day)?\b|\b\d{1,2}(st|nd|rd|th)\b/i,
    "where it was": /\b(printer|kitchen|break room|corridor|hallway|stairs|office|desk|meeting room|lobby|reception|phone|by email|storage|car park)\b/i,
    "what was said": /["\u201c]|\b(said|told me|asked|answered|replied|declined|agreed|refused)\b/i,
    "what you did": /\bI (said|told|asked|answered|replied|declined|agreed|refused|left|walked|went|suggested|offered|didn't|did not|won't|will|have)\b/i,
    "who else was there": /\b(saw|was there|were there|present|heard|witness|nobody else|no one else|alone|just the two)\b/i,
  };
  const LOADED = /\b(liar|lying|crazy|insane|mad(man|woman)?|psycho\w*|lunatic|nutter|nuts|hysterical|idiot\w*|stupid|moron\w*|bitch\w*|ass(hole)?|arse(hole)?|bastard|creep\w*|snake|unhinged|drama queen|incompetent|useless|toxic|jerk|narcissis\w*|prick|dick(head)?|scum|pathetic|vile|evil)\b/i;
  const ADMITS = /\b(my (own )?fault|I shouldn't have|I lost my temper|I (snapped|shouted|pushed|grabbed)|off the record|delete this|don't (tell|show) (anyone|anybody)|between us|keep this quiet|nobody (must|needs to) know|cover (it |this )?up|get (him|her|them) back|make (him|her|them) pay)\b/i;
  const GUESSES = /\b(probably|obviously|clearly|must have|everyone knows|everybody knows|no doubt|jealous|hates me|out to get|I bet|typical)\b/i;

  /** What a note is worth to whoever has to rely on it. Says what's in it, not what it earns. */
  function weighNote(text) {
    const t = String(text ?? "").trim();
    const words = t.split(/\s+/).filter(Boolean).length;
    const has = Object.entries(FACTS).filter(([, test]) => test.test(t)).map(([name]) => name);
    const missing = Object.keys(FACTS).filter((name) => !has.includes(name));
    const bad = (test) => t.match(test)?.[0] ?? null;
    return { words, has, missing, loaded: bad(LOADED), admits: bad(ADMITS), guess: bad(GUESSES) };
  }

  const SENTENCE = /[^.!?\n]+[.!?]*/g;
  const WILL = /\b(?:I promise(?: (?:to|you|that))?|I(?:'|\u2019)ll|I will)\b.*?\b(send|find|ask|talk to|speak (?:to|with)|have a word|put in a (?:good )?word|get back to|come back to you|look into|make sure|bring|tell|sort|fix|help|check|share|introduce|recommend|mention|return|pay|write|raise|get you)\b/i;
  const IDLE = /\?|\bif\b|\b(ask|tell) you\b|\blet you\b|\bwhen (I|you)\b.*\bthink\b|\bmaybe\b|\bmight\b|\bnever\b|\bwon(?:'|\u2019)t\b/i;
  const DONE = /\b(as (I )?promised|like I (said|promised)|I said I'd|I (did|have|'ve|asked|spoke|talked|found|sent|checked|looked|brought|told|sorted|fixed|mentioned|raised|put in)|here's|here is|here are|it's done|that's done|about that)\b/i;
  const COMMON = new Set("about after again back been before could does doing done from have here into just know like make more much need only over please promise really right some soon sure take talk tell than thank that them then there they thing this time today tomorrow want week well were what when will with word work would your you".split(" "));
  const key = (text) => new Set((text.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !COMMON.has(w)).map((w) => w.slice(0, 5)));

  /** `run` is what this needs of the game: see where run.js makes it. */
  function createTrail({ state, crew, career, quarter }) {
    const notes = (state.trail ??= []);
    const promises = (state.promises ??= []);
    let next = Math.max(0, ...notes.map((note) => note.id), ...promises.map((x) => x.id)) + 1;

    /**
     * Put something in writing. `kind` is "self", for the drawer, or "sent", to the person it's
     * about. `event` is the trouble it belongs to, if any. `doc` is a Google file with the words in it.
     */
    function add({ kind = "self", who = null, text = "", event = null, doc = null, m = state.month }) {
      const note = { id: next++, m, kind, who, name: who === null ? null : crew.people[who]?.name ?? null, text: String(text).trim().slice(0, 1500), event, doc };
      notes.push(note);
      if (notes.length > KEPT) notes.splice(notes.findIndex((n) => n.event === null) === -1 ? 0 : notes.findIndex((n) => n.event === null), 1);
      if (kind === "sent" && who !== null) {
        const p = crew.people[who];
        const { loaded } = weighNote(note.text);
        // Being written to like that is an event in itself.
        if (loaded) {
          crew.think(p, -10);
          crew.learn(p, `They sent you an email with the word "${loaded}" in it, about you. You've kept it.`, null, 0, false, -6);
        } else crew.think(p, -0.5);
      }
      return note;
    }
    /** Everything on paper to do with somebody, or with one piece of trouble. */
    const about = (who, event = null) => notes.filter((note) => (event !== null && note.event === event) || (who !== null && note.who === who && note.name === crew.people[who]?.name));

    // ---- promises

    function promise({ to, text, due = state.month + 1, key: work = null }) {
      const item = { id: next++, m: state.month, at: Math.round(state.played), to, name: crew.people[to].name, text: text.trim().slice(0, 200), due, status: "open", settled: null, key: work };
      promises.push(item);
      if (promises.length > 60) promises.splice(0, promises.length - 60);
      return item;
    }
    function settle(item, status) {
      const p = crew.people[item.to];
      const before = item.status;
      Object.assign(item, { status, settled: state.month });
      if (p.name !== item.name) return item;
      if (status === "kept") {
        crew.think(p, 5);
        crew.learn(p, `They told you: "${item.text}" And then they did it.`, null, 0, false, 3);
      } else if (status === "late") {
        crew.think(p, 3);
        crew.learn(p, `They were late with something they'd promised you, but they came back and said so.`, null, 0, false, 1);
      } else if (status === "broken" && before === "open") {
        crew.think(p, -6);
        crew.learn(p, `They told you: "${item.text}" You're still waiting.`, null, 0, false, -3);
      }
      return item;
    }

    /**
     * Something the player said to `p` in conversation. Either it makes good on a promise, or it
     * may be a new one. Returns the promise that it touched, or null.
     */
    function heard(p, text) {
      const lines = text.match(SENTENCE) ?? [];
      const mine = promises.filter((x) => x.to === p.id && x.name === p.name && !x.key && ["open", "broken"].includes(x.status) && state.played - x.at > 45);
      const now = key(text);
      const met = !WILL.test(text) && mine.find((x) => DONE.test(text) && ([...key(x.text)].some((w) => now.has(w)) || /promised|I said I'd|about that|it's done|that's done/i.test(text)));
      if (met) return settle(met, met.status === "broken" ? "late" : "kept");
      const vow = lines.find((line) => WILL.test(line) && !IDLE.test(line));
      if (!vow || p.outside || promises.some((x) => x.to === p.id && x.status === "open" && !x.key)) return null;
      return promise({ to: p.id, text: vow.replace(/^\W*(ok(ay)?|yes|sure|right|and|so|but|well|then)\b[, ]*/i, "") });
    }
    /** An assignment that was given more time, on the player's word. */
    const kept = (work) => promises.filter((x) => x.key === work && x.status === "open").forEach((x) => settle(x, "kept"));
    /** The CEO let them off it, so there's nothing left to keep. */
    const release = (work) => promises.filter((x) => x.key === work && x.status === "open").forEach((x) => (x.status = "released"));
    /** They never meant it like that. Only while it's fresh. */
    const strike = (id) => {
      const at = promises.findIndex((x) => x.id === id && x.status === "open" && x.m === state.month && !x.key);
      if (at >= 0) promises.splice(at, 1);
    };

    /** The first of the month: whatever is overdue has been noticed. */
    function open(m) {
      for (const item of promises) if (item.status === "open" && item.due < m) {
        settle(item, "broken");
        const broken = promises.filter((x) => x.status === "broken").length;
        if (broken === 3) career.moment(quarter(), "bad", "Three people are still waiting for things that you said you'd do. None of them has said a word about it.");
      }
    }
    /** Somebody who was let down, and hasn't been put right with yet. They don't say so. */
    const cooled = (p) => promises.some((x) => x.to === p.id && x.name === p.name && x.status === "broken" && state.month - x.settled < 8);
    const tally = () => ({ kept: promises.filter((x) => ["kept", "late"].includes(x.status)).length, broken: promises.filter((x) => x.status === "broken").length });

    return { notes, promises, add, about, promise, heard, kept, release, strike, open, cooled, tally, settle };
  }

  Object.assign(globalThis, { createTrail, weighNote });
}
