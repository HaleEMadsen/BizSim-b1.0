// Everyone who works here. Each person has a desk, mostly stays at it, and now
// and then gets up: for a coffee, a sit-down, a filing cabinet, a chat, to take a
// document to someone, or for a meeting.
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
    chess: [150, 300], meeting: [110, 220],
  };
  // What people do with their hands while seated: how likely, and for how long.
  const HABITS = {
    phone: [5, 9], scratch: [1.4, 2.2], think: [3, 6], read: [5, 9], sip: [2.4, 3.6],
    stretch: [1.6, 2.4],
  };
  const LIKELY = {
    desk: { phone: 2, scratch: 20, think: 22, read: 22, sip: 20, stretch: 14 },
    lounge: { phone: 8, scratch: 14, think: 18, read: 32, sip: 28 },
    chess: { scratch: 25, think: 75 },
    meeting: { scratch: 15, think: 35, read: 35, sip: 15 },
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
    let meeting = null; // the one in the conference room, if any
    let nextMeeting = between(150, 400);
    let interrupted = false; // the player has just walked in on it
    const chess = { turn: 0, next: 8 };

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
        bubble: false, // false, "talk", "hurry" or "wants"
        fidget: null, // a passing gesture or glance: { kind, seconds }
        nextFidget: between(2, 60),
        nextHabit: null, // a gesture they have a particular reason to make next
        sawPlayer: -999, // when they last had the chance to notice the player
        hello: 0, // seconds left greeting the player
        wants: false, // hovering near the player with something on their mind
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

    function chatWith(who, free = colleagues(who)) {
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
      if (who.home.seat.rank === 3 && roll < 0.4) return chatWith(who);
      if (roll < 0.22) return delivery(who);
      if (roll < 0.32) return useSomething(here, HANDY);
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

    // ---- meetings, now and then

    const inMeeting = (p) => p.plan.some((step) => step.meeting);

    /** The directors with the CEO, a director with their team leads, or one whole team. */
    function whoMeets() {
      const seated = people.filter((p) => atDesk(p) && p.home.seat.role !== "receptionist");
      const rank = (p) => p.home.seat.rank;
      if (random() < 0.35) return seated.filter((p) => rank(p) >= 3);
      const dept = pick(["cfo", "coo", "cao"]);
      const here = seated.filter((p) => p.home.room === dept);
      if (random() < 0.5) return here.filter((p) => rank(p) >= 2);
      const { team } = pick(here.filter((p) => rank(p) === 2)).home.seat;
      return here.filter((p) => rank(p) === 3 || p.home.seat.team === team);
    }

    function callMeeting() {
      const members = whoMeets().sort((a, b) => b.home.seat.rank - a.home.seat.rank);
      const [leader] = members;
      // Without the boss, or with hardly anyone, it can wait.
      if (members.length < 3 || leader.home.seat.rank < 3) return;
      const { uses } = rooms.conference;
      const chairs = uses.filter((u) => u.sit && !u.taken);
      const head = chairs.find((u) => u.kind === "sofa") || chairs[0];
      const distance = (u) => Math.hypot(u.at[0] - head.at[0], u.at[1] - head.at[1]);
      // People fill in from the leader's end, though not strictly.
      const order = new Map(chairs.map((u) => [u, u === head ? -99 : distance(u) + between(0, 70)]));
      chairs.sort((a, b) => order.get(a) - order.get(b));
      const presents = random() < 0.5;
      const board = uses.find((u) => u.kind === "chart");
      meeting = { members, leader, phase: "gather", clock: 0, quiet: 0, next: 0, speaker: null };
      members.forEach((who, n) => {
        const standing = who === leader && presents;
        const thing = standing ? board : chairs[n];
        const late = n > 1 && n === members.length - 1 && random() < 0.4;
        send(who, {
          room: "conference", thing, stop: thing.at, sit: thing.sit && thing, meeting,
          face: standing && "down", leave: between(0, 9), carry: random() < 0.4,
        });
        who.hurry = late;
        who.plan.unshift({ wait: n === 0 ? between(0, 3) : late ? between(26, 40) : between(1, 16) });
      });
    }

    const attending = (p) =>
      p.plan[0]?.meeting === meeting && (p.plan[0].sit ? p.plan[0].settled : p.plan[0].there);

    function runMeeting(dt, player) {
      if (!meeting) {
        nextMeeting -= dt;
        return;
      }
      meeting.clock += dt;
      const here = meeting.members.filter(attending);
      if (meeting.phase === "gather") {
        const all = here.length === meeting.members.length;
        if (!all && meeting.clock < 110) return;
        meeting.phase = "on";
        meeting.clock = 0;
        meeting.length = linger("meeting");
        for (const p of here) if (p.talk) p.talk = p.talk.with.talk = null;
      }
      if (meeting.clock > meeting.length || !here.length) {
        meeting.over = true; // everyone packs up in their own time
        meeting = null;
        nextMeeting = between(420, 840);
        return;
      }
      watchTheDoor(here, player, dt);
      meeting.quiet -= dt;
      if (meeting.quiet > 0) {
        meeting.speaker = null;
        return;
      }
      if ((meeting.next -= dt) > 0) return;
      meeting.next = between(2.5, 6);
      // The leader does most of the talking, and there are pauses.
      if (random() < 0.2) meeting.speaker = null;
      else if (random() < 0.45 && here.includes(meeting.leader)) meeting.speaker = meeting.leader;
      else meeting.speaker = pick(here);
    }

    /** Walk in on a meeting and the talk stops while everyone looks at you. */
    function watchTheDoor(here, player, dt) {
      const inside = player?.room === "conference";
      if (inside && !meeting.watched) {
        interrupted = true;
        meeting.quiet = between(3.5, 5);
        meeting.stare = between(8, 14);
        for (const p of here) lookAt(p, player, meeting.quiet - between(0, 1.2));
      } else if (inside && (meeting.stare -= dt) <= 0) {
        meeting.stare = between(5, 11); // and they don't quite forget you are there
        lookAt(pick(here), player, 1.5);
      }
      meeting.watched = inside;
    }

    function lookAt(p, { x, y }, seconds) {
      const from = p.seated?.sofa ? p.seated.sofa.sit[1] + 11 : p.x;
      if (p.seated) p.fidget = { kind: "glance", seconds, side: x < from ? 0 : 1 };
      else p.looking = { x, y, seconds };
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
      who.carry = Boolean(errand.deliver || errand.carry);
      who.fidget = null;
      who.plan = [
        { getUp: true },
        ...route(who.room, errand.room),
        errand,
        ...route(errand.room, who.home.room),
        { home: true, meeting: errand.meeting },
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
      const busy = (p) => meeting?.phase === "on" && p.plan[0].meeting === meeting;
      const free = people.filter((p) => loitering(p) && !p.talk && !busy(p));
      for (const a of free) {
        if (a.talk) continue;
        const b = free.find(
          (p) => p !== a && !p.talk && p.room === a.room && Math.hypot(p.x - a.x, p.y - a.y) < 100,
        );
        const sociable = a.room === "break" || a.room === "conference";
        if (b && random() < (sociable ? 0.3 : 0.08)) chat(a, b, between(4, 10));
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

    // ---- noticing the player

    /** Mostly they walk on by. Some say hello; very few stop with something to say. */
    function noticePlayer(player, dt) {
      for (const p of people) {
        p.hello = Math.max(0, p.hello - dt);
        const near = player?.room === p.room ? Math.hypot(player.x - p.x, player.y - p.y) : 999;
        if (p.wants) {
          // They wait, looking at you, and give up when you leave or time runs out.
          if (near > 75) p.pause = Math.min(p.pause, 0.4);
          else p.face = towards(p, [player.x - 4, player.y - 4, 8, 8]);
          if (p.pause <= 0) p.wants = false;
          continue;
        }
        if (near > 40 || !p.moving || p.hurry || p.talk || p.plan[0]?.getUp) continue;
        if (clock - p.sawPlayer < 100) continue;
        p.sawPlayer = clock;
        const roll = random();
        if (roll > 0.2) continue;
        p.face = towards(p, [player.x - 4, player.y - 4, 8, 8]);
        p.quietUntil = clock + 20;
        if (roll < 0.025) {
          p.wants = true;
          p.pause = between(6, 10);
        } else p.hello = p.pause = 1.2;
      }
    }

    /** Someone hovering within reach of the player, waiting to be spoken to. */
    const hoverer = (player) =>
      people.find(
        (p) => p.wants && p.room === player.room && Math.hypot(p.x - player.x, p.y - player.y) < 45,
      );

    /** You asked. They think better of it, and move on. */
    function brushOff(p) {
      p.pause = Math.min(p.pause, 1.6);
    }

    // ---- small human habits

    function choose(weights) {
      let roll = random() * Object.values(weights).reduce((a, b) => a + b);
      return Object.keys(weights).find((kind) => (roll -= weights[kind]) <= 0);
    }

    function fidget(who, dt) {
      if (who.fidget && (who.fidget.seconds -= dt) <= 0) who.fidget = null;
      if (!who.seated || who.talk || who.chatting || who.fidget) return;
      if ((who.nextFidget -= dt) > 0) return;
      const sofa = who.seated.sofa;
      const step = who.plan[0];
      const where = !sofa ? "desk" : step?.chess ? "chess" : step?.meeting ? "meeting" : "lounge";
      who.nextFidget = where === "desk" ? between(25, 90) : between(8, 28);
      const kind = who.nextHabit || choose(LIKELY[where]);
      who.nextHabit = null;
      who.fidget = { kind, seconds: between(...HABITS[kind]) };
    }

    /** The players take turns: think, reach over, move a piece. */
    function playChess(dt) {
      const seated = chessSeats.map((s) => people.find((p) => p.seated?.sofa === s && p.plan[0]?.chess));
      if (!seated.some(Boolean)) return;
      const before = chess.next;
      chess.next -= dt;
      // Black, in the left chair, moves on odd turns. Someone alone plays both sides.
      const mover = seated[chess.turn % 2] || seated.find(Boolean);
      if (before > 0.8 && chess.next <= 0.8) mover.fidget = { kind: "move", seconds: 1.6 };
      if (chess.next > 0) return;
      chess.turn++;
      chess.next = between(9, 22);
    }

    /** Now and then a seated person looks up at whoever walks by. */
    function glances(player) {
      for (const walker of player ? [...people, player] : people) {
        if (!walker.moving) continue;
        for (const p of people) {
          if (p === walker || !p.seated || p.fidget || p.talk || p.room !== walker.room) continue;
          const dx = walker.x - (p.seated.x ?? p.x) - 10;
          if (Math.hypot(walker.x - p.x, walker.y - p.y) > 45) continue;
          const key = walker === player ? "player" : walker;
          if (clock - (p.glanced.get(key) ?? -999) < 60) continue;
          p.glanced.set(key, clock);
          if (random() < 0.12) p.fidget = { kind: "glance", seconds: 1.2, side: dx < 0 ? 0 : 1 };
        }
      }
    }

    // Documents left on desks, until their owners file them.
    const papers = [];

    function leavePaper({ room, seat }) {
      if (papers.some((p) => p.seat === seat)) return;
      papers.push({ room, seat, until: clock + between(100, 220) });
      papers.sort((a, b) => a.until - b.until);
    }

    /** Straight to someone's desk with a document, more often than not in another department. */
    function delivery(who) {
      const { rank } = who.home.seat;
      const elsewhere = people.filter(
        (p) =>
          atDesk(p) &&
          p.home.room !== who.home.room &&
          p.home.seat.role !== "receptionist" &&
          Math.abs(p.home.seat.rank - rank) <= 1,
      );
      const errand = chatWith(who, random() < 0.6 ? elsewhere : colleagues(who));
      if (!errand) return null;
      // Some come back with it signed, or with something else to deal with.
      const bringBack = random() < 0.4;
      return { ...errand, deliver: true, bringBack, honour: false, seconds: between(5, 11) };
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
      if (step.wait !== undefined) return (step.wait -= dt) <= 0;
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
        if (who.carry) leavePaper(who.home);
        who.carry = false;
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
          if (step.sit.taken) return !(step.meeting && anotherChair(step)); // the player got there first
          step.settled = shuffle(who, [x + 11, y + 23], dt);
          if (step.settled) who.seated = { sofa: step.sit };
          return false;
        }
        if (!step.done) {
          who.carry &&= !step.meeting; // papers go on the table
          if (!finished(step, dt)) return false;
          step.done = true;
        }
        who.seated = null;
        return shuffle(who, step.stop, dt);
      }
      who.face = step.face || towards(who, step.thing.area);
      if (who.looking) {
        const { x: px, y: py } = who.looking;
        who.face = towards(who, [px - 4, py - 4, 8, 8]);
        if ((who.looking.seconds -= dt) <= 0) who.looking = null;
      }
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
      if (step.meeting) who.carry = false;
      if (step.deliver && !step.over && !step.handed) {
        step.handed = true;
        who.carry = false;
        leavePaper(step.friend.home);
      }
      if (!finished(step, dt)) return false;
      if (step.deliver) {
        Object.assign(step.friend, { nextHabit: "read", nextFidget: between(1, 5) });
        who.carry = step.bringBack;
      }
      step.over = true;
      return true;
    }

    /** Time's up, or the meeting has ended and they have gathered their things. */
    function finished(step, dt) {
      if (step.meeting) return Boolean(step.meeting.over) && (step.leave -= dt) <= 0;
      return (step.seconds -= dt) <= 0;
    }

    /** Someone is in their chair: take the next free one, if there is one. */
    function anotherChair(step) {
      const free = rooms.conference.uses.filter((u) => u.sit && !u.taken && !inUse(u));
      if (!free.length) return false;
      const thing = pick(free);
      Object.assign(step, { thing, sit: thing, stop: thing.at, there: false, path: null });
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
        if (p.hello > 0) p.bubble = "talk";
        if (p.wants) p.bubble = "wants";
      }
      if (meeting?.phase === "on" && meeting.speaker) meeting.speaker.bubble = "talk";
    }

    function update(dt, player) {
      clock += dt;
      nextTrip -= dt;
      if (nextTrip <= 0) {
        if (!meeting && nextMeeting <= 0) callMeeting();
        else if (people.filter((p) => p.plan.length && !inMeeting(p)).length < MOST_AWAY) startTrip();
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
      noticePlayer(player, dt);
      runMeeting(dt, player);
      playChess(dt);
      glances(player);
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

    /** True once each time the player walks in on a meeting. */
    function takeInterruption() {
      const was = interrupted;
      interrupted = false;
      return was;
    }

    return {
      people, papers, update, busy, playing, hoverer, brushOff, takeInterruption,
      meeting: () => meeting,
      chessTurn: () => chess.turn,
      inRoom: (id) => people.filter((p) => p.room === id),
    };
  }

  globalThis.createStaff = createStaff;
}
