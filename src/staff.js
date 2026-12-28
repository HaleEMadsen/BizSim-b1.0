// Everyone who works here. Each person has a desk, mostly stays at it, and now
// and then gets up: for a coffee, a sit-down, a filing cabinet or a chat.
// The whole building is simulated, so whoever leaves a room turns up in the next.
{
  const { feet, overlap, isFree, exitAt, arrival, findPath, walk, follow } = World;
  const PACE = 30; // pixels per second
  const MOST_AWAY = 6; // people up from their desks at once, in the whole building
  const MOST_AWAY_PER_ROOM = 2; // and from any one department
  const STAY_PUT = ["ceo", "receptionist"];
  const RESTFUL = ["sofa", "stool"]; // seats the staff sit in
  const HANDY = ["cabinet", "books", "plant", "crates", "blueprints", "planning", "chart"];
  const BREAKS = ["coffee", "coffee", "sink", "fridge", "microwave"];

  function createStaff(rooms, random = Math.random) {
    const between = (a, b) => a + random() * (b - a);
    const pick = (list) => list[Math.floor(random() * list.length)];
    const people = [];
    for (const [id, room] of Object.entries(rooms))
      for (const seat of room.seats)
        if (seat.person !== null) people.push(newcomer(id, seat));
    let nextTrip = 2;
    let nextChat = 6;

    function newcomer(id, seat) {
      return {
        look: seat.person,
        home: { room: id, seat },
        room: id,
        x: seat.stand[0],
        y: seat.stand[1],
        face: "down",
        walked: 0,
        moving: false,
        seated: seat, // the chair they are in, if any
        plan: [], // what they are doing next, first item first
        rested: between(0, 60), // seconds since they last got up
        blocked: 0,
        chatting: 0, // seconds left talking to someone who came over
        bubble: false,
      };
    }

    // ---- planning a trip

    const inUse = (thing) => people.some((p) => p.plan.some((step) => step.thing === thing));

    function route(from, to) {
      if (from === to) return [];
      const exits = [];
      if (from !== "lobby") exits.push({ exit: "lobby" });
      if (to !== "lobby") exits.push({ exit: to });
      return exits;
    }

    function useSomething(roomId, kinds, seconds) {
      const free = rooms[roomId].uses.filter((u) => kinds.includes(u.kind) && !inUse(u));
      if (!free.length) return null;
      const thing = pick(free);
      return { room: roomId, thing, stop: thing.at, sit: thing.sit && thing, seconds };
    }

    const atDesk = (p) => p.seated === p.home.seat && !p.plan.length && !inUse(p);

    /** Who someone has a reason to walk over to: their chain of command and team. */
    function colleagues(who) {
      const me = who.home.seat;
      const dept = who.home.room;
      return people.filter((p) => {
        const them = p.home.seat;
        if (p === who || !atDesk(p)) return false;
        const sameDept = p.home.room === dept;
        if (me.rank === 1) return sameDept && them.team === me.team;
        if (me.rank === 2)
          return sameDept && (them.team === me.team || them.rank === 3 || them.rank === 2);
        return (sameDept && them.rank < 3) || them.rank === 4 || them.rank === 3;
      });
    }

    function chatWith(who) {
      const free = colleagues(who);
      if (!free.length) return null;
      const friend = pick(free);
      const roomId = friend.home.room;
      const [x, y, face] = friend.home.seat.visit;
      // A director at your desk gets you on your feet.
      const honour = who.home.seat.rank === 3 && friend.home.seat.rank < 3;
      return {
        room: roomId, thing: friend, stop: [x, y], face, friend, honour, seconds: between(6, 11),
      };
    }

    function idea(who) {
      const here = who.home.room;
      const roll = random();
      // Directors spend much of their time calling on their own people.
      if (who.home.seat.rank === 3 && roll < 0.5) return chatWith(who);
      if (roll < 0.22) return useSomething(here, HANDY, between(3, 7));
      if (roll < 0.48) return chatWith(who);
      if (roll < 0.66) return useSomething("break", BREAKS, between(6, 12));
      if (roll < 0.82) return useSomething("break", RESTFUL, between(14, 26));
      return useSomething("lobby", RESTFUL, between(12, 22));
    }

    // Standing up for a director doesn't count: they haven't left their desk.
    const awayFrom = (id) =>
      people.filter((p) => p.home.room === id && p.plan.length && !p.plan[0].attend).length;

    function startTrip() {
      const ready = people.filter(
        (p) =>
          p.seated === p.home.seat &&
          !p.talk &&
          !p.plan.length &&
          !p.chatting &&
          p.rested > 45 &&
          awayFrom(p.home.room) < MOST_AWAY_PER_ROOM &&
          !inUse(p) &&
          !STAY_PUT.includes(p.home.seat.role),
      );
      if (!ready.length) return;
      const who = pick(ready);
      // Now and then two teammates take their coffee together.
      if (who.home.seat.rank < 3 && random() < 0.18 && coffeeTogether(who)) return;
      const errand = idea(who);
      if (errand) send(who, errand);
    }

    function send(who, errand) {
      who.plan = [
        { getUp: true },
        ...route(who.room, errand.room),
        errand,
        ...route(errand.room, who.home.room),
        { home: true },
      ];
    }

    function coffeeTogether(who) {
      const mates = colleagues(who).filter(
        (p) => p.home.room === who.home.room && p.home.seat.team === who.home.seat.team,
      );
      if (!mates.length) return false;
      const seconds = between(12, 20);
      const first = useSomething("break", ["coffee"], seconds);
      if (!first) return false;
      send(who, first);
      if (awayFrom(who.home.room) >= MOST_AWAY_PER_ROOM) return true;
      const second = useSomething("break", ["sink"], seconds);
      const free = mates.filter((p) => p.rested > 45);
      if (second && free.length) send(pick(free), second);
      return true;
    }

    /** Pod partners swap a few words without leaving their chairs. */
    function neighbourChat() {
      const free = people.filter((p) => atDesk(p) && !p.talk && p.home.seat.rank === 1);
      if (!free.length) return;
      const a = pick(free);
      const b = free.find(
        (p) =>
          p !== a &&
          p.home.room === a.home.room &&
          p.home.seat.y === a.home.seat.y &&
          Math.abs(p.home.seat.x - a.home.seat.x) < 80,
      );
      if (!b) return;
      const seconds = between(5, 9);
      a.talk = { with: b, seconds, leads: true };
      b.talk = { with: a, seconds };
    }

    // ---- carrying it out

    /** Step between a chair and the floor beside it, where walking isn't allowed. */
    function shuffle(who, to, dt) {
      return follow(who, [{ x: to[0], y: to[1] }], PACE * dt, () => false);
    }

    function walkTo(who, step, [x, y], dt, player) {
      const room = rooms[who.room];
      step.path ||= findPath(room, who, { x, y }, 12) || [];
      const wasMoving = who.walked;
      const done = follow(who, step.path, PACE * dt, (nx, ny) => inTheWay(who, player, nx, ny));
      // Waits a moment for the player to move, then squeezes past.
      who.blocked = who.walked > wasMoving ? 0 : who.blocked + dt;
      if (who.blocked > 1) who.squeeze = 1.5;
      return done;
    }

    function inTheWay(who, player, x, y) {
      if (!player || player.room !== who.room || who.squeeze > 0) return false;
      const them = feet(player.x, player.y);
      return overlap(feet(x, y), them) && !overlap(feet(who.x, who.y), them);
    }

    /** Do the current step of someone's plan; true when it is finished. */
    function act(who, step, dt, player) {
      if (step.attend) {
        // On their feet behind the desk until the director moves on.
        const visitor = step.attend;
        if (visitor.over || !visitor.from.plan.includes(visitor)) {
          who.seated = who.home.seat;
          return true;
        }
        who.face = towards(who, [visitor.from.x - 4, visitor.from.y - 4, 8, 8]);
        return false;
      }
      if (step.getUp) {
        who.seated = null;
        return shuffle(who, who.home.seat.aisle, dt);
      }
      if (step.exit) {
        const exit = rooms[who.room].exits.find((e) => e.to === step.exit);
        if (!step.there) {
          step.there = walkTo(who, step, exit.arrive, dt, player);
          return false;
        }
        walk(who, exit.face, PACE * dt, (x, y) => !isFree(rooms[who.room], x, y));
        if (!exitAt(rooms[who.room], who.x, who.y, who.face)) return false;
        Object.assign(who, arrival(rooms[step.exit], who.room), { room: step.exit });
        return true;
      }
      if (step.home) {
        const { seat } = who.home;
        step.there ||= walkTo(who, step, seat.aisle, dt, player);
        if (!step.there || !shuffle(who, seat.stand, dt)) return false;
        who.seated = seat;
        who.rested = 0;
        return true;
      }
      return runErrand(who, step, dt, player);
    }

    function runErrand(who, step, dt, player) {
      if (!step.there) {
        step.there = walkTo(who, step, step.stop, dt, player);
        return false;
      }
      if (step.sit) {
        // Down into the seat, stay a while, then back to where they stood.
        const [, x, y] = step.sit.sit;
        if (!step.settled) {
          if (step.sit.taken) return true; // the player got there first
          step.settled = shuffle(who, [x + 11, y + 23], dt);
          if (step.settled) who.seated = { sofa: step.sit };
          return false;
        }
        if ((step.seconds -= dt) > 0) return false;
        who.seated = null;
        return shuffle(who, step.stop, dt);
      }
      who.face = step.face || towards(who, step.thing.area);
      if (step.friend) {
        const { friend } = step;
        if (step.honour && !step.greeted && friend.seated === friend.home.seat) {
          step.greeted = true;
          step.from = who;
          friend.seated = null;
          friend.plan.unshift({ attend: step });
        }
        friend.chatting = 0.5;
      }
      if ((step.seconds -= dt) > 0) return false;
      step.over = true;
      return true;
    }

    function towards(who, [x, y, w, h]) {
      const dx = x + w / 2 - who.x;
      const dy = y + h / 2 - who.y;
      if (who.y > y + h || who.y < y) return dy > 0 ? "down" : "up";
      return dx > 0 ? "right" : "left";
    }

    // ---- conversations

    /** Pairs who are talking take turns with the speech bubble. */
    function converse(time) {
      const turn = Math.floor(time / 1.6) % 3; // one speaks, the other speaks, a pause
      for (const p of people) p.bubble = false;
      const pair = (a, b) => {
        a.bubble = turn === 0;
        b.bubble = turn === 1;
      };
      const idle = [];
      for (const p of people) if (p.talk?.leads && p.talk.with.talk) pair(p, p.talk.with);
      for (const p of people) {
        const step = p.plan[0];
        if (!step?.there || p.moving || step.exit || step.home) continue;
        if (step.friend) pair(p, step.friend);
        else if (p.room === "break") idle.push(p);
      }
      // Two people on a break near each other usually end up talking.
      for (let i = 0; i + 1 < idle.length; i += 2)
        if (Math.hypot(idle[i].x - idle[i + 1].x, idle[i].y - idle[i + 1].y) < 70)
          pair(idle[i], idle[i + 1]);
    }

    let clock = 0;
    function update(dt, player) {
      clock += dt;
      nextTrip -= dt;
      if (nextTrip <= 0) {
        if (people.filter((p) => p.plan.length).length < MOST_AWAY) startTrip();
        nextTrip = between(3, 7);
      }
      nextChat -= dt;
      if (nextChat <= 0) {
        neighbourChat();
        nextChat = between(9, 20);
      }
      for (const who of people) {
        who.moving = false;
        who.rested += dt;
        who.chatting = Math.max(0, who.chatting - dt);
        who.squeeze = Math.max(0, (who.squeeze || 0) - dt);
        if (who.talk) {
          who.talk.seconds -= dt;
          if (who.talk.seconds <= 0 || who.plan.length) who.talk = null;
          else who.chatting = Math.max(who.chatting, 0.1);
        }
        if (who.plan.length && act(who, who.plan[0], dt, player)) who.plan.shift();
      }
      converse(clock);
    }

    return { people, update, inRoom: (id) => people.filter((p) => p.room === id) };
  }

  globalThis.createStaff = createStaff;
}
