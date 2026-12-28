// How colleagues take to the player: answering a greeting, staring after a
// runner, and having a word with anyone who hangs about or paces in circles.
{
  const { COMPASS, findPath } = World;
  // How odd it looks to stand around, by room. Your own office and a seat are safe.
  const LOITERING = { executive: 0, lobby: 0.45, break: 0.25, storage: 0.8, servers: 0.8 };
  const ENOUGH = 22; // oddness that brings most people over, at one point a second
  const MOST = 34; // as odd as anyone can look
  const GRACE = 5; // oddness nobody holds against you
  const AT_A_LOSS = 100; // seconds in a room without doing anything there

  /** `office` is what staff.js lends us: its people, and the ways to make them act. */
  function createManners({ people, random, between, pick, off, lookAt, feel, send, atDesk, near }) {
    let clock = 0;
    let remark = null; // something for the player to read: { kind, tier }
    let visit = null; // whoever has come to have a word: see haveAWord()
    let run = 0; // seconds the player has been running
    let answers = []; // reactions to a greeting, on their way
    const conduct = { room: null, x: 0, y: 0, progress: 0, arrived: 0, oddness: 0 };

    // ---- tempers

    /** How much oddness someone puts up with: 12 for the most neurotic, 32 for the least. */
    const patience = (p) => ENOUGH - off(p, "neuroticism") * 10 + (p.home.seat.rank > 2 ? 8 : 0);
    /** How sharply someone puts it, from 0, kindly, to 3, furious. It follows neuroticism. */
    const temperOf = (p) =>
      Math.max(0, Math.min(3, Math.round((off(p, "neuroticism") + 1) * 1.5 + between(-0.6, 0.6))));
    const harshness = (p) => Math.max(0.1, 1 + off(p, "neuroticism") * 1.2);
    const thinkWorse = (p, points) =>
      (p.who.regard = Math.max(-100, (p.who.regard || 0) - harshness(p) * points));

    /**
     * What someone thinks of the player, from -100 to 100, starting at 0. Everyone who
     * sees them idling thinks a little less of them, and the neurotic a good deal less.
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

    // ---- greetings

    /** The player says hello. Returns who it was to, if anyone was near enough. */
    function greet(player) {
      const to = whoIsBy(player, 60);
      if (!to) return null;
      const again = clock - (to.greetedAt ?? -999) < 45;
      to.greetings = again ? to.greetings + 1 : 1;
      to.greetedAt = clock;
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
     * The player says "excuse me". To someone they have just walked into it is an apology,
     * to someone who has come to complain a plea for patience, and to anyone else a way to
     * get their attention. Returns who it was to, if anyone was near enough.
     */
    function excuseMe(player) {
      const sore = near(player, 90)
        .filter((p) => clock - (p.hurtAt ?? -999) < 12)
        .sort((a, b) => b.hurtAt - a.hurtAt)[0];
      if (sore) return apologise(sore, player);
      if (visit?.phase === "talk" && visit.near && visit.room === player.room) return plead(player);
      const to = whoIsBy(player, 70);
      if (to) getAttention(to, player);
      return to;
    }

    /** Sorry goes a long way with the placid, and nowhere at all with the highly strung. */
    function apologise(p, player) {
      p.hurtAt = null;
      const forgiven = random() < 0.95 - (off(p, "neuroticism") + 1) * 0.35 - Math.min(0.5, (p.bumps - 1) * 0.15);
      lookAt(p, player, 2.2);
      if (forgiven) {
        feel(p, "happy", between(3, 6));
        p.nod = 0.7;
        p.bumps = Math.max(0, p.bumps - 1);
        p.who.regard = Math.min(100, (p.who.regard || 0) + 1);
      } else feel(p, "irritated");
      p.hello = 1.4;
      remark = { kind: "apology", forgiven, temper: temperOf(p) };
      return p;
    }

    /** Only the easygoing let you off, and each of them considers it once per complaint. */
    function plead(player) {
      const { who } = visit;
      lookAt(who, player, 2);
      if (visit.pleaded === visit.tier) return who; // saying it twice changes nothing
      visit.pleaded = visit.tier;
      const mercy = -off(who, "neuroticism") * (visit.climbed ? 0.6 : 0.95);
      if (random() < mercy) {
        dismiss({ kind: "appeased" });
        conduct.oddness = 0;
        return who;
      }
      remark = { kind: "unmoved", temper: Math.max(1, temperOf(who)) };
      who.hello = 1.6;
      visit.next = Math.max(visit.next, 4); // let that sink in
      return who;
    }

    function getAttention(p, player) {
      p.asked = clock - (p.askedAt ?? -999) < 40 ? p.asked + 1 : 1;
      p.askedAt = clock;
      const cross = p.asked > 2 || random() < off(p, "neuroticism") * 0.6;
      if (p.nap) feel(p, "startled");
      else if (cross) feel(p, "irritated");
      p.nap = 0;
      lookAt(p, player, cross ? 2 : 4);
      if (p.plan[0]?.meeting) return; // a look is all you get
      p.hello = 1.4;
      if (!p.talk && !p.seated) {
        p.pause = Math.max(p.pause, 3);
        p.facing = 3;
      }
      remark = { kind: "attention", temper: cross ? Math.max(2, temperOf(p)) : Math.min(1, temperOf(p)) };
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
      // `phase` is "talk", or "fetch" and "wait" while the next one up is on the way.
      visit = { who, room: player.room, phase: "talk", tier: 0, next: 0, calm: 0, x: player.x, y: player.y };
      approach(who);
      lookAt(who, player, 3);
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
    /** The nearest of them who can come. If the boss is busy, it goes over their head. */
    const nextUp = (p) => superiors(p).find(canCome);

    /** Enough. They go and get their supervisor. */
    function fetchBoss() {
      const { who } = visit;
      const boss = nextUp(who);
      if (!boss) return; // nobody free: carry on alone for now
      remark = { kind: "fetching", temper: temperOf(who), title: boss.who.job.title };
      who.hello = 2.4;
      visit.phase = "fetch";
      visit.called = boss;
      visit.next = 90; // give up on the walk after this, and shout
      visit.phoned = who.home.seat.role === "receptionist" || !atDesk(boss);
      if (visit.phoned) {
        visit.next = 5;
        who.nextHabit = "phone";
        who.nextFidget = 0;
        return;
      }
      const [x, y, face] = boss.home.seat.visit;
      const call = visit;
      send(who, {
        room: boss.home.room, thing: boss, friend: boss, stop: [x, y], face, seconds: 3,
        fetched() {
          if (visit !== call) return; // the player has seen sense
          visit.climbed = true;
          summon();
        },
      });
    }

    /** The supervisor has been told, and comes to see for themselves. */
    function summon() {
      const { called } = visit;
      const boss = (called?.seated === called?.home.seat && called) || nextUp(visit.who);
      if (!boss) {
        Object.assign(visit, { phase: "wait", next: 2 });
        return;
      }
      Object.assign(visit, { who: boss, phase: "talk", tier: 0, next: 0, called: null, pleaded: null });
      thinkWorse(boss, 6); // they were in the middle of something
      approach(boss);
    }

    function scold(player) {
      const { who } = visit;
      const { rank } = who.home.seat;
      const temper = temperOf(who);
      remark = visit.climbed
        ? { kind: "scolding", rank, tier: visit.tier, temper, title: who.who.job.title }
        : { kind: "loitering", tier: visit.tier, temper };
      who.hello = 2.4;
      if (visit.tier || visit.climbed || temper > 1) feel(who, "irritated");
      if (visit.tier > 1 || visit.climbed) for (const p of near(who, 110).slice(0, 3)) lookAt(p, player, 2.5);
      visit.tier++;
      visit.next = between(9, 13) * (1 - off(who, "neuroticism") * 0.35);
    }

    function runVisit(dt, player) {
      const { who } = visit;
      const gone = player.room !== visit.room;
      const talking = visit.phase === "talk" && visit.near && !gone;
      visit.next -= visit.phase === "talk" && !talking ? 0 : dt;
      if (talking) lookAt(who, player, 0.5);
      // Went to fetch someone who had left by the time they arrived. Try the next.
      if (visit.phase === "fetch" && !visit.phoned && !who.plan.some((step) => step.fetched)) visit.next = 0;
      if (visit.next <= 0 && !gone) {
        // Colleagues ask four times. Anyone who had to be fetched asks twice.
        const enough = visit.tier >= (visit.climbed ? 2 : 4);
        if (visit.phase !== "talk") {
          visit.climbed = true;
          summon();
        } else if (talking) {
          if (enough) fetchBoss();
          if (visit.phase === "talk") {
            visit.tier = Math.min(visit.tier, visit.climbed ? 1 : 3);
            scold(player);
          }
        }
      }
      // Satisfied once the player gets on with something, and not a moment sooner.
      const movedOn = Math.hypot(player.x - visit.x, player.y - visit.y) > 45;
      visit.calm = conduct.normal && (movedOn || player.sitting || player.using) ? visit.calm + dt : 0;
      if (!gone && visit.calm < 1.2) return;
      dismiss(talking && { kind: "satisfied" });
    }

    /** That will do. They go back to work, with a word if they are here to say it. */
    function dismiss(word) {
      const { who } = visit;
      visit.over = true;
      if (word) {
        remark = word;
        who.hello = 1.2;
        who.nod = 0.7;
      }
      if (visit.tier < 3 && !visit.climbed && random() < 0.5 - off(who, "neuroticism") * 0.5) feel(who, "happy", 5);
      conduct.oddness = Math.min(conduct.oddness, ENOUGH * 0.3);
      visit = null;
    }

    /** The visitor's part: walk up to the player and stay with them. True when done. */
    function confront(who, step, dt, player, { floor, walkTo }) {
      const { confront: call } = step;
      if (call.over || call.who !== who || !player || player.room !== who.room) return true;
      const distance = gap(who, player);
      if (distance < 30) {
        call.near = true;
        const angle = Math.atan2(player.y - who.y, player.x - who.x);
        who.face = COMPASS[(Math.round(angle / (Math.PI / 4)) + 8) % 8];
        return false;
      }
      if (call.near && distance < 46) return false; // no need to crowd them
      if ((step.look = (step.look || 0) - dt) <= 0) {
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
      if (visit) runVisit(dt, player);
      else if (conduct.oddness > GRACE) haveAWord(player);
    }

    /** The player has walked into someone, who may be owed an apology. */
    const hurt = (p) => (p.hurtAt = clock);

    /** What was just said to the player, once. */
    function takeRemark() {
      const was = remark;
      remark = null;
      return was;
    }

    return { update, greet, excuseMe, hurt, confront, takeRemark, conduct, visitor: () => visit?.who ?? null };
  }

  globalThis.createManners = createManners;
}
