// Everyone who works here. Each person has a desk, mostly stays at it, and now
// and then gets up: for a coffee, a sit-down, a filing cabinet or a chat.
// The whole building is simulated, so whoever leaves a room turns up in the next.
{
  const { feet, overlap, isFree, exitAt, arrival, findPath, walk, follow } = World;
  const PACE = 30; // pixels per second
  const MOST_AWAY = 8; // people up from their desks at once, in the whole building
  const MOST_AWAY_PER_ROOM = 2; // and from any one department
  const STAY_PUT = ["ceo", "receptionist"];
  const RESTFUL = ["sofa", "stool"]; // seats the staff sit in
  const HANDY = ["cabinet", "books", "plant", "crates", "blueprints", "planning", "chart"];
  const BREAKS = ["coffee", "coffee", "sink", "fridge", "microwave"];
  // How long each thing holds someone, in seconds. Coffee is mostly loitering.
  const LINGER = {
    coffee: [60, 150], microwave: [60, 100], sink: [12, 30], fridge: [10, 30],
    sofa: [100, 240], stool: [70, 180], fiddling: [40, 110], visit: [12, 28],
    chess: [150, 300],
  };

  function createStaff(rooms, random = Math.random) {
    const between = (a, b) => a + random() * (b - a);
    const pick = (list) => list[Math.floor(random() * list.length)];
    const people = [];
    for (const [id, room] of Object.entries(rooms))
      for (const seat of room.seats)
        if (seat.person !== null) people.push(newcomer(id, seat));
    let nextTrip = 2;
    let nextChat = 6;
    let nextChatter = 4;
    let clock = 0;
    let nextChess = between(60, 300);
    const greeted = new Map(); // when each pair last spoke in passing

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
        chatting: 0, // seconds left talking to someone
        pause: 0, // seconds stopped to say hello
        hurry: false,
        quietUntil: 0, // no more passing hellos before this
        bubble: false, // false, "talk" or "hurry"
        fidget: null, // a scratch, a thought, a phone or a glance, for a moment
        nextFidget: between(5, 200),
        glanced: new Map(),
        carry: false, // holding a document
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

    const linger = (what) => between(...(LINGER[what] || LINGER.fiddling));

    function useSomething(roomId, kinds, seconds) {
      const free = rooms[roomId].uses.filter((u) => kinds.includes(u.kind) && !inUse(u));
      if (!free.length) return null;
      const thing = pick(free);
      seconds ||= linger(thing.kind);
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
        room: roomId, thing: friend, stop: [x, y], face, friend, honour, seconds: linger("visit"),
      };
    }

    function idea(who) {
      const here = who.home.room;
      const roll = random();
      // Directors spend much of their time calling on their own people.
      if (who.home.seat.rank === 3 && roll < 0.5) return chatWith(who);
      if (roll < 0.14) return delivery(who);
      if (roll < 0.26) return useSomething(here, HANDY);
      if (roll < 0.48) return chatWith(who);
      if (roll < 0.66) return useSomething("break", BREAKS);
      if (roll < 0.82) return useSomething("break", RESTFUL);
      return useSomething("lobby", RESTFUL);
    }

    // ---- chess, now and then

    /** The two armchairs drawn up to the lobby's chess table. */
    const chessSeats = (() => {
      const table = rooms.lobby.uses.find((u) => u.kind === "chess");
      const [x, , w] = table.area;
      return rooms.lobby.uses.filter(
        (u) => u.sit && Math.abs(u.area[0] + u.area[2] / 2 - (x + w / 2)) < 50,
      );
    })();

    function startChess(ready) {
      if (clock < nextChess || chessSeats.some((s) => s.taken || inUse(s))) return false;
      const players = ready.filter((p) => p.home.seat.rank < 3);
      if (players.length < 2) return false;
      const one = pick(players);
      const others = players.filter((p) => p.home.room !== one.home.room);
      if (!others.length) return false;
      const seconds = linger("chess");
      [one, pick(others)].forEach((who, n) => {
        const thing = chessSeats[n];
        send(who, {
          room: "lobby", thing, stop: thing.at, sit: thing, seconds, chess: true,
        });
      });
      nextChess = clock + between(500, 1100);
      return true;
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
      if (!ready.length || startChess(ready)) return;
      const who = pick(ready);
      // Now and then two teammates take their coffee together.
      if (who.home.seat.rank < 3 && random() < 0.18 && coffeeTogether(who)) return;
      const errand = idea(who);
      if (!errand) return;
      // Some people are in a hurry: quick feet, short stay.
      who.hurry = !errand.sit && random() < 0.15;
      if (who.hurry) errand.seconds = between(3, 8);
      send(who, errand);
    }

    function send(who, errand) {
      who.carry = Boolean(errand.deliver);
      who.fidget = null;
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
      const seconds = linger("coffee");
      who.hurry = false;
      const first = useSomething("break", ["coffee"], seconds);
      if (!first) return false;
      send(who, first);
      if (awayFrom(who.home.room) >= MOST_AWAY_PER_ROOM) return true;
      const second = useSomething("break", ["fridge", "sink"], seconds);
      const free = mates.filter((p) => p.rested > 45);
      if (second && free.length) {
        const mate = pick(free);
        mate.hurry = false;
        send(mate, second);
      }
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
      chat(a, b, between(5, 9));
    }

    // ---- conversations

    function chat(a, b, seconds, kind = "talk") {
      a.talk = { with: b, seconds, total: seconds, leads: true, kind };
      b.talk = { with: a, seconds, total: seconds, kind };
    }

    const onFoot = (p) => p.moving || p.pause > 0;
    // Somewhere they are staying a while: at an errand, not on the way to one.
    const loitering = (p) =>
      !onFoot(p) && p.plan[0]?.there && !p.plan[0].friend && !p.plan[0].exit && !p.plan[0].home;

    /** People who have settled near each other strike up a chat, on a break most of all. */
    function chatter() {
      const free = people.filter((p) => loitering(p) && !p.talk);
      for (const a of free) {
        if (a.talk) continue;
        const b = free.find(
          (p) => p !== a && !p.talk && p.room === a.room && Math.hypot(p.x - a.x, p.y - a.y) < 100,
        );
        if (b && random() < (a.room === "break" ? 0.3 : 0.08)) chat(a, b, between(4, 10));
      }
    }

    /** A word as two people pass: a hello, a chat on the way, or a rushed aside. */
    function passing() {
      const open = (p) => !p.talk && p.quietUntil <= clock && !p.plan[0]?.getUp;
      for (const a of people) {
        if (!a.moving || !open(a)) continue;
        for (const b of people) {
          if (b === a || b.room !== a.room || !open(b)) continue;
          if (Math.hypot(a.x - b.x, a.y - b.y) > (b.moving ? 24 : 34)) continue;
          const key = [a.look, b.look].sort((m, n) => m - n).join();
          if (clock - (greeted.get(key) ?? -999) < 90) continue;
          greeted.set(key, clock); // one chance per meeting, taken or not
          const eager = (b.moving ? 0.6 : 0.15) + (a.room === "break" ? 0.25 : 0);
          if (random() >= eager) continue;
          a.quietUntil = b.quietUntil = clock + 15;
          if (a.hurry || b.hurry) chat(a, b, 0.8, "hurry");
          else if (b.moving && a.face === b.face) chat(a, b, between(3, 6));
          else {
            chat(a, b, 1.4);
            a.pause = 1.1;
            a.face = towards(a, [b.x - 4, b.y - 4, 8, 8]);
            if (b.moving) {
              b.pause = 1.1;
              b.face = towards(b, [a.x - 4, a.y - 4, 8, 8]);
            }
          }
          break;
        }
      }
    }

    // ---- small human habits

    function fidget(who, dt) {
      if (who.fidget && (who.fidget.seconds -= dt) <= 0) who.fidget = null;
      if (!who.seated || who.talk || who.chatting || who.fidget) return;
      if ((who.nextFidget -= dt) > 0) return;
      who.nextFidget = between(60, 240);
      const roll = random();
      if (roll < 0.04) who.fidget = { kind: "phone", seconds: between(4, 8) };
      else if (roll < 0.6) who.fidget = { kind: "scratch", seconds: 1.4 };
      else who.fidget = { kind: "think", seconds: between(2.5, 4) };
    }

    /** Now and then a seated person looks up at whoever walks by. */
    function glances() {
      for (const walker of people) {
        if (!walker.moving) continue;
        for (const p of people) {
          if (p === walker || !p.seated || p.fidget || p.talk || p.room !== walker.room) continue;
          const dx = walker.x - (p.seated.x ?? p.x) - 10;
          if (Math.hypot(walker.x - p.x, walker.y - p.y) > 45) continue;
          if (clock - (p.glanced.get(walker) ?? -999) < 60) continue;
          p.glanced.set(walker, clock);
          if (random() < 0.08) p.fidget = { kind: "glance", seconds: 1.2, side: dx < 0 ? 0 : 1 };
        }
      }
    }

    // Documents left on desks, until their owners file them.
    const papers = [];

    function delivery(who) {
      const errand = chatWith(who);
      if (!errand) return null;
      return { ...errand, deliver: true, honour: false, seconds: between(4, 9) };
    }

    // ---- carrying it out

    const pace = (who) => PACE * (who.hurry ? 1.7 : 1);

    /** Step between a chair and the floor beside it, where walking isn't allowed. */
    function shuffle(who, to, dt) {
      return follow(who, [{ x: to[0], y: to[1] }], PACE * dt, () => false);
    }

    function walkTo(who, step, [x, y], dt, player) {
      const room = rooms[who.room];
      step.path ||= findPath(room, who, { x, y }, 12) || [];
      const wasMoving = who.walked;
      const done = follow(who, step.path, pace(who) * dt, (nx, ny) => inTheWay(who, player, nx, ny));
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
        if (who.talk) who.talk = who.talk.with.talk = null;
        who.seated = null;
        return shuffle(who, who.home.seat.aisle, dt);
      }
      if (step.exit) {
        const exit = rooms[who.room].exits.find((e) => e.to === step.exit);
        if (!step.there) {
          step.there = walkTo(who, step, exit.arrive, dt, player);
          return false;
        }
        walk(who, exit.face, pace(who) * dt, (x, y) => !isFree(rooms[who.room], x, y));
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
        who.hurry = false;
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
      if (step.deliver && who.carry) {
        who.carry = false;
        const { friend } = step;
        papers.push({
          room: friend.home.room, seat: friend.home.seat, until: clock + between(100, 220),
        });
        papers.sort((a, b) => a.until - b.until);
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

    /** Pairs who are talking take turns with the speech bubble. */
    function converse(time) {
      for (const p of people) p.bubble = false;
      const turns = (a, b, turn) => {
        if (turn === 0) a.bubble = "talk";
        if (turn === 1) b.bubble = "talk";
      };
      for (const p of people) {
        const { talk } = p;
        if (!talk?.leads || !talk.with.talk) continue;
        const spent = talk.total - talk.seconds;
        if (talk.kind === "hurry") p.bubble = talk.with.bubble = "hurry";
        else if (talk.total < 2) turns(p, talk.with, spent < talk.total / 2 ? 0 : 1);
        else turns(p, talk.with, Math.floor(spent / 1.6) % 3); // each speaks, then a pause
      }
      // Calling at someone's desk is a conversation from start to finish.
      for (const p of people) {
        const step = p.plan[0];
        if (step?.there && step.friend && !p.moving && !p.talk)
          turns(p, step.friend, Math.floor(time / 1.6) % 3);
      }
    }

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
      nextChatter -= dt;
      if (nextChatter <= 0) {
        chatter();
        nextChatter = between(3, 6);
      }
      for (const who of people) {
        who.moving = false;
        who.rested += dt;
        who.chatting = Math.max(0, who.chatting - dt);
        who.squeeze = Math.max(0, (who.squeeze || 0) - dt);
        if (who.talk) {
          who.talk.seconds -= dt;
          if (who.talk.seconds <= 0) who.talk = null;
          else who.chatting = Math.max(who.chatting, 0.1);
        }
        if (who.pause > 0) who.pause -= dt;
        else if (who.plan.length && act(who, who.plan[0], dt, player)) who.plan.shift();
        fidget(who, dt);
      }
      passing();
      glances();
      converse(clock);
      while (papers.length && papers[0].until <= clock) papers.shift();
    }

    // ---- what the drawing needs to know

    const using = (p, roomId) => {
      const step = p.plan[0];
      return p.room === roomId && step?.there && !p.moving && step.thing?.area ? step : null;
    };
    const busy = (roomId) => people.map((p) => using(p, roomId)?.thing).filter(Boolean);
    const playing = (roomId) => people.some((p) => using(p, roomId)?.chess && p.seated?.sofa);

    return { people, papers, update, busy, playing, inRoom: (id) => people.filter((p) => p.room === id) };
  }

  globalThis.createStaff = createStaff;
}
