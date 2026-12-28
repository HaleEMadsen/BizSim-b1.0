// How colleagues take to the player: answering a greeting, staring after a
// runner, and having a word with anyone who hangs about or paces in circles.
{
  const { COMPASS, findPath } = World;
  // How odd it looks to stand around, by room. Your own office and a seat are safe.
  const LOITERING = { executive: 0, lobby: 0.45, break: 0.25, storage: 0.8, servers: 0.8 };
  const ENOUGH = 22; // oddness that brings someone over, at one point a second
  const AT_A_LOSS = 100; // seconds in a room without doing anything there

  /** `office` is what staff.js lends us: its people, and the ways to make them act. */
  function createManners({ people, random, between, pick, off, lookAt, feel, send, atDesk, near }) {
    let clock = 0;
    let remark = null; // something for the player to read: { kind, tier }
    let visit = null; // whoever has come to have a word: { who, tier, next }
    let run = 0; // seconds the player has been running
    let answers = []; // reactions to a greeting, on their way
    const conduct = { room: null, x: 0, y: 0, progress: 0, arrived: 0, oddness: 0 };

    // ---- greetings

    /** The player says hello. Returns who it was to, if anyone was near enough. */
    function greet(player) {
      const close = near(player, 60).filter((p) => p.pause <= 0 || !p.wants);
      const [dx, dy] = World.DIRS[player.face];
      const ahead = (p) => ((p.x - player.x) * dx + (p.y - player.y) * dy) / (gap(p, player) || 1);
      const [to] = close.sort((a, b) => gap(a, player) - ahead(a) * 25 - (gap(b, player) - ahead(b) * 25));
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
      conduct.oddness = Math.max(0, Math.min(ENOUGH, conduct.oddness + change * dt));
      conduct.normal = occupied || (!idle && !aimless);
    }

    /** Someone nearby has seen enough and goes over. */
    function haveAWord(player) {
      const free = people.filter((p) => p.room === player.room && atDesk(p) && !p.talk && !p.nap);
      if (!free.length) return;
      // Usually whoever is closest, and seldom the director in person.
      // Sticklers and the quarrelsome volunteer.
      const zeal = (p) => (off(p, "integrity") - off(p, "agreeableness")) * 30;
      const cost = (p) => gap(p, player) + (p.home.seat.rank > 2 ? 90 : 0) - zeal(p) + between(0, 50);
      const costs = new Map(free.map((p) => [p, cost(p)]));
      const [who] = free.sort((a, b) => costs.get(a) - costs.get(b));
      visit = { who, tier: 0, next: 0, calm: 0, x: player.x, y: player.y };
      // The receptionist can't leave the desk, and doesn't need to.
      if (who.home.seat.role === "receptionist") visit.near = true;
      else send(who, { room: who.room, confront: visit });
      lookAt(who, player, 3);
    }

    function runVisit(dt, player) {
      const { who } = visit;
      const gone = player.room !== who.room;
      if (visit.near && !gone) {
        lookAt(who, player, 0.5);
        if ((visit.next -= dt) <= 0) {
          remark = { kind: "loitering", tier: visit.tier };
          who.hello = 2.4;
          if (visit.tier) feel(who, "irritated");
          if (visit.tier > 1) for (const p of near(who, 110).slice(0, 3)) lookAt(p, player, 2.5);
          visit.tier = Math.min(visit.tier + 1, 3);
          visit.next = between(9, 13);
        }
      }
      // Satisfied once the player gets on with something, and not a moment sooner.
      const movedOn = Math.hypot(player.x - visit.x, player.y - visit.y) > 45;
      visit.calm = conduct.normal && (movedOn || player.sitting || player.using) ? visit.calm + dt : 0;
      if (!gone && visit.calm < 1.2) return;
      visit.over = true;
      if (visit.near && !gone) {
        remark = { kind: "satisfied" };
        who.hello = 1.2;
        who.nod = 0.7;
      }
      if (visit.tier < 3) feel(who, "happy", 5);
      conduct.oddness = Math.min(conduct.oddness, ENOUGH * 0.3);
      visit = null;
    }

    /** The visitor's part: walk up to the player and stay with them. True when done. */
    function confront(who, step, dt, player, { floor, walkTo }) {
      const { confront: call } = step;
      if (call.over || !player || player.room !== who.room) return true;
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
      conduct.oddness = Math.min(ENOUGH, conduct.oddness + dt * 0.6);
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
        if (roll < 0.35 && !remark) remark = { kind: "running" };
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
      else if (conduct.oddness >= ENOUGH) haveAWord(player);
    }

    /** What was just said to the player, once. */
    function takeRemark() {
      const was = remark;
      remark = null;
      return was;
    }

    return { update, greet, confront, takeRemark, conduct, visitor: () => visit?.who ?? null };
  }

  globalThis.createManners = createManners;
}
