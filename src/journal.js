// What the player has been seen to do: every conversation, and every slip in plain sight. It
// holds only what somebody standing there would have noticed, such as words, faces and who
// walked off, and never a trait, an opinion or a score. The Oracle reads from it: see oracle.js.
// Beside the entries, which are let go in time, it keeps a card for each person and a tally of the
// player's own habits. Those are short, last the whole career, and are written by rule.
{
  const KEPT = 120; // things that the player did, remembered
  const PASSING = 160; // things that happened to them, or were said to them, remembered apart so as not to crowd the others out
  // What an apology can be for, as manners.js calls it, and the incident that it then belongs to.
  const MENDS = { bump: ["bump"], crowding: ["close"], interrupted: ["barge", "busy"], meeting: ["meeting"], waiting: ["queue"] };
  const WHOLE = 240; // lines of the latest conversation, which is kept word for word
  const SHORT = 24; // lines of any before it
  const DRILLS = 12; // things the Oracle gave the player to practice, remembered
  const CARD = 6; // moments on a person's card, in a line each
  const NEAR = 6; // others in the room, remembered by name with a moment
  const LOOKS = 90; // things opened, and rooms, remembered
  const COURTESIES = ["greeted", "pardon"]; // only counted
  const FACES = { happy: "a smile", laugh: "laughter", upset: "a hurt look", irritated: "an irritated look", startled: "a startled look" };

  /** `state` is plain data in the saved game. `now()` is the month. */
  function createJournal(state, now) {
    state.next ??= 1;
    state.entries ??= [];
    const { entries } = state;
    let talk = null; // the conversation going on
    const old = !state.people; // a save from before there were cards
    state.people ??= {}; // by name: { title, since, counts, moments: [{ id, m, text }] }
    // What has been opened and where they've been: { since, pages: { "files/finance": [months] } }.
    state.looked ??= { since: entries.length ? now() + 1 : now() || 1, pages: {} }; // in an older save, this month can't be told
    let look = () => null; // where the player is, and who's in the room: see around()
    state.habits ??= {}; // by kind of thing: { n, months }, the months being the latest few

    const brief = (text, most) => (text.length > most ? `${text.slice(0, most).replace(/\s+\S*$/, "")}\u2026` : text);
    const cardOf = (p) => {
      const card = (state.people[p.name] ??= { title: p.title, since: now(), counts: {}, moments: [] });
      card.title = p.title;
      return card;
    };
    function habit(key, m = now()) {
      const h = (state.habits[key] ??= { n: 0, months: [] });
      h.n++;
      if (h.months.at(-1) !== m) h.months = [...h.months, m].slice(-6);
    }
    const count = (card, key) => (card.counts[key] = (card.counts[key] ?? 0) + 1);

    /** One moment, in a line. */
    function gist(entry) {
      const [mine, theirs] = ["you", "them"].map((by) => entry.lines.filter((line) => line.by === by).at(by === "you" ? 0 : -1)?.text);
      if (entry.kind === "incident") return `${brief(entry.seen[0], 150)}${entry.mended ? ` An apology followed, and was ${entry.mended === "accepted" ? "accepted" : "not accepted"}.` : ""}`;
      return `${entry.title ? `${brief(entry.title, 60)}. ` : entry.kind === "refused" ? "Turned away. " : ""}${mine ? `You: "${brief(mine, 90)}" ` : ""}${theirs ? `They: "${brief(theirs, 90)}"` : ""}${entry.seen.length ? ` ${brief(entry.seen.at(-1), 90)}` : ""}`.trim();
    }
    /** Put a moment on the cards of everybody in it, or bring it up to date there. */
    function file(entry) {
      for (const p of [entry.who, entry.to, ...(entry.present ?? [])].filter(Boolean)) {
        const card = cardOf(p);
        const known = card.moments.find((x) => x.id === entry.id);
        if (known) known.text = gist(entry);
        else {
          count(card, entry.tag ?? (entry.kind === "refused" ? "refused" : "talk"));
          card.moments = [...card.moments, { id: entry.id, m: entry.m, text: gist(entry) }].slice(-CARD);
        }
      }
      return entry;
    }

    /** Where the player is now: { room, near, desk }, or null. `near` leaves out whoever is in `but`. */
    function place(but = []) {
      const at = look();
      if (!at) return null;
      const names = new Set(but.filter(Boolean).map((p) => p.name));
      return { room: at.room, desk: Boolean(at.desk), near: at.near.filter((p) => !names.has(p.name)).slice(0, NEAR) };
    }
    /** Who else was in the room, for an entry: it tells who could have heard, or helped. */
    const company = (...but) => {
      const near = place(but.flat())?.near ?? [];
      return near.length ? { near: near.map((p) => p.name) } : {};
    };
    /** The player has opened or read something, or walked into a room. */
    function looked(key) {
      const { pages } = state.looked;
      const months = pages[key] ?? [];
      if (months.at(-1) === now()) return;
      delete pages[key]; // so that the latest come last
      pages[key] = [...months, now()].slice(-4);
      for (const old of Object.keys(pages).slice(0, -LOOKS)) delete pages[old];
    }

    /** Whether the player talked with somebody face to face, or aloud, and not at a keyboard. */
    const isTalk = (entry) => entry.kind === "talk" && !entry.at && entry.lines.some((line) => line.by === "you");
    const latest = () => entries.findLast(isTalk) ?? null;
    /** Only the latest conversation is kept whole. Those before it lose their beginnings. */
    function abridge() {
      const last = latest();
      for (const entry of entries.slice(-8)) {
        if (entry === last || !entry.whole) continue;
        entry.lines = entry.lines.slice(-SHORT).map((line) => ({ ...line, text: line.text.slice(0, 400) }));
        delete entry.whole;
      }
      if (last && !last.whole && last === entries.at(-1)) last.whole = true;
    }

    function add(entry) {
      entries.push({ id: state.next++, m: now(), grave: 0, seen: [], read: false, reading: null, ...entry });
      const added = entries.at(-1);
      const alike = entries.filter((e) => Boolean(e.minor) === Boolean(added.minor));
      for (const old of alike.slice(0, Math.max(0, alike.length - (added.minor ? PASSING : KEPT)))) entries.splice(entries.indexOf(old), 1);
      // Older ones are kept shorter, so that the saved game doesn't swell.
      const faded = entries.at(-61);
      if (faded && faded.lines.length > 10) faded.lines = faded.lines.slice(-10);
      abridge();
      if (added.kind === "refused") habit("refused");
      if (added.tag) habit(added.tag);
      return file(added);
    }
    const face = (mood) => FACES[mood] ?? "";
    const nameOf = (who) => (who ? { name: who.name, title: who.job.title } : null);

    /** Somebody has answered the player, or turned them away. */
    function begin({ who, line, mood, room, doing, first, refused, why = null, story = null }) {
      talk = {
        ...company(who), story, kind: refused ? "refused" : "talk", who: nameOf(who), room, lines: [{ by: "them", text: line, face: face(mood) }], grave: 0,
        seen: [first ? `${who.name} spoke first.` : `You went up to ${who.name}, who was ${doing}.`, ...(why ? [why] : [])],
      };
    }
    function said(text) {
      talk?.lines.push({ by: "you", text: text.slice(0, 2000) });
    }
    function heard(text, mood, { grave = 0, seen = null } = {}) {
      if (!talk) return;
      talk.lines.push({ by: "them", text, face: face(mood) });
      talk.grave = Math.max(talk.grave, grave);
      if (seen) talk.seen.push(seen);
    }

    /** Something they did, for anybody to see. */
    const saw = (text) => void talk?.lines.push({ by: "them", text: `(${text})`, face: "" });

    /** It is over. Returns the entry, or null if nothing passed that is worth keeping. */
    function end(how) {
      if (!talk) return null;
      const { lines, story, ...rest } = talk;
      talk = null;
      // Trying to chat with somebody who has come to complain is a part of that.
      const whole = story && storyAt(story);
      if (whole) {
        whole.seen = [...whole.seen, `${rest.seen.at(1)} They said: \u201c${lines[0].text}\u201d`].slice(-14);
        file(whole);
        return null;
      }
      const yours = lines.filter((line) => line.by === "you");
      // They spoke and the player only listened: still something that happened, if not something the player did.
      if (!yours.length && !rest.grave) {
        if (lines.length) note({ ...rest, lines: lines.slice(-WHOLE), seen: how ? [...rest.seen, how] : rest.seen });
        return null;
      }
      const short = lines.slice(1).filter((line) => line.by === "them" && !line.text.startsWith("(") && line.text.split(/\s+/).length < 6).length;
      const cross = lines.filter((line) => line.by === "them" && /irritated|hurt/.test(line.face)).length;
      if (short > 2) rest.seen.push(`They gave you ${short} very short answers.`);
      if (how) rest.seen.push(how);
      return add({ ...rest, lines: lines.slice(-WHOLE), grave: Math.max(rest.grave, cross > 1 ? 1 : 0), short, cross });
    }

    /** Something that happened to the player: who turned up, what they said, and what came of it. */
    function note({ title = null, who = null, room = null, lines = [], seen = [], kind = "talk" }) {
      // Back and forth about the same thing, the same month, is one story.
      const last = entries.at(-1);
      if (title && last?.minor && last.title === title && last.m === now() && !last.reading) {
        last.lines = [...last.lines, ...lines.map((line) => ({ face: "", ...line }))].slice(-WHOLE);
        last.seen = [...last.seen, ...seen].slice(-12);
        return file(last);
      }
      const at = room ? null : place();
      return add({ kind, title, solo: true, minor: true, ...(at?.desk ? { at: at.room } : {}), who: who && (who.job ? nameOf(who) : who), room, seen, lines: lines.map((line) => ({ face: "", ...line })).slice(-WHOLE), grave: 0, short: 0, cross: 0 });
    }

    /** The entry for something that's still going on, unless the Oracle has been asked about it already. */
    const storyAt = (story) => entries.slice(-10).findLast((e) => e.story === story && !e.reading) ?? null;

    /** Things seen outside a conversation, or during one. Repeats run together. */
    function incident({ kind, who, text, grave, room = null, present = [], cause = null, forgiven = null, story = null, over = null }) {
      if (COURTESIES.includes(kind)) {
        habit(kind);
        if (who) count(cardOf(nameOf(who)), kind);
        return null;
      }
      if (cause) {
        habit(forgiven ? "forgiven" : "unforgiven");
        count(cardOf(nameOf(who)), forgiven ? "forgiven" : "unforgiven");
      }
      const whole = story && storyAt(story);
      if (whole) {
        whole.seen = [...whole.seen, text].slice(-14);
        // Whoever was sent for is in it too.
        if (who && ![whole.who, ...(whole.present ?? [])].some((p) => p?.name === who.name)) whole.present = [...(whole.present ?? []), nameOf(who)];
        if (grave > whole.grave) whole.read = false;
        whole.grave = Math.max(whole.grave, grave);
        return file(whole);
      }
      if (talk && !story) {
        habit(kind);
        if (who) count(cardOf(nameOf(who)), kind);
        talk.seen.push(text);
        talk.grave = Math.max(talk.grave, grave);
        return null;
      }
      const others = present.slice(0, 8).map(nameOf);
      // An apology belongs to what it was for: one story, with its end.
      const wrong = cause && entries.slice(-8).findLast((e) => e.kind === "incident" && e.m === now() && !e.reading && !e.mended && MENDS[cause]?.includes(e.tag) && [e.who, ...(e.present ?? [])].some((p) => p?.name === who?.name));
      if (wrong) {
        wrong.seen.push(text);
        Object.assign(wrong, { mended: forgiven ? "accepted" : "refused", to: nameOf(who), grave: Math.max(0, wrong.grave - (forgiven ? 1 : 0)) });
        return file(wrong);
      }
      const last = entries.at(-1);
      if (last?.kind === "incident" && !last.mended && !story && last.tag === kind && last.who?.name === who?.name && last.m === now() && last.seen.length < 6 && !last.reading) {
        last.seen.push(text);
        habit(kind);
        if (who) count(cardOf(nameOf(who)), kind);
        if (grave > last.grave) last.read = false;
        last.grave = Math.max(last.grave, grave);
        return last;
      }
      return add({ kind: "incident", tag: kind, who: nameOf(who), room, lines: [], seen: [text], grave, ...(story ? { story, over } : {}), ...(others.length ? { present: others } : {}), ...company(who, present), ...(cause ? { cause, mended: forgiven ? "accepted" : "refused" } : {}) });
    }
    /** What was said at the latest incident with `name`: `text` is as it's shown, with the player's words first if there were any. */
    function replied(name, text) {
      if (talk) return;
      const entry = entries.slice(-4).findLast((e) => e.kind === "incident" && [e.who, e.to, ...(e.present ?? [])].some((p) => p?.name === name));
      if (!entry || entry.reading) return;
      for (const line of text.split("\n")) {
        const mine = line.startsWith("You: ");
        entry.lines.push({ by: mine ? "you" : "them", name: mine ? "" : name.split(" ")[0], text: line.replace(/^You: /, "").replace(/^\u201c|\u201d$/g, ""), face: "" });
      }
      entry.lines = entry.lines.slice(-12);
    }

    /** Something longer that was held sitting down. `lines` are { by: "you" | "them", text, face }. */
    function scene({ who, room, seen, lines, grave = 0, title = null }) {
      return add({ kind: "talk", title, who: nameOf(who), room, seen, lines: lines.slice(-WHOLE), grave, short: 0, cross: 0 });
    }

    if (old) for (const entry of entries) {
      file(entry);
      if (entry.tag || entry.kind === "refused") habit(entry.tag ?? "refused", entry.m);
    }

    /**
     * What the Oracle gave them to practice after a talk, one for each talk, and how the one
     * before it went: `did` is "yes", "partly", "no" or "no chance".
     */
    function practice(entry, drill, did = null) {
      const before = drillFor(entry);
      if (before && did) before.did = did;
      const list = (state.drills ??= []).filter((x) => x.id !== entry.id);
      state.drills = [...list, ...(drill ? [{ id: entry.id, m: entry.m, who: entry.who?.name ?? null, drill, did: null }] : [])].sort((a, b) => a.id - b.id).slice(-DRILLS);
    }
    /** What they'd been given to practice when this talk took place, or are practicing now. */
    const drillFor = (entry = null) => (state.drills ?? []).findLast((x) => !entry || x.id < entry.id) ?? null;

    return {
      latest, isTalk, practice, drillFor, drills: () => state.drills ?? [],
      /** What's on somebody's card, or null. And how often the player has done a thing, and when. */
      card: (name) => state.people[name] ?? null, people: () => Object.entries(state.people), habits: () => state.habits,
      /** What was opened, where the player is, and, for game.js, how to find out. */
      looks: () => state.looked, looked, place, around: (find) => void (look = find),
      scene, note, begin, said, heard, saw, end, incident, replied, entries,
      /** The latest thing that went badly and hasn't been looked at. */
      flagged: () => entries.findLast((entry) => entry.grave && !entry.read) ?? null,
      settle: () => entries.forEach((entry) => (entry.read = true)),
      talking: () => Boolean(talk),
    };
  }

  globalThis.createJournal = createJournal;
}
