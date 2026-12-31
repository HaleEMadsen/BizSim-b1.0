// What the player has been seen to do: every conversation, and every slip in plain sight. It
// holds only what somebody standing there would have noticed, such as words, faces and who
// walked off, and never a trait, an opinion or a score. The Oracle reads from it: see oracle.js.
{
  const KEPT = 120; // things that the player did, remembered
  const PASSING = 160; // things that happened to them, or were said to them, remembered apart so as not to crowd the others out
  const FACES = { happy: "a smile", laugh: "laughter", upset: "a hurt look", irritated: "an irritated look", startled: "a startled look" };

  /** `state` is plain data in the saved game. `now()` is the month. */
  function createJournal(state, now) {
    state.next ??= 1;
    state.entries ??= [];
    const { entries } = state;
    let talk = null; // the conversation going on

    function add(entry) {
      entries.push({ id: state.next++, m: now(), grave: 0, seen: [], read: false, reading: null, ...entry });
      const added = entries.at(-1);
      const alike = entries.filter((e) => Boolean(e.minor) === Boolean(added.minor));
      for (const old of alike.slice(0, Math.max(0, alike.length - (added.minor ? PASSING : KEPT)))) entries.splice(entries.indexOf(old), 1);
      // Older ones are kept shorter, so that the saved game doesn't swell.
      const faded = entries.at(-61);
      if (faded && faded.lines.length > 10) faded.lines = faded.lines.slice(-10);
      return added;
    }
    const face = (mood) => FACES[mood] ?? "";
    const nameOf = (who) => (who ? { name: who.name, title: who.job.title } : null);

    /** Somebody has answered the player, or turned them away. */
    function begin({ who, line, mood, room, doing, first, refused }) {
      talk = {
        kind: refused ? "refused" : "talk", who: nameOf(who), room, lines: [{ by: "them", text: line, face: face(mood) }], grave: 0,
        seen: [first ? `${who.name} spoke first.` : `You went up to ${who.name}, who was ${doing}.`],
      };
    }
    function said(text) {
      talk?.lines.push({ by: "you", text: text.slice(0, 240) });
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
      const { lines, ...rest } = talk;
      talk = null;
      const yours = lines.filter((line) => line.by === "you");
      // They spoke and the player only listened: still something that happened, if not something the player did.
      if (!yours.length && !rest.grave) {
        if (lines.length) note({ ...rest, lines: lines.slice(-24), seen: how ? [...rest.seen, how] : rest.seen });
        return null;
      }
      const short = lines.slice(1).filter((line) => line.by === "them" && !line.text.startsWith("(") && line.text.split(/\s+/).length < 6).length;
      const cross = lines.filter((line) => line.by === "them" && /irritated|hurt/.test(line.face)).length;
      if (short > 2) rest.seen.push(`They gave you ${short} very short answers.`);
      if (how) rest.seen.push(how);
      return add({ ...rest, lines: lines.slice(-24), grave: Math.max(rest.grave, cross > 1 ? 1 : 0), short, cross });
    }

    /** Something that happened to the player: who turned up, what they said, and what came of it. */
    function note({ title = null, who = null, room = null, lines = [], seen = [], kind = "talk" }) {
      // Back and forth about the same thing, the same month, is one story.
      const last = entries.at(-1);
      if (title && last?.minor && last.title === title && last.m === now() && !last.reading) {
        last.lines = [...last.lines, ...lines.map((line) => ({ face: "", ...line }))].slice(-24);
        last.seen = [...last.seen, ...seen].slice(-12);
        return last;
      }
      return add({ kind, title, solo: true, minor: true, who: who && (who.job ? nameOf(who) : who), room, seen, lines: lines.map((line) => ({ face: "", ...line })).slice(-24), grave: 0, short: 0, cross: 0 });
    }

    /** Things seen outside a conversation, or during one. Repeats run together. */
    function incident({ kind, who, text, grave }) {
      if (talk) {
        talk.seen.push(text);
        talk.grave = Math.max(talk.grave, grave);
        return null;
      }
      const last = entries.at(-1);
      if (last?.kind === "incident" && last.tag === kind && last.who?.name === who?.name && last.m === now() && last.seen.length < 6 && !last.reading) {
        last.seen.push(text);
        if (grave > last.grave) last.read = false;
        last.grave = Math.max(last.grave, grave);
        return last;
      }
      return add({ kind: "incident", tag: kind, who: nameOf(who), room: null, lines: [], seen: [text], grave });
    }

    /** Something longer that was held sitting down. `lines` are { by: "you" | "them", text, face }. */
    function scene({ who, room, seen, lines, grave = 0, title = null }) {
      return add({ kind: "talk", title, who: nameOf(who), room, seen, lines: lines.slice(-24), grave, short: 0, cross: 0 });
    }

    return {
      scene, note, begin, said, heard, saw, end, incident, entries,
      /** The latest thing that went badly and hasn't been looked at. */
      flagged: () => entries.findLast((entry) => entry.grave && !entry.read) ?? null,
      settle: () => entries.forEach((entry) => (entry.read = true)),
      talking: () => Boolean(talk),
    };
  }

  globalThis.createJournal = createJournal;
}
