// Gossip, and overhearing it. On rare occasions two colleagues on a break fall to talking about
// something, and a player who's near enough catches it: all of it close by, and scraps of it from
// across the room. They stop if somebody they don't trust comes too near, and sooner over
// something serious. They stop at once if whoever it's about walks in. staff.js runs it.
{
  const CLEAR = 64; // art pixels within which every word is plain
  const FAINT = 112; // and beyond which there's only a murmur
  const PLACES = { break: 1, storage: 1, lobby: 0.45, conference: 0.3, sales: 0.12, hr: 0.12, cfo: 0.12, coo: 0.12 }; // how likely it is there
  const REST = [150, 320]; // seconds between one and the next
  const TRUST = 25; // regard at which nobody minds the player hearing
  const KINDS = { idle: 46, rumour: 18, feud: 9, allies: 8, fact: 14, you: 6 };
  const WEIGHTY = { idle: 0.45, rumour: 1, feud: 1.2, allies: 0.9, fact: 1.35, you: 1.6 }; // how much they mind being heard

  /** What two people might gossip about. `sources.facts(who)` is what somebody knows: see knowledge.js. */
  function createTidbits({ crew, random = Math.random, sources }) {
    const told = []; // the last few, so that nothing comes round again too soon
    const pick = (list) => list[Math.floor(random() * list.length)];
    // Somebody's private view of themselves is no use as gossip.
    const outward = (text) => !/\b(you|your|yours|yourself|we|us|our|ours)\b/i.test(text) && text.length < 190;

    /** The people or the fact it needs, or null if this teller has nothing of the kind. */
    function matter(kind, teller, listener) {
      const others = crew.people.filter((p) => p !== teller && p !== listener);
      const fair = (p) => p !== teller && p !== listener;
      if (kind === "idle") return {};
      if (kind === "rumour") return { x: pick(others.filter((p) => p.job.rank < 4)) };
      if (kind === "feud" || kind === "allies") {
        // Only what the teller could have noticed.
        const known = others.filter((p) => crew.familiar(teller, p) > 0.35);
        const x = known.length && pick(known);
        const y = x && pick(crew[kind === "feud" ? "enemies" : "allies"](x).filter(fair));
        return y ? { x, y } : null;
      }
      if (kind === "you") {
        const heard = crew.known(teller).filter((f) => outward(f.text));
        return heard.length ? { fact: pick(heard).text } : null;
      }
      const facts = sources.facts?.(teller).filter((f) => f.secret && !f.own && outward(f.text)) ?? [];
      return facts.length ? { fact: pick(facts).text } : null;
    }

    /** Something to say: { kind, key, gist, lines, about }, or null. `aloud` leaves out what's about the player, and `light` all but small talk. */
    function find(teller, listener, { aloud = false, light = false } = {}) {
      const kinds = Object.keys(KINDS).filter((kind) => (light ? kind === "idle" : !(aloud && kind === "you")));
      for (let tries = 0; tries < 8; tries++) {
        let roll = random() * kinds.reduce((sum, kind) => sum + KINDS[kind], 0);
        const kind = kinds.find((k) => (roll -= KINDS[k]) <= 0) ?? "idle";
        const found = matter(kind, teller, listener);
        if (!found) continue;
        const { x, y, fact } = found;
        const [gist, ...lines] = pick(GOSSIP[kind]);
        const fill = (text) => text.replace(/\{(x|y|X|Y|fact)\}/g, (_, key) => (key === "fact" ? fact : key === "x" ? x.name : key === "y" ? y.name : key === "X" ? x.first : y.first));
        const key = `${kind}:${x?.id ?? ""}:${y?.id ?? ""}:${fact ?? gist}`;
        if (told.includes(key)) continue;
        told.push(key);
        if (told.length > 24) told.shift();
        return { kind, key, gist: gist ? fill(gist) : fact, lines: lines.map(fill), about: [x, y].filter(Boolean) };
      }
      return null;
    }
    return { find };
  }

  /** What's left of a sentence from across the room: `share` of its words, the same ones each time. */
  function scraps(text, share) {
    if (share >= 1) return text;
    const words = text.split(" ").map((word, n) => ((n * 7 + word.length * 5 + text.length) % 10 < share * 10 ? word : null));
    return words.map((word, n) => word ?? (n && words[n - 1] === null ? "" : "\u2026")).filter(Boolean).join(" ").replace(/\u2026 (?=\u2026)/g, "");
  }

  /** `office` is what staff.js lends: its people, and what it takes to make them act. */
  function createWhispers({ people, crew, random, between, pick, off, lookAt, feel, loitering, elevenses, tidbits, noted, confided }) {
    let on = null; // the conversation going on now: { a, b, item, line, left, plain, noticed, dead }
    let rest = null; // set once there is a player to overhear anything
    let alone = 0; // seconds the player has sat in a break room with nobody to overhear
    let words = null; // what the player has just caught: { text }
    let caught = 0; // how often people have stopped talking because of the player
    const overheard = []; // whole stories, for the notebook
    const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    const trusts = (p) => p.who.regard >= TRUST;

    /** How near the player may come before this person stops talking. */
    function comfort(p, item, player) {
      if (trusts(p)) return 0;
      const wary = Math.min(80, 30 + (TRUST - p.who.regard) * 0.6);
      const [dx, dy] = World.DIRS[player.face] ?? [0, 0];
      const turned = (p.x - player.x) * dx + (p.y - player.y) * dy < 0;
      // Anyone sitting down, or busy with the coffee, or looking the other way might not be listening.
      const innocent = (player.sitting || player.using ? 0.68 : 1) * (turned ? 0.8 : 1);
      return wary * WEIGHTY[item.kind] * innocent * (1 - off(p, "gossip") * 0.25);
    }

    // Free, or already passing the time of day with each other.
    const open = (p, q) => !p.talk || (p.talk.with === q && p.talk.kind === "talk" && q.talk?.with === p);
    const ready = (p) => loitering(p) && !p.withPlayer && !p.waiting && !p.wants && !p.nap && !p.warnings &&
      !["huddle", "confront", "meeting", "party", "chess"].some((what) => p.plan[0][what]);

    /** Is there a pair near the player with something to say? */
    function start(player) {
      const odds = PLACES[player.room] ?? 0;
      if (!odds || player.atDesk) return;
      const free = people.filter((p) => p.room === player.room && ready(p) && gap(p, player) < 190);
      for (const a of free) {
        const b = free.find((p) => p !== a && gap(p, a) < 120 && open(a, p) && open(p, a) && !crew.isEnemy(a.who, p.who) && !crew.isEnemy(p.who, a.who));
        const keen = Math.max(0.08, 1 + off(a, "gossip") * 1.3 + off(a, "extraversion") * 0.3) * (b && crew.isAlly(a.who, b.who) ? 1.6 : 1);
        if (!b || random() > 0.2 * odds * keen) continue;
        // Nobody begins on anything that matters with the player at their elbow.
        const within = (what) => what && [a, b].every((p) => gap(p, player) >= comfort(p, what, player) + 8);
        const item = [tidbits.find(a.who, b.who), tidbits.find(a.who, b.who, { light: true })].find(within);
        if (!item) continue;
        if (item.about.some((who) => people.some((p) => p.who === who && p.room === player.room))) continue;
        on = { a, b, item, line: -1, left: 0, plain: 0, noticed: 0 };
        const long = item.lines.length * 6 + 4;
        a.talk = { with: b, seconds: long, total: long, leads: true, kind: "whisper", turn: 0 };
        b.talk = { with: a, seconds: long, total: long, kind: "whisper" };
        for (const p of [a, b]) if (p.plan[0].seconds !== undefined) p.plan[0].seconds = Math.max(p.plan[0].seconds, long);
        next(player);
        return;
      }
    }

    const nearest = (player) => Math.min(gap(on.a, player), gap(on.b, player));

    function next(player) {
      on.line++;
      const { lines } = on.item;
      if (on.line >= lines.length) return finish(player);
      const text = lines[on.line];
      const [speaker, other] = on.line % 2 ? [on.b, on.a] : [on.a, on.b];
      on.a.talk.turn = on.line % 2;
      on.left = 1.7 + text.length / 19;
      lookAt(speaker, other, 1.6);
      const far = nearest(player);
      if (far > FAINT) return;
      const share = far <= CLEAR ? 1 : 0.2 + 0.55 * (1 - (far - CLEAR) / (FAINT - CLEAR));
      if (share === 1) on.plain++;
      words = { text: `${speaker.who.first}: \u201c${scraps(text, share)}\u201d`, seconds: on.left + 0.4 };
    }

    function hangUp() {
      for (const p of [on.a, on.b]) if (p.talk?.kind === "whisper") p.talk = null;
      on = null;
      rest = between(...REST);
    }

    function finish(player) {
      const { a, b, item, plain } = on;
      const all = plain >= item.lines.length - 1; // missing one line doesn't lose the story
      if (all && item.kind !== "idle") overheard.push({ key: item.key, text: item.gist, who: [a.who.name, b.who.name], you: item.kind === "you" });
      // Friends don't mind, and one of them may bring the player into it.
      const near = all && [a, b].every(trusts) && nearest(player) < CLEAR;
      hangUp();
      if (!near) return;
      const p = gap(a, player) < gap(b, player) ? a : b;
      lookAt(p, player, 2);
      if (random() < 0.6 && item.kind !== "you") confided(p, item, pick(GOSSIP.trusted));
      else words = { text: `${p.who.first}: \u201c${pick(GOSSIP.trusted)}\u201d`, seconds: 4 };
    }

    /** Somebody has come too near, and the subject changes. */
    function breakOff(player) {
      const { a, b, item } = on;
      const heard = nearest(player) < FAINT;
      hangUp();
      caught++;
      for (const p of [a, b]) {
        lookAt(p, player, between(1.8, 3));
        if (item.kind === "idle") continue;
        crew.think(p.who, -0.8 * Math.max(0.2, 1 + off(p, "neuroticism")));
        if (off(p, "neuroticism") > 0.3) feel(p, "irritated", 4);
        // Once is an accident.
        if (caught > 2 && !player.using) crew.learn(p.who, "They hang about listening to other people's conversations.", null, 0, false, -2);
      }
      noted("eavesdrop", a, `${a.who.name} and ${b.who.name} stopped talking when you came near, and changed the subject.`, caught > 2 && item.kind !== "idle" ? 1 : 0);
      if (heard) words = { text: `They've noticed you.\n${b.who.first}: \u201c${pick(GOSSIP.cover)}\u201d`, seconds: 5 };
    }

    function update(dt, player) {
      if (!player) return;
      if (!on) {
        rest ??= between(50, 130);
        if ((rest -= dt) > 0) return;
        rest = 1; // once a second is often enough to look
        start(player);
        // The best place to hear anything needs people in it, and now and then a couple turn up.
        if (on || player.room !== "break" || player.atDesk) alone = 0;
        else if (++alone > 15) {
          alone = -60;
          elevenses();
        }
        return;
      }
      const { a, b, item } = on;
      if (a.talk?.with !== b || a.talk.kind !== "whisper" || !b.talk || player.room !== a.room || b.room !== a.room || a.withPlayer || b.withPlayer) return hangUp();
      const subject = people.find((p) => item.about.includes(p.who) && p.room === a.room);
      if (subject) {
        const heard = nearest(player) < FAINT;
        hangUp();
        lookAt(a, subject, 2);
        lookAt(b, subject, 2);
        if (heard) words = { text: `They stop dead. ${subject.who.first} has just walked in.`, seconds: 4.5 };
        return;
      }
      // It takes them a moment to notice, and less if the player walks straight up.
      const minds = [a, b].filter((p) => gap(p, player) < comfort(p, item, player));
      on.noticed = minds.length ? on.noticed + dt * (player.running ? 3 : 1) : Math.max(0, on.noticed - dt);
      if (minds.length && minds[0].gaze?.at !== player && on.noticed > 0.4) lookAt(minds[0], player, 0.8);
      if (on.noticed > 1.3) return breakOff(player);
      if ((on.left -= dt) <= 0) next(player);
    }

    return {
      update, active: () => on, takeOverheard: () => overheard.splice(0),
      takeWords() {
        const was = words;
        words = null;
        return was;
      },
    };
  }

  Object.assign(globalThis, { createTidbits, createWhispers, scraps });
}
