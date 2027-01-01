// How colleagues take to the player: answering a greeting, staring after a
// runner, and having a word with anyone who hangs about or paces in circles.
{
  const { COMPASS, findPath } = World;
  // How odd it looks to stand around, by room. Your own office and a seat are safe.
  const LOITERING = { executive: 0, lobby: 0.45, yard: 0, break: 0.25, storage: 0.8, servers: 0.8 };
  const ENOUGH = 22; // oddness that brings most people over, at one point a second
  const MOST = 34; // as odd as anyone can look
  const GRACE = 5; // oddness nobody holds against you
  const AT_A_LOSS = 100; // seconds in a room without doing anything there

  // Personal space. Across a desk is about 55 away, and beside a chair about 30.
  const IN_THEIR_FACE = 30;
  const ON_TOP = 22; // too near for anyone, however welcome
  const ERRAND = 15; // seconds anyone may stand at a printer or a bookshelf, whoever is beside it
  const AGE_WARY = { young: 0.35, old: -0.25 };

  const SORE = 25; // seconds in which an apology is still worth making
  const WORN = 300; // seconds in which apologies count against each other
  const PARDONED = 15; // seconds that a polite "pardon me" holds somebody's attention
  const HEARS = 90; // how far away somebody can be and still be talking to you
  const JUST_NOW = 150; // seconds in which two people know that they've only just spoken
  const SAID_HELLO = 40; // and in which a friendly hello still counts for something
  const FRIENDLY = ["nod", "smile", "hello", "stop", "laugh"]; // the replies that promise a word
  // How much likelier somebody is to start a chat for its own sake, once the player has been there a bit.
  const SOCIABLE = { break: [20, 28], lobby: [30, 5], conference: [30, 4] };

  /**
   * `office` is what staff.js lends us: its people, and the ways to make them act. `off` is a trait
   * as the player gets to see it, and `real` as it is: what they think, and what they mind, is never put on.
   */
  function createManners({ rooms, crew, people, random, between, pick, off, real = off, lookAt, feel, send, atDesk, near, hosting, tidbits }) {
    let clock = 0;
    let remark = null; // something for the player to read: { kind, text } or for LINES in furniture.js
    let visit = null; // whoever has come to have a word: see haveAWord()
    const remarks = createRemarks(random);
    let toldByCeo = 0; // and times that has reached the top
    let errand = 0; // seconds the player has stood at a printer, a shelf and so on
    let run = 0; // seconds the player has been running
    let answers = []; // reactions to a greeting, on their way
    let sorries = []; // when the player has lately apologised, and to nobody's surprise
    let overture = null; // a colleague who has spoken to the player, and waits for an answer
    let quiet = 45; // seconds before anyone else may
    let musing = 0;
    const settled = { room: null, since: 0 }; // where the player is, and since when
    let stories = 0;
    const incidents = []; // what anybody watching would have seen the player do: see journal.js
    const conduct = { room: null, x: 0, y: 0, progress: 0, arrived: 0, oddness: 0 };

    // ---- tempers

    /** How much oddness someone puts up with: 12 for the most neurotic, 32 for the least. */
    const patience = (p) => ENOUGH - off(p, "neuroticism") * 10 + (p.home.seat.rank > 2 ? 8 : 0);
    /** How sharply someone puts it, from 0, kindly, to 3, furious. It follows neuroticism. */
    const temperOf = (p) =>
      Math.max(0, Math.min(3, Math.round((off(p, "neuroticism") + 1) * 1.5 + between(-0.6, 0.6))));
    const harshness = (p) => Math.max(0.1, 1 + real(p, "neuroticism") * 1.2);
    const thinkWorse = (p, points) =>
      crew.think(p.who, -harshness(p) * points);

    /**
     * Everyone who sees the player idling thinks a little less of them, and the neurotic a good deal less.
     */
    function thinkLess(dt, player) {
      for (const p of near(player, 200)) {
        if (!p.nap) thinkWorse(p, 0.15 * dt);
      }
    }

    /** The colleague the player most likely means: close by, and rather in front. */
    function whoIsBy(player, reach) {
      const [dx, dy] = World.DIRS[player.face];
      const ahead = (p) => ((p.x - player.x) * dx + (p.y - player.y) * dy) / (gap(p, player) || 1);
      const distance = (p) => gap(p, player) - ahead(p) * 25;
      return near(player, reach).sort((a, b) => distance(a) - distance(b))[0] ?? null;
    }

    /** Whoever is already talking to someone at their desk. */
    const callerOn = (p) =>
      people.find(({ plan: [step] }) => step?.friend === p && step.there && !step.over && !step.oversee);

    /**
     * Something that happened in plain sight, for the Oracle. `grave` runs from 0 to 2. `more` may
     * hold `present`, the others who were in on it, and for an apology `cause` and `forgiven`. What
     * belongs together has the same `story`, and `over` says what it was about.
     */
    function noted(kind, p, text, grave = 0, more = {}) {
      incidents.push({ kind, who: p?.who ?? null, text, grave, ...more });
      if (incidents.length > 40) incidents.shift();
    }

    /**
     * The player has put someone out: "bump", "crowding", "interrupted", "meeting" or "waiting".
     * It costs a little regard at once, most of which a decent apology wins back. `what` says what
     * for, as it would follow "for".
     */
    function wrong(p, by, points = 0, what = "") {
      const before = p.who.regard;
      if (points) thinkWorse(p, points);
      const still = clock - (p.hurtAt ?? -999) < SORE ? p.hurtCost || 0 : 0;
      Object.assign(p, { hurtAt: clock, hurtBy: by, hurtFor: what, hurtCost: still + before - p.who.regard });
    }
    const sore = (player, reach = 110) =>
      near(player, reach).filter((p) => clock - (p.hurtAt ?? -999) < SORE).sort((a, b) => b.hurtAt - a.hurtAt || gap(a, player) - gap(b, player));

    // ---- greetings

    /** The player says hello. Returns who it was to, if anyone was near enough. */
    function greet(player) {
      const to = whoIsBy(player, 60);
      if (!to) return null;
      const again = clock - (to.greetedAt ?? -999) < 45;
      to.greetings = again ? to.greetings + 1 : 1;
      to.greetedAt = clock;
      if (!again) noted("greeted", to, "");
      // Once is manners. Five times is a symptom.
      conduct.oddness += to.greetings > 2 ? 6 : -8;
      to.reply = replyOf(to);
      answers.push({ to, wait: between(0.35, 0.8), reply: to.reply });
      return to;
    }

    function replyOf(p) {
      const rank = p.home.seat.rank;
      const mood = p.mood?.kind;
      if (p === visit?.who) return "look";
      if (p.nap > 0) return "startled";
      if (p.greetings > 3) return "irritated";
      if (p.greetings === 3) return "look";
      if (p.plan[0]?.meeting) return random() < 0.6 ? "look" : "irritated";
      if (p.hurry) return random() < 0.6 ? "hurry" : "nothing";
      // No smiles from somebody who'd turn you away a moment later.
      if (p.who.busyness > 68 && random() < (p.who.busyness - 50) / 60) return random() < 0.7 ? "hurry" : "nod";
      if (mood === "irritated") return pick(["irritated", "look", "nod"]);
      if (mood === "upset") return pick(["look", "nod", "nothing", "touched"]);
      if (random() < off(p, "neuroticism") * 0.12) return "irritated";
      // The outgoing answer in kind, and stop if they are open as well. The shy just nod.
      const roll = Math.min(0.999, random() ** (1 - off(p, "extraversion") * 0.6 - off(p, "openness") * 0.2));
      if (p.greetings === 2) return roll < 0.5 ? "nod" : "laugh";
      if (roll < 0.06) return "nothing"; // miles away
      if (roll < 0.13 && rank < 3) return "startled";
      if (roll < 0.35) return "nod";
      if (roll < 0.6) return "smile";
      if (roll < 0.85) return "hello";
      return p.talk ? "nod" : "stop";
    }

    function answer(p, reply, player) {
      if (reply === "nothing" || p.room !== player.room) return;
      p.nap = 0;
      lookAt(p, player, reply === "stop" ? 4 : between(1.4, 2.4));
      if (reply === "look") return;
      if (["nod", "smile", "hello", "stop"].includes(reply)) p.nod = 0.7;
      if (["hello", "stop", "touched"].includes(reply)) p.hello = reply === "stop" ? 2.6 : 1.3;
      if (["smile", "stop", "touched"].includes(reply)) feel(p, "happy");
      if (["laugh", "irritated", "startled"].includes(reply)) feel(p, reply);
      if (reply === "hurry") p.rushed = 0.8;
      if (reply === "stop") {
        p.pause = Math.max(p.pause, 3);
        p.facing = 3;
      }
    }

    // ---- excuse me

    /**
     * The player begs somebody's pardon: whoever they have just put out, or whoever has come to
     * complain. With nothing to forgive it is a polite way of breaking in on someone busy, who
     * then listens for a moment: see startChat(). Returns who it was to, if anyone was near
     * enough, and whether it was an `apology`.
     */
    function excuseMe(player) {
      const [first] = sore(player);
      if (first) return { to: apologise(first, player), apology: true };
      if (overture && inReach(overture.who, player)) return { to: decline(player), apology: true };
      if (visit?.phase === "talk" && visit.near && visit.room === player.room) return { to: plead(player), apology: true };
      const to = whoIsBy(player, 70);
      if (to) begPardon(to, player);
      return { to, apology: false };
    }

    /**
     * Sorry goes a long way with the placid, and nowhere much with the highly strung. It works
     * best at once, standing still and facing them, and wears thin with use.
     */
    function apologise(p, player) {
      const waited = clock - p.hurtAt;
      sorries = sorries.filter((at) => clock - at < WORN);
      const prompt = waited < 5 ? 0.1 : -0.35 * ((waited - 5) / (SORE - 5));
      const sincere = player.moving ? -0.25 : faces(player, p) ? 0.1 : 0;
      const worn = Math.max(0, sorries.length - 1) * 0.15;
      const again = p.hurtBy === "bump" ? Math.min(0.5, (p.bumps - 1) * 0.15) : 0;
      const forgiven = random() < 0.9 - (off(p, "neuroticism") + 1) * 0.35 + p.who.regard / 300 + prompt + sincere - worn - again;
      sorries.push(clock);
      const by = p.hurtBy;
      // A roomful that was held up hears the one apology.
      const all = by === "meeting" ? sore(player, 400).filter((q) => q.hurtBy === "meeting") : [p];
      const over = p.hurtFor;
      for (const q of all) {
        crew.think(q.who, (q.hurtCost || 0) * (forgiven ? 0.8 : 0.2));
        Object.assign(q, { hurtAt: null, hurtCost: 0 });
      }
      lookAt(p, player, 2.2);
      if (forgiven) {
        feel(p, "happy", between(3, 6));
        p.nod = 0.7;
        if (by === "crowding") p.warnings--;
        if (by === "bump") p.bumps = Math.max(0, p.bumps - 1);
        if (by === "interrupted") Object.assign(p, { refusedAt: null, pardonedAt: clock });
        crew.think(p.who, 1);
      } else {
        feel(p, "irritated");
        if (by === "bump") crew.learn(p.who, "They walk into people without looking.");
        if (worn > 0.2) crew.learn(p.who, "They're forever apologising, and then they do it again.");
      }
      p.hello = 1.4;
      const how = waited > 12 ? "late" : player.moving ? "without stopping" : "at once";
      noted("apology", p, `You apologised to ${p.who.name}${over ? ` for ${over}` : ""}, ${how}${worn ? `, and it was apology number ${sorries.length} in a few minutes` : ""}. They ${forgiven ? "accepted it" : "didn't look appeased"}.${all.length > 1 ? ` The ${all.length - 1} others in the room heard it too.` : ""}`, 0, { cause: by, forgiven, present: all.filter((q) => q !== p).map((q) => q.who) });
      remark = { kind: "apology", name: p.who.name, forgiven, by, worn: worn > 0.2, temper: temperOf(p) };
      return p;
    }

    /** Only the easygoing let you off, and each of them considers it once per complaint. */
    function plead(player) {
      const { who } = visit;
      lookAt(who, player, 2);
      if (visit.pleaded === visit.stage) return who; // saying it twice changes nothing
      visit.pleaded = visit.stage;
      const mercy = -off(who, "neuroticism") * (visit.climbed ? 0.6 : 0.95);
      if (random() < mercy) {
        dismiss(player);
        remark = { kind: "appeased", name: who.who.name };
        conduct.oddness = 0;
        return who;
      }
      remark = { kind: "unmoved", name: who.who.name, temper: Math.max(1, temperOf(who)) };
      who.hello = 1.6;
      visit.next = Math.max(visit.next, 4); // let that sink in
      return who;
    }

    /** "Pardon me" to someone the player hasn't wronged. The busy appreciate it; the rest wonder. */
    function begPardon(p, player) {
      p.begged = clock - (p.beggedAt ?? -999) < 60 ? p.begged + 1 : 1;
      p.beggedAt = clock;
      if (p.nap) feel(p, "startled");
      p.nap = 0;
      lookAt(p, player, 3);
      if (p.plan[0]?.meeting) return; // a look is all you get
      const busy = Boolean(p.talk || callerOn(p) || p.plan[0]?.friend || hosting(p) || p.who.busyness > 60);
      if (p.begged > 2) {
        conduct.oddness += 5;
        feel(p, "irritated", 5);
      } else if (busy) {
        p.pardonedAt = clock;
        p.nod = 0.7;
        noted("pardon", p, "");
      }
      p.hello = 1.4;
      remark = { kind: "pardon", how: p.begged > 2 ? "again" : busy ? "busy" : "idle", temper: Math.min(2, temperOf(p)) };
    }

    // ---- conversation

    /**
     * How willing someone is to talk just now. Above zero they will, and the more the longer.
     * Mostly it is a matter of how busy they are. The rest is character, mood and the player.
     */
    function willingness(p) {
      const moods = { happy: 12, laugh: 12, irritated: -22, upset: -14, startled: -6 };
      return (
        52 - p.who.busyness * 0.85 + off(p, "extraversion") * 14 + off(p, "agreeableness") * 12 +
        p.who.regard * 0.35 + (moods[p.mood?.kind] || 0) - (p.hurry ? 25 : 0) - (p.home.seat.rank - 1) * 2 * (1 - leaning(p.who)) + between(-8, 8)
      );
    }

    /**
     * The player wants a word. Returns null with nobody about, or { who, line, patience, spare }:
     * their opening words, and how many answers they are good for, 0 if they turn the player
     * away. `matters(who)` is how good a reason there is to see them: 1 for work of theirs, 2 for an emergency.
     */
    function startChat(player, matters = () => 0) {
      if (overture && inReach(overture.who, player)) return takeUp(player);
      const to = visit?.near && visit.room === player.room ? visit.who : whoIsBy(player, 70);
      if (!to) return null;
      const polite = clock - (to.pardonedAt ?? -999) < PARDONED;
      const tone = remarks.toneOf(Nature.face(to.who));
      const turnedAway = (kind, why = null, story = null) => {
        lookAt(to, player, 2);
        to.hello = 1.4;
        if (kind !== "elsewhere" && off(to, "neuroticism") > 0.2) feel(to, "irritated", 5);
        return { who: to, line: remarks.plain(kind, tone), patience: 0, why, story };
      };
      if (to === visit?.who) return turnedAway("not-a-chat", `${to.who.name} was there to speak to you about ${storyOf().over}. You tried to start a chat instead, and they wouldn't have it.`, storyOf().story);
      const [step] = to.plan;
      const caller = callerOn(to) ?? to.talk?.with ?? (step?.there && !step.over ? step.friend : null);
      if (caller && !step?.meeting && !step?.huddle && !hosting(to)) {
        // Ask nicely and they may turn to you. Whoever they were talking to can wait.
        const gives = polite && !step?.friend && !step?.attend && caller.home.seat.rank <= to.home.seat.rank && willingness(to) > -10 && random() < 0.65 + off(to, "agreeableness") * 0.3;
        if (!gives) {
          if (!polite) {
            const what = `breaking in while ${to.who.name} and ${caller.who.name} were talking`;
            wrong(to, "interrupted", 2, what);
            wrong(caller, "interrupted", 0.7, what);
            to.hurtAt += 0.01; // and is the one to apologise to
            noted("barge", to, `You spoke to ${to.who.name} while they were in the middle of talking to ${caller.who.name}, and without a "pardon me". They turned you away.`, 1, { present: [caller.who] });
          }
          return turnedAway("elsewhere", `They were in the middle of talking to ${caller.who.name}.${polite ? " You had said \"pardon me\" first." : ""}`);
        }
        if (to.talk) to.talk = to.talk.with.talk = null;
      } else if (to.talk || step?.meeting || step?.huddle || step?.friend || step?.attend || hosting(to)) return turnedAway("elsewhere", step?.meeting ? "They were in a meeting, or on their way to one." : "They were in the middle of something with somebody else.");
      if (to.nap) feel(to, "startled");
      to.nap = 0;
      const reason = matters(to.who);
      if (to.who.regard < -45 && reason < 2) {
        noted("cold", to, `${to.who.name} refused to talk to you, coldly.`, 1);
        return turnedAway("cold-shoulder");
      }
      // They've only just spoken, or said hello, and neither of them has forgotten it.
      const again = clock - (to.lastChat?.at ?? -999) < JUST_NOW && !to.lastChat.sour && clock - (to.hurtAt ?? -999) > SORE;
      const hello = !again && clock - (to.greetedAt ?? -999) < SAID_HELLO && FRIENDLY.includes(to.reply);
      to.returns = again ? (to.returns ?? 0) + 1 : 0;
      const crowded = isWoman(to) && crowds(player, to, wariness(to));
      const will = willingness(to) - (crowded ? 12 * wariness(to) : 0) - (clock - (to.refusedAt ?? -999) < 40 ? 15 : 0) + reason * 15 + (polite ? 14 : 0);
      const short = will <= 0 && reason < 2;
      if (short && again && to.returns > 2) {
        to.refusedAt = clock;
        noted("busy", to, `You went back to ${to.who.name} once more, and they had to get on.`);
        return turnedAway("again-no");
      }
      if (short && !again && !hello) {
        to.refusedAt = clock;
        if (!polite) wrong(to, "interrupted", 0.4, "disturbing them while they were busy");
        noted("busy", to, `You tried to talk to ${to.who.name}, who was busy and said so.`);
        return turnedAway("busy");
      }
      to.withPlayer = true;
      to.fidget = null;
      attendTo(to, player);
      const opening = crowded ? "opening-close" : again ? (short ? "again-busy" : "again") : short ? "hello-busy" : "opening";
      return { who: to, line: remarks.plain(opening, tone), patience: short ? 2 : Math.round(3 + Math.max(0, will) / 7), before: again ? "talk" : hello ? "hello" : null, why: polite ? "You had said \"pardon me\" first." : hello ? "You had said hello first." : null, spare: (last, abuse) => remarks.plain(abuse ? "abused" : last ? "parting" : "small-talk", tone) };
    }

    // ---- the other way about: somebody has something to say to the player

    /**
     * Now and then a colleague speaks first: mostly someone whose work meets the player's, and
     * who is the type. They only say a line. The player presses C to answer, or walks on.
     */
    function speakFirst(dt, player) {
      quiet -= dt;
      if (overture) {
        const { who } = overture;
        const here = inReach(who, player);
        if (!here || player.using || who.withPlayer || who === visit?.who || (overture.left -= dt) <= 0) {
          overture = null;
          quiet = Math.max(quiet, 90);
          if (who.withPlayer || player.using) return;
          // Not a word, and not so much as "sorry". Some shrug it off, and some keep a list.
          thinkWorse(who, off(who, "neuroticism") > 0 ? 1.6 : 0.6);
          if (random() < 0.45 + off(who, "neuroticism") * 0.4 - off(who, "agreeableness") * 0.2) crew.learn(who.who, `${who.who.name} tried to talk to them, and they ${here ? "acted as if nobody had spoken" : "just walked off"}.`, null, 0, false, -1);
          noted("ignored", who, `${who.who.name} spoke to you, and you ${here ? "didn't answer" : "walked on"}.`);
          return;
        }
        who.pause = Math.max(who.pause, 0.5);
        who.facing = Math.max(who.facing, 0.5);
        who.hello = Math.max(who.hello, 0.3);
        lookAt(who, player, 0.5);
        if (!who.seated) who.face = World.facingOf(who, player);
        return;
      }
      if (quiet > 0 || visit || player.using || player.running || (musing -= dt) > 0) return;
      musing = 1; // once a second is often enough to think about it
      if (settled.room !== player.room) Object.assign(settled, { room: player.room, since: clock });
      const [soon, more] = SOCIABLE[player.room] ?? [0, 1];
      const ease = clock - settled.since > soon ? more : 1;
      for (const p of near(player, more > 2 ? 85 : 75)) {
        const [step] = p.plan;
        if (p.talk || p.nap || p.hurry || p.wants || p.report || p.warnings || p.waiting || callerOn(p) || hosting(p)) continue;
        if (step && (!step.there || step.friend || step.meeting || step.huddle || step.party || step.chess) && !p.moving) continue;
        if (step && (step.friend || step.meeting || step.huddle || step.party || step.confront || step.getUp || step.attend || step.exit)) continue;
        if (p.who.regard < -15 || clock - (p.spokeFirst ?? -999) < 420 || clock - (p.hurtAt ?? -999) < SORE) continue;
        const work = player.work?.(p.who) ?? null;
        const talk = work ? null : player.talk?.(p.who) ?? null; // or they have heard something about the player
        if (player.atDesk && !work) continue; // they can see that you're working
        if (random() >= keenness(p, work, talk, ease, player.level ?? 0)) continue;
        p.spokeFirst = clock;
        const tone = remarks.toneOf(Nature.face(p.who));
        // Those who can't keep a thing to themselves needn't know you well.
        const gossip = !work && !talk && p.who.regard > -8 && random() < (p.who.traits.gossip - 35) / 85 ? tidbits.find(p.who, null, { aloud: true }) : null;
        const line = gossip ? remarks.plain("overture-gossip", tone) : remarks.plain(work ? "overture-work" : talk ? "overture-talk" : player.room === "break" ? "overture-break" : "overture", tone, { title: work?.title });
        speak(p, { line, work, talk, gossip });
        return;
      }
    }

    function speak(p, { line, work = null, talk = null, gossip = null }) {
      overture = { who: p, line, work, talk, gossip, left: 11 };
      remark = { kind: "overture", name: p.who.name, line };
    }
    /** Somebody lets the player in on what they were talking about: see whispers.js. */
    function confide(p, item, line) {
      if (overture || visit || p.withPlayer) return;
      p.spokeFirst = clock;
      speak(p, { line, gossip: { ...item, known: true } });
    }
    const inReach = (p, player) => p.room === player.room && gap(p, player) < HEARS;

    /** "Not now, sorry." Said politely, it costs nothing. */
    function decline(player) {
      const { who, work } = overture;
      overture = null;
      quiet = Math.max(quiet, 120);
      lookAt(who, player, 1.6);
      who.nod = 0.7;
      who.hello = 1.2;
      who.pause = Math.min(who.pause, 1);
      remark = { kind: "declined", name: who.who.name, line: remarks.plain(work ? "declined-work" : "declined", remarks.toneOf(Nature.face(who.who))) };
      noted("declined", who, `${who.who.name} wanted a chat, and you excused yourself politely.`);
      return who;
    }

    /** The chance in any one second that someone speaks up. */
    function keenness(p, work, talk, ease, level) {
      const { busyness, regard } = p.who;
      if (!work && !talk) {
        // For company's sake: the outgoing, the friendly and the indiscreet. The grand seldom
        // stop for a new apprentice, and rather more often for one who has got somewhere.
        const warmth = Math.max(0.05, 1 + off(p, "extraversion") * 1.1 + off(p, "agreeableness") * 0.4 + off(p, "gossip") * 0.5 + off(p, "openness") * 0.2 + regard / 60);
        const grand = p.home.seat.rank > 2 ? Math.min(1, 0.3 + level * 0.3) : 1;
        return 0.003 * ease * warmth * grand * Math.max(0.2, 1.2 - busyness / 90);
      }
      const character = Math.max(0.12, 1 + off(p, "extraversion") * 0.9 + off(p, "openness") * 0.3 + off(p, "gossip") * 0.3 + regard / 80);
      return (work ? 0.035 : 0.004 * (1 + talk.heat)) * character * Math.max(0.2, 1.2 - busyness / (work ? 180 : 90));
    }

    /** The player answers. Nobody who began a conversation is too busy for it. */
    function takeUp(player) {
      const { who, line, work, talk, gossip } = overture;
      overture = null;
      quiet = 150;
      who.withPlayer = true;
      who.fidget = null;
      attendTo(who, player);
      const tone = remarks.toneOf(Nature.face(who.who));
      return { who, line, patience: Math.round(6 + Math.max(0, willingness(who)) / 9), began: { title: work?.title ?? null, talk: talk ?? null, gossip: gossip ?? null }, spare: (last, abuse) => remarks.plain(abuse ? "abused" : last ? "parting" : "small-talk", tone) };
    }

    // ---- waiting for the player to finish with somebody

    /** Seconds that someone will stand waiting while the player talks to whoever they came for. */
    function patienceInLine(p) {
      const { busyness, regard } = p.who;
      const seconds = 45 * (1 - off(p, "neuroticism") * 0.5 + off(p, "agreeableness") * 0.3) * (1 - (busyness - 50) / 150) * (1 + regard / 200) * (p.hurry ? 0.5 : 1);
      return Math.max(12, Math.min(110, seconds));
    }
    /** They have had enough of it, and it is the player's doing. */
    function gaveUp(p, friend) {
      wrong(p, "waiting", 3, `keeping them standing while you talked to ${friend.who.name}`);
      crew.learn(p.who, `They kept ${friend.who.name} talking while ${p.who.name} stood there waiting.`, null, 0, false, -1);
      feel(p, "irritated");
      noted("queue", p, `${p.who.name} stood waiting to speak to ${friend.who.name} while you talked, and in the end gave up and left.`, 1, { present: [friend.who] });
    }
    /** What a face shows after something has been said to it. Anyone could see it. */
    function show(p, points) {
      if (points <= -3) feel(p, off(p, "agreeableness") > 0.15 ? "upset" : "irritated", between(8, 14));
      else if (points >= 4) feel(p, "happy", between(6, 12));
    }

    /** Stay put and look at them. */
    function attendTo(p, player) {
      if (!player || player.room !== p.room || gap(p, player) > 95) {
        endChat(p);
        return;
      }
      p.pause = Math.max(p.pause, 0.5);
      p.facing = Math.max(p.facing, 0.5);
      p.chatting = 0.5;
      p.wants = false;
      lookAt(p, player, 0.5);
      if (!p.seated) p.face = World.facingOf(p, player);
    }

    /** `sour` is whether it ended badly, in which case nobody is glad to see you back. */
    function endChat(p, sour = false) {
      p.lastChat = { at: clock, sour: sour || Boolean(p.lastChat?.sour && clock - p.lastChat.at < 1) };
      p.withPlayer = false;
      p.pause = 0;
      p.nod = 0.7;
      p.stared = 0; // looking at someone while they talk to you isn't staring
      quiet = Math.max(quiet, 60);
    }

    // ---- personal space

    /** How quick someone is to mind being stood over: about 1, more for the wary. */
    function wariness(p) {
      const { age, sex, regard } = p.who;
      const young = sex === "woman" ? AGE_WARY[age] || 0 : 0;
      const wary = 1 + real(p, "neuroticism") * 0.5 - real(p, "agreeableness") * 0.3 + young - regard / 80 + leaning(p.who) * 0.25;
      return Math.max(0.35, Math.min(2.4, wary));
    }
    const isWoman = (p) => p.who.sex === "woman";

    /** Is the player too close to this person, by their lights? */
    function crowds(player, p, wary) {
      if (p.room !== player.room || p.nap || p.wants || p === visit?.who) return false;
      if (player.sitting || (player.using && !p.withPlayer)) return false;
      if (p.moving !== player.moving) return false; // one of them is only passing by
      const distance = gap(p, player);
      if (p.withPlayer && p.who.regard >= 0 && !isWoman(p)) return distance < ON_TOP; // a welcome chat
      if (isWoman(p)) return distance < IN_THEIR_FACE + Math.min(4, wary * 2);
      const [dx, dy] = World.DIRS[player.face] || [0, 0];
      return distance < IN_THEIR_FACE && (p.x - player.x) * dx + (p.y - player.y) * dy > 0;
    }

    /**
     * An arm's length away: near enough for the touchy to say something, and not near enough
     * for them to be right. They say it once, and nothing comes of it.
     */
    function fusses(player, p, wary, dt) {
      const near = isWoman(p) && wary > 0.9 && !p.warnings && !p.fussed && !p.close && p.room === player.room &&
        !player.moving && !p.moving && !player.sitting && (p.withPlayer || !player.using) && !p.nap && !p.wants &&
        p !== visit?.who && !visit?.near && !p.plan[0]?.meeting && gap(p, player) < 36 + Math.min(6, wary * 3);
      p.hemmed = near ? (p.hemmed || 0) + dt : 0;
      if (p.hemmed < 18 / wary || !near) return;
      p.fussed = true;
      if (random() > 0.35) return; // most of them let it pass
      lookAt(p, player, 2);
      p.hello = 1.6;
      remark = { kind: "fussing", text: remarks.other("fussing", remarks.toneOf(Nature.face(p.who))), from: p.who.name };
    }

    /** Or staring at a woman from further off, which staff.js keeps count of. */
    const ogles = (player, p, wary) =>
      isWoman(p) && p.room === player.room && p.ogled && p.stared > 6 / wary && !p.nap && !p.wants && !p.withPlayer &&
      !player.moving && !player.sitting && !player.using && !p.talk && !p.plan[0]?.meeting && p !== visit?.who;

    /** Standing at something people have reason to stand at. */
    function atSomething({ room, x, y }) {
      return rooms[room].uses.some(({ kind, area: [left, top, w, h] }) =>
        !["chair", "sofa", "stool"].includes(kind) && x > left - 20 && x < left + w + 20 && y > top - 20 && y < top + h + 24);
    }
    /** Are they what the player is looking at, more or less? */
    function faces(player, p) {
      const [dx, dy] = World.DIRS[player.face] || [0, 0];
      return (p.x - player.x) * dx + (p.y - player.y) * dy > gap(p, player) * 0.6;
    }

    /**
     * Stand too close to someone and they notice, then mind. A woman takes it for
     * harassment. She says so, or says nothing and goes straight to her supervisor. A man
     * takes about twice as long over it: a look, a scowl, and only then words. Walking past
     * is nothing, nor is waiting at the printer, and with your back turned it takes far longer.
     * Only being right on top of them counts. At an arm's length the worst is a remark.
     */
    function personalSpace(dt, player) {
      errand = !player.moving && atSomething(player) ? errand + dt : 0;
      const excused = errand > 0 && errand < ERRAND;
      const inHand = visit?.near; // somebody is dealing with the player, so the rest let them
      for (const p of people) {
        const wary = wariness(p);
        const close = (p.close = crowds(player, p, wary));
        if (!excused) fusses(player, p, wary, dt);
        if (excused || (inHand && !p.warnings) || (!close && !ogles(player, p, wary))) {
          p.crowded = Math.max(0, (p.crowded || 0) - dt * 1.5);
          if (!p.crowded) p.uneasy = 0;
          continue;
        }
        const base = (!isWoman(p) ? 10 : close ? 4.5 : 15) / wary;
        const limit = p.withPlayer ? Math.min(16, base * 1.6) : base; // a chat buys a little time
        p.crowded = (p.crowded || 0) + dt * (faces(player, p) ? 1 : 0.35);
        thinkWorse(p, 0.3 * dt);
        if (p.crowded > limit * 0.4 && !p.uneasy) {
          p.uneasy = 1;
          lookAt(p, player, 2);
        } else if (p.crowded > limit * 0.7 && p.uneasy === 1) {
          p.uneasy = 2;
          lookAt(p, player, 2);
          feel(p, "irritated", 5);
        } else if (p.crowded > limit) {
          p.crowded = 0;
          p.uneasy = 1;
          object(p, player, wary, close);
        }
      }
      // This matters more than a word about loitering.
      const waiting = !visit || (visit.phase === "talk" && !visit.climbed);
      const next = waiting && people.find((p) => p.report && !p.withPlayer && canCome(p));
      if (!next) return;
      if (visit) dismiss();
      report(next, player);
    }

    /** They have had enough: a word, or a report. */
    function object(p, player, wary, close) {
      if (p.report) return; // that decision is made
      p.warnings ??= 0;
      thinkWorse(p, 4);
      const woman = isWoman(p);
      crew.learn(p.who, woman ? `They were leering at ${p.who.name}. A bit of a pervert.` : `They got right in ${p.who.name}'s face.`, null, 0, false, woman ? -6 : -3);
      const silent = woman && !p.withPlayer && random() < off(p, "neuroticism") * 0.6 + (wary - 1) * 0.5 - 0.1;
      const most = woman ? (wary > 1.5 ? 1 : wary > 0.9 ? 2 : 3) : 3;
      if (silent || (p.warnings >= most && !p.withPlayer)) {
        p.report = silent ? "silent" : woman ? "reporting-woman" : "reporting";
        if (p.withPlayer) endChat(p);
        return;
      }
      lookAt(p, player, 3);
      feel(p, "irritated");
      p.hello = 2.4;
      wrong(p, "crowding", 0, close ? "standing much too close" : "staring at them");
      noted("close", p, close ? `You stood much too close to ${p.who.name}, who told you so.` : `You kept staring at ${p.who.name}, who told you to stop.`, 2);
      p.tooClose ??= new Set();
      const tone = remarks.toneOf(Nature.face(p.who));
      const stage = Math.min(2, p.warnings);
      const text = p.withPlayer && woman ? remarks.other("breaking-off", tone)
        : close ? remarks.tooClose(p.who.sex, tone, stage, p.tooClose) : remarks.leering(tone, stage, p.tooClose);
      if (text) remark = { kind: "too-close", text, from: p.who.name, sex: p.who.sex, stage: p.warnings };
      p.warnings++;
    }

    /** It goes to the supervisor. A second report starts a step higher, and a third at the top. */
    function report(p, player) {
      const how = p.report;
      p.report = null;
      thinkWorse(p, 8);
      const { sex } = p.who;
      const file = p.file ?? {
        by: p.who, kind: sex === "woman" ? "leering" : "crowding", gravity: 2, time: clock, heard: [], status: "open", buriedBy: null, outcome: null,
        warned: p.warnings || 0, // times they told the player first
        gist: sex === "woman" ? "leered at her, kept staring and stood far too close" : "kept getting right in his face",
      };
      const before = crew.cases.findLast((c) => c.kind === "leering" && c.by !== p.who)?.by;
      if (!p.file) crew.cases.push(file);
      visit = { room: player.room, x: player.x, y: player.y, topic: { victim: p, sex, file, words: file.kind === "words", before } };
      p.file = null;
      begin(p);
      if (superiors(p).length) {
        goAbove(player, false, how);
        return;
      }
      visit.climbed = true; // the CEO deals with it in person
      visit.topic.file.status = "heard";
      approach(p);
    }

    // ---- cases: something unforgivable was said

    /**
     * `p` has been told something terrible: see createTalk for `offence`. They report it,
     * except that a conservative may sooner despise the player in private, unless it was
     * unforgivable.
     */
    function accuse(p, { quote, gist, gravity }, player) {
      const shrug = -leaning(p.who) - 0.1;
      const keeps = gravity < 3 && shrug > 0 && random() < shrug * 0.6;
      const file = { kind: "words", by: p.who, quote, gist, gravity, time: clock, heard: [], status: "open", buriedBy: null, outcome: null };
      if (!keeps) crew.cases.push(file);
      const news = `They said something ${gravity > 2 ? "unforgivable" : "terrible"} to ${p.who.name}${gist ? `: ${gist.replace(/\.$/, "")}` : ""}.`;
      crew.think(p.who, gravity > 2 ? -45 : -25);
      crew.learn(p.who, news, null, 0, true);
      feel(p, off(p, "neuroticism") > 0 ? "upset" : "irritated", 12);
      // And so did everybody at the next desk.
      for (const q of near(player, 80)) {
        if (q === p || q.nap) continue;
        lookAt(q, player, 3);
        crew.learn(q.who, news, null, 0, true);
        crew.think(q.who, crew.isEnemy(q.who, p.who) ? -3 : crew.isAlly(q.who, p.who) ? -15 : -8);
      }
      if (keeps) return;
      p.report = "reporting-words";
      p.file = file;
    }

    /**
     * Something short of an offence, but not nothing: `manner` is "creepy", "weird" or "rude".
     * Most people don't report it but tell others instead. The progressive may well report
     * it all the same, above all if it was creepy.
     */
    function slip(p, { manner, gist, quote }, player) {
      const zeal = leaning(p.who) - 0.1;
      if (manner !== "weird" && zeal > 0 && random() < zeal * (manner === "creepy" ? 0.7 : 0.3)) {
        accuse(p, { quote, gist, gravity: 2 }, player);
        return;
      }
      const sting = { creepy: -7, weird: -3, rude: -4 }[manner];
      const news = `They said something ${manner} to ${p.who.name}${gist ? `: ${gist.replace(/\.$/, "")}` : ""}.`;
      crew.think(p.who, sting);
      crew.learn(p.who, news, null, 0, false, sting);
      for (const q of near(player, 80)) {
        if (q === p || q.nap || random() > 0.5) continue;
        lookAt(q, player, 2);
        crew.think(q.who, sting / 2);
        crew.learn(q.who, news, null, 0, false, sting);
      }
    }

    /** How likely a boss is to let a complaint about the player drop. Most like nobody that much. */
    function buries(boss, { by, gravity }) {
      const loyalty = crew.isAlly(boss.who, by) ? 0.35 : crew.isEnemy(boss.who, by) ? -0.25 : 0;
      const chance = (boss.who.regard - 8) / 40 - (gravity - 2) * 0.3 - off(boss, "integrity") * 0.15 - loyalty - leaning(boss.who) * 0.2;
      return random() < Math.min(0.9, chance);
    }

    /** A complaint has reached this boss, who passes it up, buries it or, at the top, deals with it. */
    function consider(boss) {
      const { file } = visit.topic;
      file.heard.push(boss.who);
      const top = boss.home.seat.rank === 4;
      const buried = !top && buries(boss, file);
      crew.learn(boss.who, `They said something terrible to ${file.by.name}${file.gist ? `: ${file.gist.replace(/\.$/, "")}` : ""}.`, file.by, 1, true);
      if (buried) {
        Object.assign(file, { status: "buried", buriedBy: boss.who });
        crew.think(file.by, -5);
        crew.sway(file.by, boss.who, -8); // who will remember being fobbed off
        visit.quiet = true;
      } else crew.think(boss.who, file.gravity * -6);
      if (top) file.status = "heard";
      if (top || buried) approach(boss);
      else goAbove(null, false, "silent");
    }

    /**
     * The CEO is standing in front of the player. game.js takes it from here, as a
     * conversation, and closeHearing() says how it went.
     */
    function hold() {
      const { who, topic, tone } = visit;
      const { kind, by } = topic.file;
      const line = kind === "words" ? remarks.plain("hearing", tone)
        : by === who.who ? remarks.tooClose(topic.sex, tone, 2).slice(1, -1)
          : kind === "leering" ? remarks.plain("hearing-leer", tone, { name: by.first })
            : remarks.complaint("man", 4, tone, 0, undefined, { name: by.first }).slice(1, -1);
      visit.hearing = true;
      who.withPlayer = true;
      remark = {
        kind: "hearing", who, line,
        // The busy want it over with. Nobody gets fewer than four answers.
        patience: Math.max(4, Math.round(8 - who.who.busyness / 25 + off(who, "agreeableness"))),
        spare: (last, abuse, believed) => remarks.plain(believed ? "hearing-believed" : last ? "hearing-over" : "hearing-reply", tone),
        hearing: { file: topic.file, warnings: toldByCeo },
      };
    }

    const deed = ({ kind, by }, ceo) => {
      const whom = by === ceo.who ? "the CEO" : by.name;
      return kind === "leering" ? `leering at ${whom}` : kind === "crowding" ? `squaring up to ${whom}` : `saying terrible things to ${whom}`;
    };

    /** `verdict` is the CEO's, or null if the player cut it short, which never helps. */
    function closeHearing(verdict, player) {
      if (!visit?.hearing) return;
      const { who, topic: { file } } = visit;
      who.withPlayer = false;
      who.pause = 0;
      if (!verdict) thinkWorse(who, 10);
      let outcome = verdict || (toldByCeo ? "fired" : "warning");
      // Nobody is fired without a warning, unless it was past all forgiving.
      if (outcome === "fired" && !toldByCeo && !(file.gravity > 2 && who.who.regard < 0)) outcome = "warning";
      file.outcome = outcome;
      if (outcome === "let_off") {
        if (file.kind === "leering") {
          // It was her word against the player's. She won't thank either of them.
          crew.learn(who.who, `They swore they never leered at ${file.by.name}, and I believed them.`);
          crew.learn(file.by, "The CEO took their word over mine.");
          crew.think(file.by, -5);
          crew.sway(file.by, who.who, -10);
          for (const q of people) q.toldOff = false; // as if it had never come up
        }
        dismiss();
        return;
      }
      witness(who, `The CEO had to tell them off for ${deed(file, who)}.`);
      if (outcome === "fired") {
        fire(player, `was warned, and went on ${deed(file, who)}`);
        return;
      }
      toldByCeo++;
      if (!verdict) tell(player, "warning", other("warning-close"));
      dismiss();
    }

    // ---- acting normal

    /** How odd the player has been looking, and whether anything is being done about it. */
    function watch(dt, player) {
      const { room, x, y } = player;
      if (room !== conduct.room) {
        // A new room is a clean slate, more or less.
        Object.assign(conduct, { room, x, y, progress: clock, arrived: clock });
        conduct.oddness *= 0.3;
      }
      if (Math.hypot(x - conduct.x, y - conduct.y) > 45) Object.assign(conduct, { x, y, progress: clock });
      const occupied = player.sitting || player.using;
      if (occupied) Object.assign(conduct, { x, y, progress: clock, arrived: clock });
      // Standing about, pacing on the spot, or wandering round and round with no purpose.
      const idle = clock - conduct.progress > 4;
      const aimless = clock - conduct.arrived > AT_A_LOSS;
      const rate = LOITERING[room] ?? 1;
      const change = occupied ? -3 : idle ? rate : aimless ? rate * 0.6 : -1.5;
      conduct.oddness = Math.max(0, Math.min(MOST, conduct.oddness + change * dt));
      conduct.normal = occupied || (!idle && !aimless);
      if (!conduct.normal && rate && conduct.oddness > GRACE) thinkLess(dt * rate, player);
    }

    /** Someone nearby has seen enough and goes over. */
    function haveAWord(player) {
      const free = people.filter(
        (p) => p.room === player.room && atDesk(p) && !p.talk && !p.nap && conduct.oddness >= patience(p),
      );
      if (!free.length) return;
      // Usually whoever is closest, and seldom the director in person.
      // Sticklers and the quarrelsome volunteer.
      const zeal = (p) => (off(p, "integrity") - off(p, "agreeableness")) * 30;
      const cost = (p) => gap(p, player) + (p.home.seat.rank > 2 ? 90 : 0) - zeal(p) + between(0, 50);
      const costs = new Map(free.map((p) => [p, cost(p)]));
      const [who] = free.sort((a, b) => costs.get(a) - costs.get(b));
      visit = { room: player.room, x: player.x, y: player.y, pacing: clock - conduct.progress <= 4 };
      begin(who);
      approach(who);
      lookAt(who, player, 3);
    }

    /** It is this person's turn to deal with the player. */
    function begin(who) {
      const traits = Nature.face(who.who);
      Object.assign(visit, {
        who, phase: "talk", // or "fetch" and "wait" while the next one up is on the way
        voice: remarks.voiceOf(traits), tone: remarks.toneOf(traits), said: new Set(),
        leaps: leapfrogs(who), waited: 0, // seconds spent trying to get hold of their boss
        stage: 0, // how often they have asked
        next: 0, calm: 0, near: false, called: null, pleaded: null, warned: false,
        released: false, // the player has heard them out and may go
        walked: 0, caught: 0, chased: 0, // times the player walked off, and what came of it
      });
    }

    /** Go over to the player. The receptionist can't leave the desk, and doesn't need to. */
    function approach(who) {
      visit.near = who.home.seat.role === "receptionist";
      if (!visit.near) send(who, { room: visit.room, confront: visit });
    }

    // ---- up the chain of command

    /** Everyone above someone, nearest first: team lead, head of department, CEO. */
    function superiors(p) {
      // Reception answers to the office manager.
      const [dept, team] = p.home.room === "lobby" ? ["hr", "Office"] : [p.home.room, p.home.seat.team];
      return people
        .filter((q) => {
          const { rank } = q.home.seat;
          if (rank <= p.home.seat.rank) return false;
          return rank === 4 || (q.home.room === dept && (rank === 3 || (rank === 2 && q.home.seat.team === team)));
        })
        .sort((a, b) => a.home.seat.rank - b.home.seat.rank);
    }
    /** At their desk, or about the building and not in the middle of anything with anyone. */
    const canCome = (p) =>
      !p.talk && !p.nap && !p.chatting &&
      (atDesk(p) || (p.plan.length && !p.plan.some((s) => s.meeting || s.huddle || s.party || s.invites)));
    /** Or at their own desk with company, who will just have to wait. */
    const canBeDraggedOut = (p) => p.seated === p.home.seat && !p.plan.length && !p.nap && !hosting(p);
    /**
     * Whether someone goes over their boss's head. Only those who can't stand the player,
     * the very highly strung, the very disagreeable and the progressive ever do. The
     * conservative and the scrupulous believe in going through the proper channels.
     */
    const leapfrogs = (p) => {
      const over = (by, limit) => Math.max(0, by - limit);
      const chance = over(-p.who.regard, 45) / 60 + over(real(p, "neuroticism"), 0.4) * 0.7 + over(-real(p, "agreeableness"), 0.4) * 0.7 +
        over(leaning(p.who), 0.2) * 0.5 - over(-leaning(p.who), 0) * 0.4 - over(off(p, "integrity"), 0) * 0.3;
      return random() < Math.min(0.7, chance);
    };
    /** Who this visitor reports to, nearest first. */
    const lineUp = (p) => {
      const line = superiors(p);
      return visit.leaps && line.length > 1 ? line.slice(1) : line;
    };
    /**
     * Whoever is next in line, if they can come. An `urgent` matter interrupts them at their
     * desk, and otherwise waits for them. Only after three minutes of that does it go further up.
     */
    const nextUp = (p, urgent) => {
      const [boss, ...others] = lineUp(p);
      if (!boss) return undefined;
      if (canCome(boss) || (urgent && canBeDraggedOut(boss))) return boss;
      return urgent && visit.waited > 180 ? others.find(canCome) ?? others.find(canBeDraggedOut) : undefined;
    };

    /** Say something, if the player is there to hear it. */
    function tell(player, kind, text, more = {}) {
      const { who } = visit;
      if (!text || who.room !== player.room) return;
      const title = visit.climbed ? `${who.who.job.title}: ` : "";
      remark = { kind, text: title + text, rank: who.home.seat.rank, ...more };
      noted("told-off", who, `${saidWhy(kind, more.stage ?? 0)}: ${text}`, ["satisfied", "releasing", "burying"].includes(kind) ? 0 : visit.climbed ? 2 : 1, storyOf());
      who.hello = 2.4;
    }
    /** What the visit is about, in words that anybody watching could have used. */
    function about() {
      const { topic } = visit;
      if (!topic) return `${visit.pacing ? "wandering about" : "standing about"} in ${place(visit.room)} with nothing to do`;
      return topic.words ? `what you'd said to ${topic.file.by.name}` : `standing too close to ${topic.victim.who.name}, or staring`;
    }
    const storyOf = () => ({ story: (visit.story ??= `${Date.now().toString(36)}-${++stories}`), over: (visit.reason ??= about()) });
    /** Why somebody says what they say: the words alone may sound like part of some other quarrel. */
    function saidWhy(kind, stage) {
      const { name, job } = visit.who.who;
      const over = storyOf().over;
      const who = `${name} (${job.title})`;
      if (kind === "loitering") return stage ? `You hadn't moved on, so ${name} spoke to you about it again, the ${["second", "third", "fourth", "fifth"][stage - 1] ?? "umpteenth"} time` : `${who} came over because you were ${over}, and wanted you to move on or get on with something. They said`;
      if (kind === "scolding") return stage ? `${name} went on about it` : `${who} had been told about you, and came to have it out with you about ${over}`;
      return {
        fetching: `${name} had had enough, and went to get somebody more senior, over ${over}`, chasing: `You had walked off while ${name} was telling you off, and they came after you`, releasing: `${name} had said their piece and wanted you to go`,
        warning: `${name} gave you a warning, over ${over}`, satisfied: `You moved on or got on with something, and ${name} was content`, burying: `${who} had heard a complaint about ${over}, and chose to let it drop`,
      }[kind] ?? `${name} said to you, over ${over}`;
    }
    const other = (kind, boss) =>
      remarks.other(kind, visit.tone, { boss: boss?.who.job.title, name: visit.topic?.victim.who.first });

    /**
     * Enough. They go and get their supervisor, or if the player has `walked` out on
     * them, their supervisor hears about that. `how` is for a report of crowding: "reporting",
     * or "silent" for not a word to the player. Returns false if nobody is free.
     */
    function goAbove(player, walked = false, how = null) {
      const { who } = visit;
      const boss = nextUp(who, walked || how || visit.stage > 5);
      const [above] = lineUp(who);
      if (!above) return false;
      // With everyone in meetings they carry on alone, but not for ever. The boss will be told.
      if (!boss && !walked && !how && visit.stage < 7) return false;
      if (how !== "silent") tell(player, "fetching", other(walked ? "walked-out" : how || "fetching", boss || above));
      visit.phase = "fetch";
      visit.called = boss;
      visit.next = 90; // give up on the walk after this, and shout
      visit.phoned = !boss || who.home.seat.role === "receptionist" || !atDesk(boss);
      if (visit.phoned) {
        visit.next = 5;
        who.nextHabit = "phone";
        who.nextFidget = 0;
        return true;
      }
      const [x, y, face] = boss.home.seat.visit;
      const call = visit;
      send(who, {
        room: boss.home.room, thing: boss, friend: boss, stop: [x, y], face, seconds: 3,
        // Unless somebody has come in the meantime.
        fetched: () => visit === call && visit.who === who && visit.phase === "fetch" && summon(),
      });
      return true;
    }

    /** The supervisor has been told, and comes to find the player, wherever that is. */
    function summon() {
      const { called } = visit;
      const boss = (called?.seated === called?.home.seat && called) || nextUp(visit.who, true);
      if (!boss) {
        Object.assign(visit, { phase: "wait", next: 2 });
        return;
      }
      begin(boss);
      visit.climbed = true;
      if (visit.topic?.words) {
        consider(boss);
        return;
      }
      if (visit.topic) {
        const { file } = visit.topic;
        file.heard.push(boss.who);
        const top = boss.home.seat.rank === 4;
        file.status = top ? "heard" : "told off";
        if (boss.toldOff && !top) {
          thinkWorse(boss, 6);
          goAbove(null, false, "silent"); // once was enough: let somebody bigger try
          return;
        }
        boss.toldOff = true;
      }
      thinkWorse(boss, 6); // they were in the middle of something
      approach(boss);
    }

    function runVisit(dt, player) {
      visit.next -= dt;
      if (visit.phase !== "talk") runFetching(dt, player);
      else if (visit.climbed) runBoss(dt, player);
      else runColleague(dt, player);
    }

    /** From here on it is official, and walking away won't stop it. */
    function runFetching(dt, player) {
      const { who } = visit;
      visit.waited += dt;
      visit.room = player.room;
      // Went to fetch someone who had left by the time they arrived? Then wait for them.
      const lost = visit.phase === "fetch" && !visit.phoned && !who.plan.some((step) => step.fetched);
      if (lost || visit.next <= 0) summon();
    }

    /** Once the player gets on with something for a moment, and not a moment sooner. */
    function behaving(dt, player) {
      const movedOn = Math.hypot(player.x - visit.x, player.y - visit.y) > 45;
      visit.calm = conduct.normal && (movedOn || player.sitting || player.using) ? visit.calm + dt : 0;
      return visit.calm >= 1.2;
    }

    /** Colleagues ask five times, each less politely than the last. Then they fetch someone. */
    function runColleague(dt, player) {
      const { who } = visit;
      const gone = player.room !== visit.room;
      if (gone || behaving(dt, player)) {
        const { stage } = visit;
        if (gone && stage) noted("told-off", who, "You left the room, and that was the end of it.", 0, storyOf());
        dismiss(!gone && visit.near && player);
        if (stage < 3 && random() < 0.5 - off(who, "neuroticism") * 0.5) feel(who, "happy", 5);
        return;
      }
      if (!visit.near) {
        visit.next = 0;
        return;
      }
      lookAt(who, player, 0.5);
      if (visit.next > 0) return;
      if (visit.stage > 4 && goAbove(player)) return;
      if (visit.stage > 1 || temperOf(who) > 1) feel(who, "irritated");
      if (visit.stage > 1) stare(player);
      if (visit.stage === 2) crew.learn(who.who, `They hang about in ${place(player.room)} with nothing to do.`);
      // With nobody to fetch they use up what they have left to say, and then just glare.
      tell(player, "loitering", remarks.loitering(visit.voice, Math.min(4, visit.stage), visit.said), { stage: visit.stage });
      visit.stage++;
      visit.next = pauseOf(who);
    }

    const pauseOf = (who) => between(9, 13) * (1 - off(who, "neuroticism") * 0.35);
    /** Everyone who sees it, and the one it happened to, has something to tell the others. */
    function witness(p, text) {
      for (const q of [p, ...near(p, 110)]) if (!q.nap) crew.learn(q.who, text);
    }
    const place = (room) => talkParts.PLACES[room] || "the office";

    const offence = (player) =>
      !visit.topic ? `loitering in ${place(player.room)}`
        : visit.topic.sex === "woman" ? `leering at ${visit.topic.victim.who.name}` : `squaring up to ${visit.topic.victim.who.name}`;

    const stare = (player) => {
      for (const p of near(visit.who, 110).slice(0, 3)) lookAt(p, player, 2.5);
    };

    /**
     * Someone with authority wants to be heard out. Stand there and take it, and they let
     * you go. Walk off and they come after you; do it again and it goes to their boss.
     */
    function runBoss(dt, player) {
      const { who } = visit;
      visit.room = player.room;
      if (visit.hearing) return; // until closeHearing()
      const here = who.room === player.room;
      if (visit.near && here && gap(who, player) < 75) hearOut(dt, player);
      else if (!visit.near) chase(dt, player);
      else if (visit.released) dismiss();
      else walkedOut(player);
    }

    function walkedOut(player) {
      if (visit.quiet) {
        dismiss(); // a favour, and it will keep
        return;
      }
      visit.walked++;
      witness(visit.who, `They walked off while ${visit.who.who.name} was telling them off.`);
      thinkWorse(visit.who, 10);
      feel(visit.who, "irritated");
      const top = visit.who.home.seat.rank === 4;
      if (visit.walked > (top ? 2 : 1)) {
        if (top) fire(player, "walked out on the CEO three times");
        else goAbove(player, true);
        return;
      }
      Object.assign(visit, { near: false, chased: 0 });
    }

    /** After them. A boss who can't catch the player soon enough has been ignored. */
    function chase(dt, player) {
      const { who } = visit;
      visit.chased += dt;
      visit.next = Math.max(visit.next, 0);
      if (visit.chased > (visit.walked ? 40 : 100)) {
        walkedOut(player);
        return;
      }
      const after = who.plan.find((step) => step.confront);
      if (after?.room !== player.room && (visit.look = (visit.look || 0) - dt) <= 0) {
        visit.look = 0.5;
        approach(who);
      }
    }

    function hearOut(dt, player) {
      const { who } = visit;
      lookAt(who, player, 0.5);
      if (visit.released && behaving(dt, player)) {
        dismiss(player);
        return;
      }
      if (visit.next > 0) return;
      const top = who.home.seat.rank === 4;
      if (visit.quiet) {
        who.nod = 0.7;
        tell(player, "burying", other("burying"));
        dismiss();
        return;
      }
      if (visit.topic && top) {
        if (!player.using) hold();
        return;
      }
      if (visit.released && visit.topic) {
        dismiss(); // it was never about standing still
        return;
      }
      feel(who, "irritated");
      stare(player);
      visit.next = pauseOf(who);
      if (visit.caught < visit.walked) {
        visit.caught = visit.walked;
        // Walking out on the CEO twice is as far as anyone gets.
        if (top && visit.walked > 1) warn(player);
        else tell(player, "chasing", other("chasing"));
        visit.next *= 0.7;
        return;
      }
      if (!visit.released && (visit.stage === 1 || visit.warned)) {
        visit.released = true;
        Object.assign(visit, { x: player.x, y: player.y, calm: 0 });
        tell(player, "releasing", other(!visit.topic ? "releasing" : visit.topic.sex === "woman" ? "releasing-woman" : "releasing-close"));
        return;
      }
      if (visit.warned) {
        fire(player, "ignored the CEO, at length and in person");
        return;
      }
      if (visit.stage === 0) witness(who, `${who.who.name} had to tell them off for ${offence(player)}.`);
      if (visit.stage > 2) {
        if (top) {
          warn(player);
          return;
        }
        if (goAbove(player)) return;
      }
      tell(player, "scolding", scolding(who), { stage: visit.stage, about: visit.topic?.sex });
      visit.stage++;
    }

    function scolding(who) {
      const { topic, tone, said } = visit;
      const stage = Math.min(2, visit.stage);
      const { rank } = who.home.seat;
      if (!topic) return remarks.scolding(rank, tone, stage, said);
      return remarks.complaint(topic.sex, rank, tone, stage, said, { name: topic.victim.who.first, before: topic.before?.first });
    }

    function warn(player) {
      visit.warned = true;
      tell(player, "warning", other(visit.topic ? "warning-close" : "warning"));
    }

    function fire(player, reason) {
      const { who } = visit;
      remark = { kind: "fired", text: remarks.other("fired", visit.tone), by: who.who.name, reason };
      thinkWorse(who, 100);
      dismiss();
    }

    /** That will do. They go back to work, with a word for the player if one is given. */
    function dismiss(player) {
      const { who } = visit;
      visit.over = true;
      if (player) {
        if (!visit.topic) tell(player, "satisfied", other("satisfied"));
        who.hello = 1.2;
        who.nod = 0.7;
      }
      conduct.oddness = Math.min(conduct.oddness, ENOUGH * 0.3);
      visit = null;
    }

    /** The visitor's part: walk up to the player and stay with them. True when done. */
    function confront(who, step, dt, player, { floor, walkTo }) {
      const { confront: call } = step;
      if (call.over || call.who !== who || call.phase !== "talk" || !player || player.room !== who.room) return true;
      const distance = gap(who, player);
      if (distance < 30) {
        call.near = true;
        const angle = Math.atan2(player.y - who.y, player.x - who.x);
        who.face = COMPASS[(Math.round(angle / (Math.PI / 4)) + 8) % 8];
        return false;
      }
      if (call.near && distance < 46) return false; // no need to crowd them
      // Find the player again every so often, unless busy getting round somebody.
      if ((step.look = (step.look || 0) - dt) <= 0 && !(who.blocked > 0 && step.path)) {
        step.look = 0.7;
        const side = Math.sign(who.x - player.x) || 1;
        const beside = [side * 22, -side * 22].map((dx) => ({ x: player.x + dx, y: player.y }));
        const to = beside.find((p) => findPath(floor, who, p, 6)) || player;
        Object.assign(step, { path: null, to: [to.x, to.y] });
      }
      walkTo(who, step, step.to, dt, player);
      return false;
    }

    // ---- running indoors

    /** Someone pelting through an office turns heads. Up close, it gets a reaction. */
    function running(dt, player) {
      // A few hurried steps are nothing. It takes a moment to register.
      run = player.running && player.moving ? run + dt : Math.max(0, run - dt * 2);
      if (run < 0.35) return;
      conduct.oddness = Math.min(MOST, conduct.oddness + dt * 0.6);
      for (const p of near(player, 110)) {
        const last = p.sawRun ?? -999;
        if (clock - last < 12 || p.nap || p === visit?.who) continue;
        const distance = gap(p, player);
        const alone = !p.talk && !p.plan[0]?.meeting;
        // The nearer it is the harder to miss, even in the middle of something.
        if (random() > dt * (distance < 45 ? 6 : 2) * (alone ? 1 : 0.6)) continue;
        p.runs = clock - last < 90 ? (p.runs || 0) + 1 : 1;
        p.sawRun = clock;
        reactToRunning(p, player, distance);
      }
    }

    function reactToRunning(p, player, distance) {
      const rank = p.home.seat.rank;
      const roll = random();
      lookAt(p, player, between(1.6, 3)); // and they follow you with their eyes
      if (distance < 34 && p.moving) p.pause = Math.max(p.pause, 0.8); // let them past
      if (rank > 2 || p.runs > 2) {
        // Those in charge disapprove. So does anyone who has seen it three times.
        if (roll < 0.75) feel(p, "irritated");
        crew.learn(p.who, "They run about the office.");
        if (roll < 0.6) p.hello = 1.4;
        if (roll < 0.35 && !remark) remark = { kind: "running", temper: temperOf(p) };
      } else if (distance < 34 && roll < 0.55) {
        feel(p, "startled");
        p.rushed = 0.7;
      } else if (roll < 0.3) feel(p, "laugh");
      else if (roll < 0.45) p.hello = 1.2; // "everything all right?"
    }

    const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    function update(dt, player) {
      clock += dt;
      for (const p of people) p.rushed = Math.max(0, (p.rushed || 0) - dt);
      if (!player) return;
      for (const reply of answers)
        if ((reply.wait -= dt) <= 0) answer(reply.to, reply.reply, player);
      answers = answers.filter((reply) => reply.wait > 0);
      watch(dt, player);
      running(dt, player);
      personalSpace(dt, player);
      speakFirst(dt, player);
      if (visit) runVisit(dt, player);
      else if (conduct.oddness > GRACE) haveAWord(player);
    }

    /** The player has walked into someone, who may be owed an apology. */
    function hurt(p) {
      wrong(p, "bump", 1, "walking into them");
      noted("bump", p, `You walked into ${p.who.name}${p.bumps > 1 ? `, for the ${p.bumps === 2 ? "second" : p.bumps === 3 ? "third" : "umpteenth"} time in half a minute` : ""}.`, p.bumps > 2 ? 1 : 0);
    }

    /** What was just said to the player, once. */
    function takeRemark() {
      const was = remark;
      remark = null;
      return was;
    }

    return { update, greet, excuseMe, hurt, wrong, noted, callerOn, patienceInLine, gaveUp, show, owed: (player) => sore(player)[0] ?? null, takeIncidents: () => incidents.splice(0), confront, startChat, endChat, attendTo, accuse, slip, closeHearing, takeRemark, conduct, confide, visitor: () => visit?.who ?? null,
      /** Somebody who has come to the player, or called to them about their work, and won't wait. */
      pressing: (p) => p === visit?.who || (overture?.who === p && Boolean(overture.work)),
      warnings: (n) => (n === undefined ? toldByCeo : (toldByCeo = n)) };
  }

  globalThis.createManners = createManners;
}
