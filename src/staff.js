// Everyone who works here. Each person has a desk, mostly stays at it, and now
// and then gets up: for a coffee, a sit-down, a filing cabinet, a chat, to take a
// document to someone, or for a meeting. Rank matters: the CEO and the directors do the
// rounds, and people notice them coming. So does character: who they are, and whose side
// they are on, comes from people.js and tilts nearly every choice below.
// The whole building is simulated, so whoever leaves a room turns up in the next.
{
  const { feet, overlap, isFree, exitAt, roomsBetween, arrival, findPath, walk, follow, COMPASS } = World;
  const PACE = 30; // pixels per second
  const MOST_AWAY = 10; // people up from their desks at once, in the whole building
  const MOST_AWAY_PER_ROOM = 2; // and from any one department
  const MOST_WITH_COURIERS = 3; // counting those taking a document somewhere
  const STAY_PUT = ["receptionist"];
  const RESTFUL = ["sofa", "stool"]; // seats the staff sit in
  const HANDY = ["cabinet", "books", "plant", "crates", "blueprints", "planning", "chart"];
  const DEPARTMENTS = ["cfo", "coo", "sales", "hr"];
  const BREAKS = ["coffee", "coffee", "sink", "fridge", "microwave"];
  // How long each thing holds someone, in seconds. Coffee is mostly loitering.
  const LINGER = {
    coffee: [60, 150], microwave: [60, 100], sink: [12, 30], fridge: [10, 30],
    sofa: [100, 240], stool: [70, 180], fiddling: [40, 110], visit: [12, 28],
    chess: [150, 300], meeting: [110, 220], huddle: [45, 85], audience: [40, 100],
    stores: [15, 40], servers: [20, 60],
  };
  // What people do with their hands while seated: how likely, and for how long.
  const HABITS = {
    phone: [5, 9], scratch: [1.4, 2.2], think: [3, 6], read: [5, 9], sip: [2.4, 3.6],
    stretch: [1.6, 2.4], tidy: [1.8, 2.8], snack: [4, 7], nose: [2.5, 4],
  };
  const LIKELY = {
    desk: { phone: 2, scratch: 14, think: 18, read: 18, sip: 26, stretch: 8, tidy: 18, snack: 4 },
    lounge: { phone: 8, scratch: 14, think: 18, read: 32, sip: 28 },
    chess: { scratch: 25, think: 75 },
    meeting: { scratch: 15, think: 35, read: 35, sip: 15 },
  };

  // Things nobody is proud of. How likely each is when the rare moment comes round.
  const ODDITIES = { nap: 3, nose: 3, sneeze: 3, spill: 2, gas: 2, stumble: 4, dance: 3, fish: 2 };

  /** Give everyone the next desk of their team and rank, in the order of the org chart. */
  function seatEveryone(rooms, crew) {
    const taken = new Set();
    return crew.map((who) => {
      const { dept, team, rank } = who.job;
      const seat = rooms[dept].seats.find(
        (s) => s.role !== "spare" && s.team === team && s.rank === rank && !taken.has(s),
      );
      if (!seat) throw new Error(`No desk for the ${who.job.title}`);
      taken.add(seat);
      return { who, room: dept, seat, care: who.traits.conscientiousness, load: () => who.busyness };
    });
  }

  /**
   * `onDone` hears about each piece of furniture someone has finished using. `crew` is the
   * company to put to work; those who work from home leave an empty desk.
   */
  function createStaff(rooms, random = Math.random, onDone = () => {}, crew = createPeople(random)) {
    const workplaces = seatEveryone(rooms, crew.people).filter(({ who }) => !who.remote);
    const desks = createDesks(workplaces, random);
    const between = (a, b) => a + random() * (b - a);
    const pick = (list) => list[Math.floor(random() * list.length)];
    /** Like pick, but some are likelier than others. */
    const favour = (list, weight) => {
      const weights = list.map(weight);
      let roll = random() * weights.reduce((a, b) => a + b, 0);
      return list.find((_, n) => (roll -= weights[n]) <= 0) ?? list.at(-1);
    };
    const people = workplaces.map(({ who, room, seat }) => newcomer(room, seat, who));

    // ---- character

    /** How far a trait is from the middle, from -1 to 1. */
    const off = (p, trait) => (p.who.traits[trait] - 50) / 50;
    const allied = (a, b) => crew.isAlly(a.who, b.who);
    const hates = (a, b) => crew.isEnemy(a.who, b.who);
    /** How glad `a` would be to deal with `b`: around 1, more for friends, less for foes. */
    const liking = (a, b) =>
      (allied(a, b) ? 4 : hates(a, b) ? 0.25 : 1) * (1 + charm(b.who) * 0.3);
    let nextTrip = 2;
    let nextChat = 6;
    let nextChatter = 4;
    let clock = 0;
    let nextHuddle = between(40, 120);
    let calling = null; // the department about to have one
    const huddles = []; // mini-meetings: at a department's little table, or a boss's desk
    let nextAudience = between(15, 50);
    let nextCard = between(10, 50);
    let nextErrand = between(60, 200); // to the storage closet
    let nextReboot = between(40, 160); // to the server room
    let nextChess = between(60, 300);
    const greeted = new Map(); // when each pair last spoke in passing
    let meeting = null; // the one in the conference room, if any
    const bookings = []; // the conference room's next few meetings, soonest first
    let interrupted = null; // how the player has just disturbed it, if they have
    const chess = { turn: 0, next: 8 };
    let party = null; // cake in the break room
    let nextParty = between(400, 900);
    let nextRound = between(20, 70); // when the CEO next leaves the office
    let nextCourier = 4;
    let nextAcross = 3;
    let nextTemper = 0;
    let nextToss = between(40, 160);
    let nextOddity = between(150, 300);
    let nextScheme = between(60, 200);
    const events = []; // what went on behind people's backs, latest last
    const scraps = []; // papers dropped on the floor
    const puffs = []; // sneezes and worse
    const tosses = []; // paper balls in the air
    const oddities = {}; // how often each has happened
    const notices = []; // things the player should see that don't end a conversation
    // What the month brings, from run.js: who has which routine, and whose birthday it is.
    let almanac = { routine: () => null, birthday: () => null, holiday: () => false };
    let drill = null; // the fire alarm, while everybody's out: see evacuate()
    let facts = () => []; // and what somebody knows, which some of them pass on
    const rituals = new Map(); // seconds until each next does what they always do
    let feted = false; // whether this month's cake has been cut

    function newcomer(id, seat, who) {
      return {
        who, // the person: see people.js
        look: who.id + 1, // their row in the character art, after the player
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
        blocked: 0, // seconds held up by someone in the way
        nextLook: 0,
        nextBump: 0,
        chatting: 0, // seconds left talking to someone
        pause: 0, // seconds stopped to say hello
        hurry: false,
        quietUntil: 0, // no more passing hellos before this
        withPlayer: false, // in conversation with the player: see chat.js
        waiting: false, // standing by until the player has finished with somebody
        bubble: false, // false, "talk", "hurry", "wants" or "wait"
        fidget: null, // a passing gesture or glance: { kind, seconds }
        nextFidget: between(2, 60),
        nextHabit: null, // a gesture they have a particular reason to make next
        sawPlayer: -999, // when they last had the chance to notice the player
        response: null, // and what they did: "hello", "wants" or nothing
        hello: 0, // seconds left greeting the player
        wants: false, // hovering near the player with something on their mind
        glanced: new Map(),
        carry: false, // holding a document
        pages: [], // and which: sheets from desks.js, or undefined for one nobody has seen yet
        cup: null, // holding a cup, full or empty
        stared: 0, // seconds the player has been staring at them
        noted: 0, // and how often they have let on that they noticed
        facing: 0, // seconds left turned toward the player
        eyes: 0, // seconds of eye contact with the player, fading once it breaks
        bumps: 0, // how often the player has walked into them lately
        nod: 0,
        away: 0, // seconds of looking elsewhere before meeting someone's eye again
        gaze: null, // who they are looking at: { at, seconds }
        head: null, // which way that turns their head, if not straight ahead
        mood: null, // { kind: "happy", "upset", "irritated" or "startled", seconds }
        busy: 0, // seconds of looking extra diligent
        nap: 0,
        dance: 0,
      };
    }

    // ---- planning a trip

    const inUse = (thing) => people.some((p) => p.plan.some((step) => step.thing === thing));

    const route = (from, to) => roomsBetween(rooms, from, to).map((exit) => ({ exit }));

    const linger = (what) => between(...(LINGER[what] || LINGER.fiddling));

    function useSomething(roomId, kinds, seconds) {
      const free = rooms[roomId].uses.filter((u) => kinds.includes(u.kind) && !inUse(u));
      if (!free.length) return null;
      const thing = pick(free);
      seconds ||= linger(thing.kind);
      return { room: roomId, thing, stop: thing.at, sit: thing.sit && thing, seconds };
    }

    const rankOf = (p) => p.home.seat.rank;
    /** Holding a meeting from their own chair, or about to. */
    const hosting = (p) => huddles.some((h) => h.host === p);
    const atDesk = (p) => !p.withPlayer && p.seated === p.home.seat && !p.plan.length && !inUse(p) && !hosting(p);

    /** Who someone has a reason to walk over to: their chain of command and team. */
    function colleagues(who) {
      const me = who.home.seat;
      const dept = who.home.room;
      return people.filter((p) => {
        const them = p.home.seat;
        if (p === who || !atDesk(p)) return false;
        // Friends elsewhere are reason enough.
        if (allied(who, p) && them.role !== "receptionist") return true;
        const sameDept = p.home.room === dept;
        if (me.rank === 1) return sameDept && them.team === me.team;
        if (me.rank === 2)
          return sameDept && (them.team === me.team || them.rank === 3 || them.rank === 2);
        return (sameDept && them.rank < 3) || them.rank === 4 || them.rank === 3;
      });
    }

    function chatWith(who, free = colleagues(who)) {
      if (!free.length) return null;
      const friend = favour(free, (p) => liking(who, p));
      const roomId = friend.home.room;
      const [x, y, face] = friend.home.seat.visit;
      // The CEO or a director at your desk usually gets you on your feet.
      const honour = rankOf(who) >= 3 && rankOf(friend) < rankOf(who) &&
        random() < 0.7 - leaning(friend.who) * 0.3 + off(friend, "integrity") * 0.15;
      return {
        room: roomId, thing: friend, stop: [x, y], face, friend, honour, seconds: linger("visit"),
      };
    }

    function idea(who) {
      const here = who.home.room;
      // The unscrupulous find their way to the break room more often than the rest.
      const roll = Math.min(0.999, random() ** (1 + off(who, "integrity") * 0.5));
      // Directors spend much of their time calling on their own people.
      if (rankOf(who) === 3 && roll < 0.25) return chatWith(who);
      if (rankOf(who) === 3 && roll < 0.5) return rounds(who, here);
      if (roll < 0.14) return delivery(who);
      if (roll < 0.28) return useSomething(here, HANDY);
      if (roll < 0.48) return chatWith(who);
      if (roll < 0.66) return rest(who, "break", BREAKS);
      if (roll < 0.82) return rest(who, "break", RESTFUL);
      return rest(who, "lobby", RESTFUL);
    }

    // ---- the same thing every day: see routines.js

    function runRoutines(dt) {
      for (const p of people) {
        const routine = almanac.routine(p.who);
        if (!routine) continue;
        const [step] = p.plan;
        if (routine.puff && step?.ritual && step.there && !p.moving && (p.nextPuff = (p.nextPuff ?? 2) - dt) <= 0) {
          puff(p, routine.puff);
          p.nextPuff = routine.puff === "smoke" ? between(3, 6) : between(14, 25);
        }
        if (!rituals.has(p)) rituals.set(p, between(...(routine.first ?? [20, routine.every[1]])));
        const left = rituals.get(p) - dt;
        rituals.set(p, left);
        if (left > 0) continue;
        const [room, kinds] = routine.at;
        const free = atDesk(p) && !p.talk && !p.nap && !p.chatting && !keptIn(p.home.room) && awayFrom(p.home.room) < MOST_AWAY_PER_ROOM &&
          people.filter((q) => q.plan.length && !inMeeting(q)).length < MOST_AWAY;
        const errand = free && routine.how !== "skip" && useSomething(room ?? p.home.room, kinds, between(...routine.stay));
        if (!errand && routine.how !== "skip") rituals.set(p, 6); // busy now, but they'll get there
        else rituals.set(p, between(...routine.every) * (routine.how === "more" ? 0.4 : 1));
        if (errand) send(p, { ...errand, ritual: routine.id });
      }
    }

    /** A break, which some stretch and others cut short. */
    function rest(who, room, kinds) {
      const errand = useSomething(room, kinds);
      if (errand) errand.seconds *= 1 - off(who, "integrity") * 0.35;
      return errand;
    }

    /** Off to the closet behind the bookcase: for supplies, or for a quiet word. */
    function toStorage() {
      const free = people.filter(
        (p) => p.home.room === "coo" && atDesk(p) && !p.talk && !p.nap && rankOf(p) < 3,
      );
      if (!free.length || keptIn("coo") || awayFrom("coo") >= MOST_WITH_COURIERS) return false;
      const one = pick(free);
      const shelves = rooms.storage.uses.filter((u) => u.kind === "stores");
      const go = (who, thing, seconds) => {
        who.hurry = false;
        send(who, { room: "storage", thing, stop: thing.at, seconds, bringBack: random() < 0.7 });
      };
      const mates = free.filter((p) => p !== one && !hates(one, p) && (allied(one, p) || p.home.seat.team === one.home.seat.team));
      const other = mates.length && favour(mates, (p) => liking(one, p));
      // Two of them in a closet are not counting toner.
      if (other && awayFrom("coo") === 0 && random() < 0.35) {
        const seconds = between(40, 80);
        shelves.forEach((thing, n) => go(n ? other : one, thing, seconds));
        confide(one, other);
        confide(other, one);
      } else go(one, pick(shelves), linger("stores"));
      return true;
    }

    /** Two who get on, or one to join whoever is already there, go for a sit-down in the break room. */
    function elevenses() {
      const free = people.filter((p) => atDesk(p) && !p.talk && !p.nap && !p.chatting && p.rested > 20 && rankOf(p) < 3 &&
        !STAY_PUT.includes(p.home.seat.role) && !keptIn(p.home.room) && awayFrom(p.home.room) < MOST_WITH_COURIERS);
      const there = people.find((p) => p.room === "break" && loitering(p) && !p.plan[0].party);
      const go = (p) => {
        const errand = p && useSomething("break", RESTFUL, between(45, 80));
        if (!errand) return null;
        p.hurry = false;
        send(p, errand);
        return p;
      };
      const joins = (one) => {
        const mates = free.filter((p) => p !== one && !hates(one, p) && !hates(p, one));
        return mates.length ? go(favour(mates, (p) => liking(one, p) * (1 + Math.max(0, off(p, "gossip"))))) : null;
      };
      if (there) return joins(there);
      const one = free.length && go(pick(free));
      return one && joins(one);
    }

    /** Something is humming at the wrong pitch. Engineers go and look, and so does IT. */
    function toServers() {
      const free = people.filter(
        (p) =>
          (p.home.seat.team === "Engineering" || p.who.job.title === "IT Support") &&
          atDesk(p) && !p.talk && !p.nap &&
          !keptIn(p.home.room) && awayFrom(p.home.room) < MOST_WITH_COURIERS,
      );
      const errand = free.length && useSomething("servers", ["rack", "console"], linger("servers"));
      if (!errand) return false;
      // DevOps and IT are the ones paid to care.
      const who = favour(free, (p) => (/DevOps|IT/.test(p.who.job.title) ? 4 : 1));
      who.hurry = random() < 0.25;
      send(who, errand);
      return true;
    }

    /** Some departments live by their planning boards: up, move a card, and back to work. */
    function toTheBoard() {
      const room = random() < 0.7 ? "coo" : "sales";
      const free = people.filter((p) => p.home.room === room && atDesk(p) && !p.talk && !p.nap && rankOf(p) < 3);
      if (!free.length || keptIn(room) || awayFrom(room) >= MOST_WITH_COURIERS) return false;
      const errand = useSomething(room, ["planning"], between(8, 20));
      if (errand) send(favour(free, (p) => 1 + off(p, "conscientiousness") * 0.6), errand);
      return Boolean(errand);
    }

    // ---- leading from the front

    /** Stand behind someone for a while and watch them work. Only the boss does this. */
    function overShoulder(friend) {
      const [x, y, face] = friend.home.seat.behind;
      return {
        room: friend.home.room, thing: friend, stop: [x, y], face, friend,
        oversee: true, seconds: between(7, 14),
      };
    }

    /** A walk round a department: two or three desks, one after another. */
    function rounds(who, dept) {
      const staff = people.filter((p) => p.home.room === dept && atDesk(p) && rankOf(p) === 1);
      const stops = [];
      // Anyone the boss regards as a threat gets watched the most.
      while (staff.length && stops.length < (random() < 0.5 ? 2 : 3)) {
        const next = favour(staff, (p) => (hates(who, p) ? 4 : 1));
        stops.push(overShoulder(staff.splice(staff.indexOf(next), 1)[0]));
      }
      return stops.length ? stops : null;
    }

    /** The CEO calls on a director, looks round a department, or just gets a coffee. */
    function ceoOut() {
      const ceo = people.find((p) => rankOf(p) === 4);
      if (!atDesk(ceo) || ceo.talk) return false;
      const roll = random();
      let errands = null;
      if (roll < 0.8) {
        const free = people.filter((p) => atDesk(p) && rankOf(p) === 3);
        const call = chatWith(ceo, free);
        if (call) errands = [call];
        if (call && roll < 0.45) errands.push(...(rounds(ceo, call.room) || []));
      } else errands = useSomething("break", roll < 0.93 ? ["coffee"] : RESTFUL);
      if (errands) send(ceo, errands);
      return Boolean(errands);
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

    const TITLES = { cfo: "Finance", coo: "Operations", sales: "Sales & Marketing", hr: "People & Legal" };

    /**
     * Keep three meetings in the diary. Mostly it is a whole department, and otherwise the
     * CEO with the directors. No department has two in a row.
     */
    function fillDiary() {
      while (bookings.length < 3) {
        const last = bookings.at(-1);
        const after = last ? last.at + last.length : clock;
        const dept = random() < 0.2 && last?.dept !== null ? null : pick(DEPARTMENTS.filter((id) => id !== last?.dept));
        bookings.push({
          at: after + (last || clock > 1 ? between(420, 840) : between(150, 400)),
          length: linger("meeting"),
          dept, // null for the leadership
          title: dept ? `${TITLES[dept]} department meeting` : "Leadership meeting",
        });
      }
    }

    /** Nobody wanders off just before their own department meets, or while it gathers. */
    const keptIn = (room) =>
      room === calling || (meeting ? meeting.phase === "gather" && meeting.dept === room : bookings[0]?.dept === room && bookings[0].at - clock < 45);

    const invited = (p) => {
      if (p.home.seat.role === "receptionist") return false;
      return meeting.dept ? p.home.room === meeting.dept || meeting.guests.includes(p) : rankOf(p) >= 3;
    };

    /** Where people stand once the chairs are gone, round the walls. Nobody is in the way of a chair. */
    const WALLS = [
      [70, 68, "down"], [98, 68, "down"], [208, 68, "down"], [236, 68, "down"],
      [32, 100, "right"], [32, 130, "right"], [272, 100, "left"], [272, 130, "left"],
      [124, 194, "up"], [156, 194, "up"], [188, 194, "up"], [220, 194, "up"],
    ].map(([x, y, face]) => ({ kind: "wall", area: [x - 4, y - 4, 8, 8], at: [x, y], face }));

    function callMeeting() {
      const { dept, title, length } = bookings[0];
      const ready = people.filter((p) => atDesk(p) && !p.talk);
      const members = ready.filter((p) => (dept ? p.home.room === dept : rankOf(p) >= 3 && p.home.seat.role !== "receptionist"));
      members.sort((a, b) => rankOf(b) - rankOf(a));
      const [leader] = members;
      // Without the boss, or with hardly anyone, it can wait. But not for long.
      if (!leader || members.length < 3 || rankOf(leader) < (dept ? 3 : 4)) {
        if (clock - bookings[0].at > 90) bookings.shift();
        return;
      }
      bookings.shift();
      // A few from elsewhere are asked along to a department's meeting, and sometimes the CEO.
      const guests = [];
      if (dept) {
        const others = ready.filter((p) => p.home.room !== dept && p.home.seat.role !== "receptionist" && awayFrom(p.home.room) < MOST_WITH_COURIERS);
        const wanted = Math.floor(between(2, 5));
        while (guests.length < wanted && others.length) {
          const guest = favour(others, (p) => (rankOf(p) === 4 ? 1.5 : rankOf(p) === 3 ? 0.5 : 1));
          others.splice(others.indexOf(guest), 1);
          guests.push(guest);
        }
      }
      meeting = { dept, title, length, guests, members: [], leader, phase: "gather", clock: 0, quiet: 0, next: 0, speaker: null, claimed: new Set(), disturbed: 0 };
      const presents = random() < 0.5;
      [...members, ...guests].forEach((who, n) => {
        const late = n > 1 && random() < 0.12;
        summon(who, who === leader && presents, n === 0 ? between(0, 3) : late ? between(26, 40) : between(1, 16), late);
      });
    }

    /** Send someone to the meeting. The seniors sit; the rest take a chair or stand by the wall. */
    function summon(who, presents, wait, late = false) {
      const { uses } = rooms.conference;
      const spare = (u) => !u.taken && !meeting.claimed.has(u);
      const chairs = uses.filter((u) => u.sit && spare(u));
      const walls = WALLS.filter(spare);
      const senior = rankOf(who) >= 3;
      const stands = !presents && (!chairs.length || (!senior && walls.length && random() < (late ? 0.6 : 0.25)));
      let thing;
      if (presents) thing = uses.find((u) => u.kind === "chart");
      else if (stands) thing = walls.length && pick(walls);
      else {
        // People fill in from the leader's end, though not strictly.
        const head = uses.find((u) => u.kind === "sofa");
        const order = new Map(chairs.map((u) => [u, senior && u === head ? -99 : Math.hypot(u.at[0] - head.at[0], u.at[1] - head.at[1]) + between(0, 70)]));
        thing = chairs.sort((a, b) => order.get(a) - order.get(b))[0];
      }
      if (!thing) return; // it is full, and they are not sorry
      if (!presents) meeting.claimed.add(thing);
      meeting.members.push(who);
      send(who, {
        room: "conference", thing, stop: thing.at, sit: thing.sit && thing, meeting,
        face: presents ? "down" : thing.face, leave: between(0, 9), carry: random() < 0.4,
      });
      who.hurry = late;
      who.plan.unshift({ wait });
    }

    /** Whoever was away from their desk when it was called hurries over once they are back. */
    function fetchTheRest() {
      if (meeting.phase === "on" && meeting.clock > meeting.length * 0.5) return;
      for (const p of people) {
        if (!meeting.members.includes(p) && invited(p) && atDesk(p) && !p.talk && !p.nap && p.rested > 2) summon(p, false, between(0, 3), true);
      }
    }

    const inPlace = (step) => (step.sit ? step.settled : step.there);
    const attending = (p) => p.plan[0]?.meeting === meeting && inPlace(p.plan[0]);

    function runMeeting(dt, player) {
      fillDiary();
      if (!meeting) return;
      meeting.clock += dt;
      fetchTheRest();
      const here = meeting.members.filter(attending);
      if (meeting.phase === "gather") {
        const all = here.length === meeting.members.length;
        if (!all && meeting.clock < 110) return;
        meeting.phase = "on";
        meeting.clock = 0;
        // Whoever is already in there is given a moment to take the hint.
        meeting.watched = player?.room === "conference";
        meeting.patience = PATIENCE;
        for (const p of here) if (p.talk) p.talk = p.talk.with.talk = null;
      }
      if (meeting.clock > meeting.length || !here.length) {
        meeting.over = true; // everyone packs up in their own time
        for (const p of here) {
          const roll = random(); // some meetings go better than others
          if (roll < 0.25) feel(p, "happy");
          else if (roll < 0.4) feel(p, "upset");
          else if (roll < 0.5) feel(p, "irritated");
        }
        meeting = null;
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
      else meeting.speaker = favour(here, talkative);
      if (meeting.speaker) hear(meeting.speaker, here);
      if (meeting.speaker && !meeting.political && random() < outspoken(meeting.speaker) * 0.08) {
        meeting.political = true; // once is plenty
        airViews(meeting.speaker, here.filter((p) => p !== meeting.speaker), meeting.title);
      }
    }

    /** Outgoing people do the talking, whether or not they have the most to say. */
    const talkative = (p) => Math.max(0.1, 1 + off(p, "extraversion") * 1.2 + (rankOf(p) - 1) * 0.2);

    /** The rest look at whoever has the floor, and some of them would rather not. */
    function hear(speaker, here) {
      for (const p of here) {
        if (p === speaker) continue;
        if (random() < 0.6 + charm(speaker.who) * 0.2) lookAt(p, speaker, between(1.5, 4));
        if (p.mood) continue;
        const pushy = Math.max(0, -off(speaker, "agreeableness"));
        if (random() < (hates(p, speaker) ? 0.3 : pushy * 0.08)) feel(p, "irritated");
        else if (allied(p, speaker) && random() < 0.12) p.nod = 0.7;
      }
    }

    const PATIENCE = 15; // seconds before staying becomes an offence of its own

    /** Walk in on a meeting and the talk stops while everyone looks at you. */
    function watchTheDoor(here, player, dt) {
      const inside = player?.room === "conference";
      if (inside && !meeting.watched) {
        meeting.patience = PATIENCE;
        disturb(player, "entered", here);
      } else if (inside && (meeting.patience -= dt) <= 0) {
        meeting.patience = PATIENCE * 1.6;
        disturb(player, "stayed", here);
      } else if (inside && (meeting.stare = (meeting.stare ?? 0) - dt) <= 0) {
        meeting.stare = between(5, 11); // and they don't quite forget you are there
        lookAt(pick(here), player, 1.5);
      }
      meeting.watched = inside;
    }

    // What a disturbance costs with each person present, before temperament.
    const RUDENESS = { entered: 3, stayed: 1.5, spoke: 2 };

    /**
     * The player has held up a meeting, and everyone in it thinks a little less of them:
     * the highly strung and disagreeable most, the kindly hardly at all. Each time in the
     * same meeting is worse than the last. They remember it, and it gets about.
     */
    function disturb(player, how, here = meeting.members.filter(attending)) {
      interrupted = how;
      const held = `the ${meeting.title}`;
      manners.noted("meeting", null, `You ${{ entered: "walked in on", stayed: "stayed in the room during", spoke: "talked to somebody in the middle of" }[how]} ${held}, and everyone stopped and looked at you.${meeting.disturbed ? "" : ` ${meeting.leader.who.name} was running it, with ${here.length} people there.`}`, how === "entered" && !meeting.disturbed ? 0 : 1, { present: here.map((p) => p.who).sort((a, b) => b.job.rank - a.job.rank) });
      meeting.quiet = how === "stayed" ? between(1.5, 2.5) : between(3.5, 5);
      meeting.stare = between(8, 14);
      const worse = Math.min(2.5, 1 + meeting.disturbed * 0.4);
      meeting.disturbed++;
      for (const p of here) {
        lookAt(p, player, meeting.quiet - between(0, 1.2));
        const temper = Math.max(0.3, 1 + (off(p, "neuroticism") - off(p, "agreeableness")) * 0.5);
        manners.wrong(p, "meeting", 0, { entered: `walking in on ${held}`, stayed: `staying in the room during ${held}`, spoke: `talking in the middle of ${held}` }[how]);
        const before = p.who.regard;
        crew.think(p.who, -RUDENESS[how] * worse * temper);
        p.hurtCost += before - p.who.regard;
        crew.learn(p.who, `They interrupted the ${meeting.title}${meeting.dept ? "" : ", of all things"}.`, null, 0, false, -2);
        if (random() < 0.12 * temper * worse) feel(p, "irritated", between(4, 8));
      }
    }

    /** Talking to someone who is in the meeting holds it up as well. */
    function speakUp(player, to) {
      if (to && meeting?.phase === "on" && attending(to)) disturb(player, "spoke");
      return to;
    }

    /** What is on in the conference room, and what is coming: seconds from now, soonest first. */
    function schedule() {
      const entry = ({ title, dept, length }, starts, on) => ({ title, dept, starts, length, on });
      const now = meeting ? [entry(meeting, meeting.phase === "on" ? -meeting.clock : 0, true)] : [];
      return [...now, ...bookings.map((b) => entry(b, Math.max(0, b.at - clock), false))];
    }

    // ---- mini-meetings, at a department's own little table

    /** A director or a team lead fetches two people for a few minutes over some papers. */
    function callHuddle(player) {
      // Settle on a department and keep people in until nearly everyone is at their desk.
      if (!calling || random() < 0.05) {
        const depts = Object.keys(rooms).filter((id) => rooms[id].nook);
        calling = depts.includes(player?.room) && random() < 0.5 ? player.room : pick(depts);
      }
      const room = calling;
      if (awayFrom(room) > 1) return false;
      const { nook, uses } = rooms[room];
      const places = nook.spots.length
        ? nook.spots.map((stop) => ({ stop, thing: { area: nook.top } }))
        : uses.filter((u) => u.kind === nook.kind && u.sit).map((u) => ({ stop: u.at, thing: u, sit: u }));
      if (places.some(({ sit, thing }) => sit?.taken || inUse(thing))) return false;
      if (uses.some((u) => u.kind === nook.kind && inUse(u))) return false;
      const staff = people.filter((p) => p.home.room === room && atDesk(p) && !p.talk && !p.nap);
      const leader = pick(staff.filter((p) => rankOf(p) === (random() < 0.7 ? 3 : 2)));
      if (!leader) return false;
      const { team, rank } = leader.home.seat;
      const free = staff.filter(
        (p) => rankOf(p) < rank && (rank === 3 || p.home.seat.team === team),
      );
      if (free.length < 2) return false;
      const guests = [favour(free, (p) => liking(leader, p))];
      guests.push(pick(free.filter((p) => p !== guests[0])));
      calling = null;
      const [tx, ty, tw, th] = nook.top;
      const group = gather(room, places, [leader, ...guests], "huddle");
      group.papers = [0, 1, 2].map((n) => {
        const x = tx + ((tw - 7) * (n + 0.5)) / 3;
        const y = ty + between(0.3, 0.7) * (th - 8);
        return { x, y, tx: x, ty: y };
      });
      const fetching = guests.map((friend) => {
        const [x, y, face] = friend.home.seat.visit;
        return { room, thing: friend, stop: [x, y], face, friend, seconds: between(3, 5), invites: group };
      });
      leader.hurry = false;
      send(leader, [...fetching, placeAt(group, 0)]);
      return true;
    }

    /** A small meeting that is about to happen. `kind` says how long it lasts. */
    function gather(room, places, members, kind) {
      const group = { room, places, members, kind, leader: members[0], phase: "gather", clock: 0, next: 0, shuffle: 2 };
      huddles.push(group);
      return group;
    }

    const placeAt = (group, n) => ({ room: group.room, ...group.places[n], huddle: group, leave: between(0, 5) });

    /** "Have you got five minutes?" */
    function join(who, group) {
      if (group.over || who.plan.length || who.seated !== who.home.seat) {
        group.members = group.members.filter((p) => p !== who);
        return;
      }
      who.hurry = false;
      send(who, { ...placeAt(group, group.members.indexOf(who)), carry: random() < 0.5 });
    }

    /** One or two people take the chairs in front of a director's desk, or the CEO's. */
    function callAudience(player) {
      const hosts = people.filter((p) => rankOf(p) >= 3 && atDesk(p) && !p.talk && !p.busy);
      if (!hosts.length) return false;
      const near = hosts.find((p) => p.home.room === player?.room);
      const host = near && random() < 0.5 ? near : pick(hosts);
      const { room } = host.home;
      const chairs = rooms[room].uses.filter((u) => u.kind === "chair" && !u.taken && !inUse(u));
      const free = people.filter((p) => {
        if (p === host || !atDesk(p) || p.talk || p.nap || STAY_PUT.includes(p.home.seat.role)) return false;
        if (keptIn(p.home.room) || awayFrom(p.home.room) >= MOST_WITH_COURIERS) return false;
        // Directors see the CEO. Team leads see any director; others see their own.
        if (rankOf(host) === 4) return rankOf(p) === 3;
        return rankOf(p) === 2 || (rankOf(p) === 1 && p.home.room === room);
      });
      if (!chairs.length || !free.length) return false;
      // The boss's door is open to all, and rather more open to some.
      const guests = [favour(free, (p) => liking(host, p))];
      const others = free.filter((p) => p !== guests[0] && p.home.room !== guests[0].home.room);
      if (others.length && chairs.length > 1 && random() < 0.7) guests.push(pick(others));
      const places = chairs.map((u) => ({ stop: u.at, thing: u, sit: u }));
      const group = gather(room, places, guests, "audience");
      Object.assign(group, { host, leader: host });
      guests.forEach((who, n) => {
        who.hurry = false;
        send(who, { ...placeAt(group, n), carry: random() < 0.4 });
      });
      return true;
    }

    const present = (group) => {
      const here = group.members.filter((p) => p.plan[0]?.huddle === group && inPlace(p.plan[0]));
      return group.host ? [group.host, ...here] : here;
    };

    function runHuddles(dt, player) {
      if (huddles.every((h) => h.kind !== "huddle") && (nextHuddle -= dt) <= 0)
        nextHuddle = callHuddle(player) ? between(120, 260) : 6;
      if (huddles.filter((h) => h.host).length < 2 && (nextAudience -= dt) <= 0)
        nextAudience = callAudience(player) ? between(45, 120) : 6;
      for (const group of [...huddles]) runHuddle(group, dt);
    }

    function runHuddle(group, dt) {
      group.clock += dt;
      const here = present(group);
      if (group.phase === "gather") {
        const expected = group.members.length + (group.host ? 1 : 0);
        if (here.length < expected && group.clock < 100) return;
        group.phase = "on";
        group.clock = 0;
        group.length = linger(group.kind);
      }
      if (group.clock > group.length || here.length < 2) {
        group.over = true;
        huddles.splice(huddles.indexOf(group), 1);
        if (random() < 0.6) feel(pick(group.members.concat(group.host || [])), pick(["happy", "happy", "upset"]));
        return;
      }
      if (group.host) group.host.chatting = 0.5; // hands off the paperwork
      if ((group.next -= dt) <= 0) {
        group.next = between(2, 5);
        group.speaker = random() < 0.12 ? null : random() < 0.45 ? group.leader : favour(here, talkative);
        if (!here.includes(group.speaker)) group.speaker = null;
        else if (group.speaker) hear(group.speaker, here);
      }
      for (const sheet of group.papers || []) {
        sheet.x += (sheet.tx - sheet.x) * Math.min(1, dt * 4);
        sheet.y += (sheet.ty - sheet.y) * Math.min(1, dt * 4);
      }
      if ((group.shuffle -= dt) > 0) return;
      group.shuffle = between(3, 7);
      if (group.papers) workOnPapers(group, pick(here));
      else gesture(group.host, sensible(pick(["read", "think", "tidy"]), group.host.home.seat));
    }

    /** Slide a sheet across the table, or pick one up and read it. */
    function workOnPapers(group, p) {
      const { nook } = rooms[group.room];
      const [x, y, w, h] = nook.top;
      if (random() < 0.35) {
        if (p.seated) gesture(p, "read");
        else p.carry = !p.carry; // on their feet, they hold on to it for a while
        return;
      }
      const sheet = pick(group.papers);
      // It stops in front of someone, or in the middle for everybody.
      const to = pick([...group.members, { x: x + w / 2, y: y + h / 2 }]);
      const within = (at, from, size) => Math.max(from, Math.min(from + size, at + between(-4, 4)));
      sheet.tx = within(to.x - 3, x, w - 7);
      sheet.ty = within(to.y - 8, y, h - 8);
      if (p.seated) p.fidget = { kind: "move", seconds: 1.4 };
      for (const q of group.members) if (q !== p && random() < 0.4) q.nod = 0.7;
    }

    // ---- looking at people

    const lookAt = (p, at, seconds) => (p.gaze = { at, seconds });

    /** Which way someone's head is turned, never further than a neck allows. */
    const headOf = (p) => World.headTurn(position(p), p, p.gaze.at);

    function updateGaze(p, dt) {
      p.head = null;
      if (p.lookAside > 0) p.lookAside -= dt;
      if (p.glance && !p.nap) {
        const { at, side } = p.glance;
        p.head = (at && World.headTurn(position(p), p, at)) || COMPASS[(COMPASS.indexOf(position(p)) + side + 8) % 8];
        return;
      }
      if (!p.gaze || p.lookAside > 0) return;
      p.gaze.seconds -= dt;
      const { at } = p.gaze;
      const gone = at.room !== p.room || Math.hypot(at.x - p.x, at.y - p.y) > 220;
      if (p.gaze.seconds <= 0 || gone) p.gaze = null;
      else if (!p.nap) p.head = headOf(p);
    }

    // ---- and the rest of the body, which says something, or nothing: see body.js

    let body = null;
    let feelings = null; // what somebody feels about the player, as weights: see tells.js
    /** Give them bodies. Without, they stand like posts, which the tests don't mind. */
    const embody = (theirs, leanings) => ([body, feelings] = [theirs, leanings]);

    /** Where the eyes and the feet go: to the desk or the door, or to whoever had better not hear this. */
    function elsewhere(p, felt) {
      const others = people.filter((q) => q !== p && q.room === p.room && !q.seated?.sofa);
      if (felt === "uneasy") return others.find((q) => rankOf(q) > Math.max(2, rankOf(p)) || hates(p, q)) ?? null;
      if (felt === "warm") return null;
      if (!p.seated && p.room === p.home.room && felt === "busy") return { x: p.home.seat.x + 8, y: p.home.seat.y + 16 };
      const [x, y, w, h] = rooms[p.room].exits[0].zone;
      return { x: x + w / 2, y: y + h / 2 };
    }
    /** What `p` feels about a colleague, as far as it shows. */
    function warmth(p, q) {
      const nerves = Math.max(0, off(p, "neuroticism"));
      return {
        plain: 3, tired: 0.4, busy: 0.5 + p.who.busyness / 60, warm: allied(p, q) ? 4 : hates(p, q) ? 0.1 : 1,
        cold: hates(p, q) ? 3.5 : 0.25, uneasy: nerves + (rankOf(q) > rankOf(p) + 1 ? 1.2 : 0) + (hates(q, p) ? 0.8 : 0),
      };
    }
    /** Somebody on their best behaviour minds their face. The feet tell a little more. */
    const honest = (p, weights) => (Nature.strains(p.who) ? { ...weights, cold: weights.cold + 0.5, uneasy: weights.uneasy + 0.3 } : weights);
    function bodily(p, dt, player) {
      if (!body) return;
      body.ease(p, dt);
      if (p.nap || p.moving) return;
      if (p.withPlayer && player) body.talk(p, dt, { to: player, off: (felt) => elsewhere(p, felt), leanings: () => honest(p, feelings(p.who, p.mood?.kind)) });
      // On their feet with nobody to talk to, they only stand the way they stand.
      else if (!p.seated && !p.talk && !p.carry && !p.chatting) body.talk(p, dt * 0.6, { to: null, leanings: () => ({ plain: 1, tired: p.who.busyness / 200 }) });
    }

    /** Everyone who is in a conversation right now, group by group. */
    function conversations() {
      const groups = [];
      for (const p of people) {
        const step = p.plan[0];
        if (p.talk?.leads && p.talk.total > 2) groups.push([p, p.talk.with]);
        else if (step?.there && step.friend && !step.oversee && !p.moving && !step.over)
          groups.push([p, step.friend]);
      }
      const { quiet } = meeting || {};
      if (meeting?.phase === "on" && quiet <= 0) groups.push(meeting.members.filter(attending));
      for (const group of huddles) if (group.phase === "on") groups.push(present(group));
      return groups;
    }

    /**
     * Nobody stares through a whole conversation. They look at whoever is speaking, away
     * for a moment, and back; listeners look for longer, and nod.
     */
    function attend(dt) {
      for (const group of conversations()) {
        const speaker = group.find((p) => p.bubble === "talk");
        for (const p of group) {
          if (p !== speaker && speaker && !p.nod && random() < dt * 0.15) p.nod = 0.7;
          const facing = speaker && speaker !== p ? speaker : group.find((q) => q !== p);
          if (body && facing && !p.nap && !p.moving) body.talk(p, dt * 0.8, { to: facing, off: (felt) => elsewhere(p, felt), leanings: () => warmth(p, facing) });
          if (p.gaze || p.nap || (p.away -= dt) > 0) continue;
          const others = group.filter((q) => q !== p);
          if (!others.length) continue;
          const listening = speaker && p !== speaker;
          const at = listening && random() < 0.8 ? speaker : pick(others);
          lookAt(p, at, listening ? between(1.8, 4.5) : between(1, 2.6));
          p.away = listening ? between(0.4, 1.4) : between(0.7, 2);
        }
      }
    }

    // ---- eye contact

    const position = (p) => (p.seated ? (p.seated.sofa?.sit[0] ?? p.seated.pose) : p.face);
    const FACING = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

    /** Is `a` turned roughly toward `b`? */
    function facing(a, b, direction) {
      const [dx, dy] = World.DIRS[direction];
      const gap = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return ((b.x - a.x) * dx + (b.y - a.y) * dy) / gap > 0.75;
    }

    /** Two people sitting opposite each other, near enough to notice. */
    function across(a, b) {
      if (a.room !== b.room || Math.hypot(a.x - b.x, a.y - b.y) > 120) return false;
      const [one, two] = [a, b].map((p) => p.pose || position(p));
      const [ox, oy] = FACING[one];
      const [tx, ty] = FACING[two];
      return ox + tx === 0 && oy + ty === 0 && facing(a, b, one) && facing(b, a, two);
    }

    /** One person looks up at whoever sits opposite. If they look back, it may lead somewhere. */
    function lookAcross(player) {
      const free = people.filter(
        (p) => p.seated && !p.talk && !p.nap && !p.busy && !p.gaze && !p.withPlayer && !p.plan[0]?.meeting,
      );
      if (!free.length) return;
      const a = pick(free);
      if (player?.sitting && across(a, player)) {
        lookAt(a, player, between(2, 3.5));
        return;
      }
      const b = free.find((p) => p !== a && across(a, p));
      if (!b) return;
      lookAt(a, b, between(2, 3));
      if (random() < 0.6) glancesBack.push({ a, b, wait: between(0.4, 1), held: 0 });
    }

    const glancesBack = [];

    function runEyeContact(dt, player) {
      for (const look of glancesBack) {
        const { a, b } = look;
        if ((look.wait -= dt) > 0) continue;
        if (!look.held) lookAt(b, a, 2);
        look.held += dt;
        const broken = a.gaze?.at !== b || b.gaze?.at !== a || a.talk || b.talk || a.withPlayer || b.withPlayer;
        if (!broken && look.held < 1.1) continue;
        look.over = true;
        if (broken) continue;
        // Held long enough: say something, share a smile, or look away.
        const roll = random();
        if (roll < 0.5) chat(a, b, between(3, 8));
        else if (roll < 0.8) for (const p of [a, b]) feel(p, "happy");
      }
      for (let n = glancesBack.length - 1; n >= 0; n--) if (glancesBack[n].over) glancesBack.splice(n, 1);
      for (const p of people) meetEyes(p, player, dt);
    }

    /**
     * Keep staring at someone and they always acknowledge you. The one you are looking
     * straight at feels it first; keep it up and it stops being charming.
     */
    function stares(dt, player) {
      const inView = (p) => {
        const gap = player?.room === p.room ? Math.hypot(p.x - player.x, p.y - player.y) : 999;
        return player?.face && gap < 100 && facing(player, p, player.face) ? gap : null;
      };
      const [dx, dy] = player?.face ? World.DIRS[player.face] : [0, 0];
      const aside = (p) => Math.abs((p.x - player.x) * dy - (p.y - player.y) * dx);
      const watched = people.filter((p) => inView(p) !== null);
      const score = (p) => inView(p) + aside(p) * 2;
      const [target] = watched.sort((a, b) => score(a) - score(b));
      for (const p of people) {
        p.facing = Math.max(0, p.facing - dt);
        if (!watched.includes(p)) {
          p.ogled = false;
          p.stared = Math.max(0, p.stared - dt * 1.5);
          if (!p.stared) p.noted = 0;
          continue;
        }
        p.ogled = p === target; // the one it is all about
        p.stared += p === target ? dt : dt * 0.4;
        if (p.stared < [2.2, 9][p.noted] || p.noted > 1) continue;
        p.noted++;
        acknowledge(p, player);
      }
    }

    function acknowledge(p, player) {
      const rude = p.noted > 1 || p.bumps > 1;
      lookAt(p, player, 2.4);
      p.facing = 2.4;
      if (p.nap) {
        p.nap = 0;
        feel(p, "startled");
        return;
      }
      if (rude) feel(p, "irritated");
      else {
        p.nod = 0.7;
        if (!p.mood && random() < 0.6) feel(p, "happy", between(3, 6));
        if (!p.talk && !p.plan[0]?.meeting && random() < 0.4) p.hello = 1.2;
      }
    }

    /** Look at someone and they may look back; hold it and they will acknowledge you. */
    function meetEyes(p, player, dt) {
      const near = player?.room === p.room && Math.hypot(p.x - player.x, p.y - player.y) < 80;
      const watched = near && player.face && facing(player, p, player.face);
      if (watched && p.gaze?.at === player) {
        const before = p.eyes;
        p.eyes = Math.min(4, p.eyes + dt);
        if (before < 1.3 && p.eyes >= 1.3 && !p.talk && !p.wants && random() < 0.6) {
          p.hello = 1.3;
          if (random() < 0.6) feel(p, "happy");
        }
        return;
      }
      p.eyes = Math.max(0, p.eyes - dt * 0.4);
      if (!watched || p.gaze || p.talk || p.nap || p.plan[0]?.meeting) return;
      // Being stared at is felt sooner or later, sooner from the seat opposite.
      const chance = player.sitting && p.seated && across(p, player) ? 0.25 : 0.1;
      if (random() < chance * dt) lookAt(p, player, between(1.5, 3));
    }

    // ---- bumping into people

    /** Did they see it coming? Then it's funny. If not, it isn't. */
    function react(p, by, aware) {
      p.pause = Math.max(p.pause, 0.7);
      lookAt(p, by, 1.8);
      const roll = random();
      if (by.who && hates(p, by)) feel(p, "irritated"); // of all people
      else if (aware) feel(p, roll < 0.85 ? "laugh" : "happy");
      // The good-looking are forgiven almost anything.
      else if (by.who && random() < charm(by.who) * 0.6) feel(p, "happy");
      else feel(p, roll < 0.7 + off(p, "neuroticism") * 0.25 ? "irritated" : "startled");
    }

    function collide(a, b) {
      const seen = a.gaze?.at === b || b.gaze?.at === a || (facing(a, b, a.face) && facing(b, a, b.face));
      react(a, b, seen);
      if (!b.plan[0]?.friend) react(b, a, seen);
    }

    /** The player has walked into someone. Returns true if it registered. */
    function bump(p, player) {
      if (clock < p.nextBump) return false;
      p.bumps = clock - (p.lastBump ?? -999) < 30 ? p.bumps + 1 : 1;
      p.lastBump = clock;
      manners.hurt(p);
      p.nextBump = clock + 2.5;
      const aware = p.eyes > 0.5 || p.gaze?.at === player || (p.moving && facing(p, player, p.face));
      react(p, player, aware && p.bumps < 3); // the joke wears thin
      if (p.wants) p.wants = false;
      return true;
    }

    // ---- moods

    const MOOD_LASTS = { happy: [8, 20], upset: [15, 35], irritated: [9, 20], startled: [1.5, 2.2], laugh: [2, 3.5] };
    const feel = (p, kind, seconds) => {
      seconds ??= between(...MOOD_LASTS[kind]);
      // The highly strung take longer to get over things.
      if (kind === "irritated" || kind === "upset") seconds *= 1 + off(p, "neuroticism") * 0.5;
      p.mood = { kind, seconds, age: 0 };
    };

    /** Some people are simply having a good day, or a bad one. It shows, if you look. */
    function temper() {
      const free = people.filter((q) => !q.mood && !q.nap);
      if (!free.length) return;
      const p = favour(free, (q) => 1 + Math.abs(off(q, "neuroticism")) * 0.8);
      const sour = 0.5 + off(p, "neuroticism") * 0.4;
      feel(p, random() < sour ? pick(["irritated", "upset"]) : "happy", between(40, 110));
    }

    // ---- cake in the break room, once in a long while

    const table = (() => {
      const [top] = rooms.break.uses.filter((u) => u.kind === "stool");
      return [top.at[0] - 8, top.at[1] + 22, 16, 10];
    })();

    function throwParty() {
      const holiday = !feted && almanac.holiday();
      const guest = feted || holiday ? null : people.find((p) => p.who === almanac.birthday());
      const most = holiday ? 11 : 6;
      const spots = [];
      for (let n = 0; n < 16; n++) {
        const angle = (n / 16) * Math.PI * 2;
        const x = Math.round(table[0] + 8 + Math.cos(angle) * 48);
        const y = Math.round(table[1] + 10 + Math.sin(angle) * 34);
        const apart = spots.every(([a, b]) => Math.hypot(a - x, b - y) > 15);
        if (apart && isFree(rooms.break, x, y)) spots.push([x, y]);
      }
      const guests = [];
      const coming = (dept) => guests.filter((p) => p.home.room === dept).length;
      const free = people.filter((p) => atDesk(p) && !p.talk && !STAY_PUT.includes(p.home.seat.role));
      if (guest && free.includes(guest)) guests.push(...free.splice(free.indexOf(guest), 1));
      while (free.length && guests.length < Math.min(most, spots.length)) {
        const [p] = free.splice(Math.floor(random() * free.length), 1);
        if (coming(p.home.room) < (holiday ? 4 : 2)) guests.push(p);
      }
      if (guests.length < 4) return;
      const honours = guests.includes(guest) ? guest.who : null;
      party = { guests, clock: 0, length: 0, next: 0, speaker: null, over: false, holiday, honours };
      if (holiday || honours) {
        feted = true;
        notices.push({ kind: holiday ? "holiday" : "birthday", who: honours ?? guests[0].who });
      }
      guests.forEach((who, n) => {
        send(who, {
          room: "break", thing: { area: table }, stop: spots[n], party, leave: between(0, 12),
        });
        who.plan.unshift({ wait: between(0, 14) });
      });
    }

    function runParty(dt) {
      if (!party) {
        if ((nextParty -= dt) <= 0) throwParty();
        return;
      }
      party.clock += dt;
      const here = party.guests.filter((p) => p.plan[0]?.party === party && p.plan[0].there);
      if (!party.length) {
        if (here.length === party.guests.length || party.clock > 90)
          party.length = party.clock + between(45, 80) * (party.holiday ? 2 : 1);
        return;
      }
      if (party.clock > party.length || !here.length) {
        party.over = true;
        party = null;
        nextParty = between(900, 1500);
        return;
      }
      if ((party.next -= dt) > 0) return;
      party.next = between(1.5, 3.5);
      party.speaker = pick(here);
      for (const p of here) {
        if (p !== party.speaker) lookAt(p, party.speaker, between(1, 3));
        if (random() < 0.15) feel(p, "happy");
      }
    }

    // Standing up for someone doesn't count: they haven't left their desk.
    // Those about to be fetched for a mini-meeting do.
    const awayFrom = (id) =>
      people.filter(
        (p) =>
          p.home.room === id &&
          ((p.plan.length && !p.plan[0].attend) || huddles.some((h) => h.members.includes(p))),
      ).length;

    function startTrip() {
      const ready = people.filter(
        (p) =>
          p.seated === p.home.seat &&
          !p.talk &&
          !p.plan.length &&
          !p.chatting &&
          p.rested > 45 &&
          !hosting(p) &&
          !keptIn(p.home.room) &&
          awayFrom(p.home.room) < MOST_AWAY_PER_ROOM &&
          !inUse(p) &&
          rankOf(p) < 4 && // the CEO keeps a diary of their own: see ceoOut()
          !STAY_PUT.includes(p.home.seat.role),
      );
      if (!ready.length || startChess(ready)) return;
      const who = favour(ready, (p) => 1 - off(p, "integrity") * 0.4 + off(p, "extraversion") * 0.2);
      if (desks.needsWashing(who.home.seat) && random() < 0.35 && washUp(who)) return;
      if (desks.congested(who.home.seat) && random() < 0.5 && fileAway(who)) return;
      // Now and then two teammates take their coffee together.
      if (who.home.seat.rank < 3 && random() < 0.18 && coffeeTogether(who)) return;
      const errand = idea(who);
      if (!errand) return;
      if (Array.isArray(errand)) {
        send(who, errand);
        return;
      }
      // Some people are in a hurry: quick feet, short stay.
      who.hurry = !errand.sit && random() < 0.15;
      if (who.hurry) errand.seconds = between(3, 8);
      send(who, errand);
    }

    /** Set off on one errand, or several in a row, and then back to the desk. */
    function send(who, errands) {
      const list = [errands].flat();
      const { seat } = who.home;
      // On the way to the break room, take the empty cup and rinse it first.
      if (list[0].room === "break" && list[0].thing && !list[0].party && desks.needsWashing(seat)) {
        const sink = list[0].thing.kind !== "sink" && useSomething("break", ["sink"], between(5, 10));
        if (sink) list.unshift(sink);
        if (sink || list[0].thing.kind === "sink") who.cup = desks.takeCup(seat);
      }
      who.carry = Boolean(list[0].deliver || list[0].carry);
      if (list[0].deliver) who.pages = list[0].fresh ? who.pages : [desks.takePaper(seat)];
      else if (who.carry) who.pages = [undefined];
      else who.pages = [];
      who.fidget = null;
      who.nap = 0;
      // Someone already on their feet just changes course.
      who.plan = who.seated ? [{ getUp: true }] : [];
      let room = who.room;
      for (const errand of list) {
        who.plan.push(...route(room, errand.room), errand);
        room = errand.room;
      }
      who.plan.push(...route(room, who.home.room), {
        home: true, meeting: list[0].meeting, party: list[0].party, fromHuddle: Boolean(list.at(-1).huddle),
      });
    }

    /** Someone is nearly always taking a document somewhere. */
    function sendCourier() {
      const ready = people.filter(
        (p) =>
          atDesk(p) &&
          !p.talk &&
          !p.chatting &&
          p.rested > 20 &&
          rankOf(p) < 4 &&
          !STAY_PUT.includes(p.home.seat.role) &&
          !keptIn(p.home.room) &&
          awayFrom(p.home.room) < MOST_WITH_COURIERS,
      );
      if (!ready.length) return;
      const who = pick(ready);
      const errand = delivery(who);
      if (!errand) return;
      who.hurry = random() < 0.12;
      send(who, errand);
    }

    /** Can't see the desk any more: most of the pile goes in a cabinet, or the closet. */
    function fileAway(who) {
      const [room, kind] = who.home.room === "coo" ? ["storage", "archive"] : [who.home.room, "cabinet"];
      const errand = useSomething(room, [kind], between(10, 24));
      if (!errand) return false;
      desks.clearOut(who.home.seat);
      send(who, { ...errand, carry: true, filing: true });
      return true;
    }

    /** An empty cup eventually shames its owner into washing it. */
    function washUp(who) {
      const sink = useSomething("break", ["sink"], between(6, 14));
      if (!sink) return false;
      const refill = random() < 0.6 && useSomething("break", ["coffee"], between(15, 50));
      send(who, refill ? [sink, refill] : sink);
      return true;
    }

    function coffeeTogether(who) {
      const mates = colleagues(who).filter(
        (p) => p.home.room === who.home.room && !hates(who, p) && (allied(who, p) || p.home.seat.team === who.home.seat.team),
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
        const mate = favour(free, (p) => liking(who, p));
        mate.hurry = false;
        send(mate, second);
      }
      return true;
    }

    /** Pod partners swap a few words without leaving their chairs. */
    function neighbourChat() {
      const free = people.filter((p) => atDesk(p) && !p.talk && p.home.seat.rank === 1);
      if (!free.length) return;
      const a = favour(free, (p) => 1 + off(p, "extraversion") * 0.7);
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

    /** A paper ball, from one bored desk to the next. */
    function toss() {
      const free = people.filter((p) => atDesk(p) && !p.talk && rankOf(p) === 1);
      if (!free.length) return;
      const a = pick(free);
      const b = free.find((p) => {
        const gap = Math.hypot(p.x - a.x, p.y - a.y);
        return p.home.room === a.home.room && gap > 50 && gap < 130;
      });
      // Not with the boss in the room.
      if (!b || people.some((p) => p.room === a.room && p.moving && rankOf(p) > 2)) return;
      a.fidget = { kind: "stretch", seconds: 0.8 };
      lookAt(a, b, 3);
      tosses.push({ room: a.room, from: a, to: b, t: 0 });
    }

    function runTosses(dt) {
      for (const ball of tosses) {
        ball.t += dt / 0.9;
        if (ball.t < 1) continue;
        lookAt(ball.to, ball.from, 2);
        feel(ball.to, random() < 0.6 ? "happy" : "irritated");
        feel(ball.from, "happy");
      }
      while (tosses[0]?.t >= 1) tosses.shift();
    }

    // ---- conversations

    let watched = null; // the room that the player is in
    /** Whether somebody keeps the peace because the new person is there to see it: see welcome.js. */
    const discreet = (room, ...who) => room === watched && random() < Math.max(...who.map((p) => Nature.guard(p.who)));

    /** One tells the other something about a third person, if they are the type. */
    function confide(teller, listener) {
      crew.passOn(teller.who, listener.who); // the apprentice is as good a subject as any
      if (random() >= crew.indiscretion(teller.who, listener.who)) return;
      const about = crew.gossip(teller.who, listener.who);
      if (about) record("gossip", teller.who, about, { to: listener.who, room: teller.room });
    }

    function record(kind, by, about, more = {}) {
      events.push({ kind, by, about, time: clock, ...more });
      if (events.length > 300) events.shift();
    }

    function chat(a, b, seconds, kind = "talk") {
      const [sour, warm] = [hates(a, b) || hates(b, a), allied(a, b)];
      if (kind === "talk" && seconds > 2) {
        // Friends take their time over it. Enemies keep it short, or have it out.
        seconds *= warm ? 1.4 : sour ? 0.7 : 1;
        const combative = 0.25 - (off(a, "agreeableness") + off(b, "agreeableness")) * 0.2;
        if (sour && random() < combative && !discreet(a.room, a, b)) return argue(a, b, seconds + 3);
        confide(a, b);
        confide(b, a);
        const loud = [a, b].find((p) => random() < outspoken(p) * 0.4 && !discreet(p.room, p));
        if (loud) {
          const other = loud === a ? b : a;
          airViews(loud, [other]);
          // And some people will not let that pass.
          if (divided(a, b) && random() < combative) return argue(a, b, seconds + 3);
        }
      }
      a.talk = { with: b, seconds, total: seconds, leads: true, kind };
      b.talk = { with: a, seconds, total: seconds, kind };
      lookAt(a, b, Math.min(seconds, between(1.5, 3)));
      lookAt(b, a, Math.min(seconds, between(1.5, 3)));
      if (sour && random() < 0.4) feel(hates(a, b) ? a : b, "irritated");
      else if (random() < (warm ? 0.5 : 0.25)) feel(pick([a, b]), "happy");
    }

    /** The disorganised let their politics out at work. Moderates have little to let out. */
    const outspoken = (p) => (Math.abs(leaning(p.who)) < 0.2 ? 0 : Math.max(0.02, -off(p, "conscientiousness")));
    const divided = (a, b) => Math.abs(a.who.politics - b.who.politics) > 35;

    /** Someone says what they think of the state of the country. It pleases those who agree. */
    function airViews(speaker, listeners, title = null) {
      for (const p of listeners) {
        if (divided(p, speaker)) {
          crew.sway(p.who, speaker.who, -6);
          if (random() < 0.6 - off(p, "agreeableness") * 0.2) feel(p, "irritated");
        } else if (Math.abs(p.who.politics - speaker.who.politics) < 20) {
          crew.sway(p.who, speaker.who, 4);
          p.nod = 0.7;
        }
      }
      record("politics", speaker.who, null, { room: speaker.room, meeting: title, present: listeners.map((p) => p.who) });
    }

    /** Voices are not raised. Nobody nearby is fooled. */
    function argue(a, b, seconds) {
      a.talk = { with: b, seconds, total: seconds, leads: true, kind: "argue" };
      b.talk = { with: a, seconds, total: seconds, kind: "argue" };
      for (const [p, q] of [[a, b], [b, a]]) {
        lookAt(p, q, seconds);
        feel(p, off(p, "agreeableness") > 0.3 ? "upset" : "irritated");
      }
      for (const p of near(a, 90)) if (p !== b && random() < 0.6) lookAt(p, pick([a, b]), between(1.5, 3));
      record("argument", a.who, b.who, { room: a.room });
    }

    // ---- behind people's backs

    /** Someone with few scruples helps themselves to a paper from an absent enemy's desk. */
    function sabotage() {
      const schemers = people.filter(
        (p) => atDesk(p) && !p.talk && rankOf(p) < 4 && off(p, "integrity") < 0 && !STAY_PUT.includes(p.home.seat.role),
      );
      for (const who of schemers.sort((a, b) => off(a, "integrity") - off(b, "integrity"))) {
        const target = people.find(
          (p) => hates(who, p) && p.room !== p.home.room && p.home.seat.role !== "receptionist" &&
            desks.at(p.home.seat).papers.length && awayFrom(who.home.room) < MOST_WITH_COURIERS,
        );
        if (!target || keptIn(who.home.room) || discreet(who.room, who) || discreet(target.home.room, who)) continue;
        const { seat, room } = target.home;
        const [x, y, face] = seat.visit;
        who.hurry = true;
        send(who, { room, thing: { area: seat.area }, stop: [x, y], face, seconds: between(3, 6), sabotage: target });
        return true;
      }
      return false;
    }

    /** Others prefer to do it properly, and take the matter to Human Resources. */
    function complain() {
      const [desk] = people.filter((p) => p.home.room === "hr" && p.home.seat.team === "People" && atDesk(p) && !p.talk);
      if (!desk) return false;
      const sore = people.filter(
        (p) => p !== desk && atDesk(p) && !p.talk && rankOf(p) < 4 && !STAY_PUT.includes(p.home.seat.role) &&
          !keptIn(p.home.room) && awayFrom(p.home.room) < MOST_WITH_COURIERS &&
          crew.enemies(p.who).some((q) => q !== desk.who),
      );
      if (!sore.length) return false;
      const who = favour(sore, (p) => 1.1 + off(p, "neuroticism") * 0.6 - off(p, "agreeableness") * 0.5 + leaning(p.who) * 0.6);
      const about = pick(crew.enemies(who.who).filter((q) => q !== desk.who));
      send(who, { ...chatWith(who, [desk]), honour: false, complaint: about });
      return true;
    }

    /** What a schemer has just done comes to light, though not who did it. */
    function finishScheme(who, step) {
      if (step.sabotage) {
        const { seat } = step.sabotage.home;
        const page = step.sabotage.seated !== seat && desks.takePaper(seat);
        if (!page) return; // caught in time
        who.carry = true;
        who.pages = [page];
        step.sabotage.robbed = true;
        record("sabotage", who.who, step.sabotage.who, { room: who.room });
      }
      if (step.complaint) {
        const upheld = crew.complain(who.who, step.complaint, step.friend.who);
        record("complaint", who.who, step.complaint, { to: step.friend.who, upheld });
        feel(who, upheld ? "happy" : "irritated");
      }
    }

    const onFoot = (p) => p.moving || p.pause > 0;
    // Somewhere they are staying a while: at an errand, not on the way to one.
    const loitering = (p) =>
      !onFoot(p) && p.plan[0]?.there && !p.plan[0].friend && !p.plan[0].exit && !p.plan[0].home;

    /** People who have settled near each other strike up a chat, on a break most of all. */
    function chatter() {
      const busy = (p) => p.plan[0].huddle || p.plan[0].confront || (meeting?.phase === "on" && p.plan[0].meeting === meeting);
      const free = people.filter((p) => loitering(p) && !p.talk && !p.withPlayer && !p.waiting && !busy(p));
      for (const a of free) {
        if (a.talk) continue;
        const b = free.find(
          (p) => p !== a && !p.talk && p.room === a.room && Math.hypot(p.x - a.x, p.y - a.y) < 100,
        );
        const sociable = a.room === "break" || a.room === "storage" || a.room === "conference";
        if (!b) continue;
        const keen = 1 + (off(a, "extraversion") + off(b, "extraversion")) * 0.4;
        if (random() < (sociable ? 0.3 : 0.08) * keen * Math.sqrt(liking(a, b)))
          chat(a, b, between(4, 10) * (1 - off(a, "integrity") * 0.3));
      }
    }

    /** A word as two people pass: a hello, a chat on the way, or a rushed aside. */
    function passing() {
      const open = (p) => !p.talk && !p.withPlayer && !p.waiting && p.quietUntil <= clock && !p.plan[0]?.getUp;
      for (const a of people) {
        if (!a.moving || !open(a)) continue;
        for (const b of people) {
          if (b === a || b.room !== a.room || !open(b)) continue;
          if (Math.hypot(a.x - b.x, a.y - b.y) > (b.moving ? 24 : 34)) continue;
          const key = [a.look, b.look].sort((m, n) => m - n).join();
          if (clock - (greeted.get(key) ?? -999) < 90) continue;
          greeted.set(key, clock); // one chance per meeting, taken or not
          // People make a point of greeting whoever runs the place.
          const top = Math.max(rankOf(a), rankOf(b)) - 2;
          const eager =
            (b.moving ? 0.55 : 0.15) + (a.room === "break" ? 0.25 : 0) + (top > 0 ? top * 0.12 : 0) +
            (off(a, "extraversion") + off(b, "extraversion")) * 0.12 + (allied(a, b) ? 0.2 : 0);
          if (hates(a, b) || hates(b, a)) {
            // Not a word. Whoever minds the most makes sure it shows.
            const [sore, other] = hates(a, b) ? [a, b] : [b, a];
            if (random() < 0.5 + off(sore, "neuroticism") * 0.3) {
              lookAt(sore, other, 1.2);
              feel(sore, "irritated");
            }
            if (random() < 0.75) continue;
          }
          if (random() >= eager) continue;
          a.quietUntil = b.quietUntil = clock + 15;
          if (a.hurry || b.hurry) chat(a, b, 0.8, "hurry");
          else if (b.moving && a.face === b.face) chat(a, b, between(3, 6));
          else {
            // Usually a word and a look over the shoulder, without breaking stride.
            chat(a, b, 1.4);
            if (random() < 0.12) {
              a.pause = 1.1;
              if (b.moving) b.pause = 1.1;
            }
            const junior = rankOf(a) < rankOf(b) ? a : b;
            if (top > 0 && rankOf(a) !== rankOf(b) && random() < 0.6) feel(junior, "happy");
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
        if (near > 40 || !p.moving || p.hurry || p.talk || p.plan[0]?.getUp || player.using) continue;
        if (clock - p.sawPlayer < 100) continue;
        p.sawPlayer = clock;
        p.response = null;
        const roll = random();
        // You are the CEO's apprentice, so the CEO is the likeliest to say hello.
        if (roll > (rankOf(p) === 4 ? 0.6 : 0.2) + off(p, "extraversion") * 0.15) {
          if (roll > 0.7) lookAt(p, player, 1.2); // or they only look
          continue;
        }
        lookAt(p, player, 2);
        p.quietUntil = clock + 20;
        if (roll < 0.025 + (off(p, "openness") + off(p, "gossip")) * 0.012) {
          p.wants = true;
          p.response = "wants";
          p.pause = between(6, 10);
        } else {
          p.hello = 1.3;
          p.response = "hello";
          if (random() < 0.15) p.pause = 1.2;
          if (random() < 0.4) feel(p, "happy");
        }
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

    /** What they will really do: no sipping from an empty cup, or reading thin air. */
    function sensible(kind, seat) {
      if (kind === "sip" && !desks.canSip(seat)) return "tidy";
      if (kind === "read" && !desks.at(seat).papers.length && !desks.at(seat).tray.some(Boolean)) return "think";
      return kind;
    }

    function fidget(who, dt) {
      const { fidget: now, home } = who;
      if (now) {
        now.seconds -= dt;
        if (now.kind === "tidy" && !now.done && now.seconds < now.total / 2) {
          now.done = true;
          desks.tidy(home.seat);
        }
        if (now.seconds <= 0) who.fidget = null;
      }
      if (!who.seated || who.talk || who.chatting || who.fidget || who.nap || who.busy) return;
      if ((who.nextFidget -= dt) > 0) return;
      const sofa = who.seated.sofa;
      const step = who.plan[0];
      const where = !sofa ? "desk" : step?.chess ? "chess" : step?.meeting ? "meeting" : "lounge";
      who.nextFidget = where === "desk" ? between(25, 90) : between(8, 28);
      // The less conscientious have their phones out more.
      const likely = { ...LIKELY[where] };
      if (likely.phone) likely.phone *= 1 - off(who, "conscientiousness") * 0.8;
      let kind = who.nextHabit || choose(likely);
      who.nextHabit = null;
      if (where === "desk") kind = sensible(kind, who.home.seat);
      if (where === "desk" && kind === "sip") desks.sip(who.home.seat);
      gesture(who, kind);
    }

    function gesture(who, kind) {
      const seconds = between(...HABITS[kind]);
      who.fidget = { kind, seconds, total: seconds };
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

    /** Seated people look up at whoever walks by, the more so the grander they are. */
    function glances(player) {
      for (const walker of player ? [...people, player] : people) {
        if (!walker.moving) continue;
        const rank = walker === player ? 1 : rankOf(walker);
        for (const p of people) {
          if (p === walker || !p.seated || p.talk || p.room !== walker.room) continue;
          const gap = Math.hypot(walker.x - p.x, walker.y - p.y);
          const outranked = rank > 2 && rank > rankOf(p);
          if (gap > (outranked ? 70 : 45)) continue;
          if (outranked) lookBusy(p, walker);
          const key = walker === player ? "player" : walker;
          if (clock - (p.glanced.get(key) ?? -999) < 60) continue;
          p.glanced.set(key, clock);
          // Heads turn for rank, for beauty, and for anyone they can't stand.
          const pull = walker.who ? Math.max(0, charm(walker.who)) * 0.25 + (hates(p, walker) ? 0.3 : 0) : 0;
          if (random() < [0, 0.25, 0.3, 0.45, 0.75][rank] + pull) lookAt(p, walker, between(1.2, 2.4));
          const respects = rank === 4 ? 0.14 : p.home.room === walker.home?.room ? 0.03 : 0;
          if (outranked && random() < respects) standFor(p, walker);
        }
      }
    }

    /** The boss is coming: away with the phone, and wake up. */
    function lookBusy(p, boss) {
      if (!["phone", "nose", "snack"].includes(p.fidget?.kind) && !p.nap) return;
      if (p.nap) feel(p, "startled");
      p.fidget = null;
      p.nap = 0;
      p.busy = 8;
      lookAt(p, boss, 1);
    }

    /** On your feet for a moment, with a word and a smile, as the boss goes by. */
    function standFor(p, boss) {
      if (!atDesk(p)) return;
      p.seated = null;
      p.fidget = null;
      p.hello = 1.3;
      feel(p, "happy");
      p.plan.unshift({ attend: { from: boss }, until: clock + between(2.5, 4) });
      if (random() < 0.7) lookAt(boss, p, 1.8);
      if (random() < 0.4) boss.hello = 1.2;
    }

    /** The CEO walks into a department, and its director is often the first up. */
    function onEntrance(who) {
      if (rankOf(who) !== 4) return;
      const host = people.find((p) => rankOf(p) === 3 && p.home.room === who.room);
      if (host && random() < 0.5) standFor(host, who);
    }

    // ---- things nobody is proud of

    const near = (who, distance) =>
      people.filter(
        (p) => p !== who && p.room === who.room && Math.hypot(p.x - who.x, p.y - who.y) < distance,
      );
    const puff = (who, kind) => puffs.push({ room: who.room, x: who.x, y: who.y, kind, age: 0 });

    const ODD = {
      nap(p) {
        p.nap = between(25, 50);
      },
      nose(p) {
        gesture(p, "nose");
        for (const q of near(p, 75).slice(0, 1)) {
          lookAt(q, p, 2.5);
          feel(q, "irritated");
        }
      },
      sneeze(p) {
        p.sneeze = 0.5;
        puff(p, "sneeze");
        for (const q of near(p, 80)) lookAt(q, p, 1.5);
      },
      spill(p) {
        desks.spill(p.home.seat);
        feel(p, "irritated");
        p.nextHabit = "tidy";
        p.nextFidget = 1.5;
      },
      gas(p) {
        puff(p, "gas");
        // Those nearby know. The culprit studies the wall.
        for (const q of near(p, 70)) {
          lookAt(q, p, 3);
          feel(q, "irritated");
        }
        p.busy = 6;
      },
      stumble(p) {
        p.pause = 5;
        p.stumble = 0.7;
        p.hurry = false;
        const sheets = p.carry ? 5 : 1;
        for (let n = 0; n < sheets; n++)
          scraps.push({
            room: p.room, x: p.x + between(-16, 16), y: p.y + between(-3, 9), until: clock + 1.5 + n * 0.7,
          });
        feel(p, "upset");
        for (const q of near(p, 90)) lookAt(q, p, 2.5);
      },
      dance(p) {
        p.dance = between(5, 9);
        feel(p, "happy");
      },
      fish(p) {
        puff(p, "gas");
        for (const q of near(p, 200)) {
          lookAt(q, p, 4);
          feel(q, "irritated");
        }
      },
    };

    /** Whoever is in a position to, for each of them. */
    const CANDIDATES = {
      nap: (p) => atDesk(p) && rankOf(p) < 3,
      nose: (p) => atDesk(p),
      sneeze: (p) => p.seated && !p.talk,
      spill: (p) => atDesk(p) && desks.canSip(p.home.seat),
      gas: (p) => p.seated && near(p, 70).length > 0,
      stumble: (p) => p.moving && (p.carry || random() < 0.2) && p.plan.length && !p.plan[0].getUp && !p.plan[0].exit,
      dance: (p) => p.room === "break" && loitering(p) && !p.seated && !near(p, 300).length,
      fish: (p) => p.plan[0]?.thing?.kind === "microwave" && loitering(p) && near(p, 200).length > 0,
    };

    function somethingOdd(player) {
      const kind = choose(ODDITIES);
      const able = people.filter((p) => !p.talk && !p.nap && CANDIDATES[kind](p));
      // Nobody dances with the apprentice watching.
      if (!able.length || (kind === "dance" && player?.room === "break")) return false;
      const careless = (p) => (kind === "sneeze" ? 1 : 1 - off(p, "conscientiousness") * 0.7);
      ODD[kind](favour(able, careless));
      oddities[kind] = (oddities[kind] || 0) + 1;
      return true;
    }

    function runOddities(dt, player) {
      if ((nextOddity -= dt) <= 0) nextOddity = somethingOdd(player) ? between(150, 330) : 1;
      for (const p of people) {
        if (p.dance > 0) {
          p.dance -= dt;
          // Caught.
          if (player?.room === p.room || near(p, 300).length) {
            p.dance = 0;
            feel(p, "startled");
          }
        }
        if (p.nap > 0) p.nap = Math.max(0, p.nap - dt);
        for (const key of ["busy", "sneeze", "stumble"]) p[key] = Math.max(0, (p[key] || 0) - dt);
      }
      for (const cloud of puffs) cloud.age += dt;
      while (puffs[0]?.age > 2.5) puffs.shift();
      for (let n = scraps.length - 1; n >= 0; n--) if (scraps[n].until < clock) scraps.splice(n, 1);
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
      const bringBack = random() < 0.55;
      return { ...errand, deliver: true, bringBack, honour: false, seconds: between(5, 11) };
    }

    // ---- carrying it out

    // Bad news slows people down, and a temper speeds them up.
    const GAIT = { upset: 0.8, irritated: 1.15 };
    function pace(who) {
      if (drill) return PACE * (drill.phase === "back" ? 1.25 : 1.8);
      // On the way to tell somebody off, or tell on them: the more highly strung, the faster.
      const visit = who.plan.find((step) => step.confront)?.confront;
      if (visit?.climbed) return PACE * (visit.walked ? 2.15 : 1.7); // the boss, and then the boss in pursuit
      if (visit || who.plan.some((step) => step.fetched)) return PACE * (1.3 + off(who, "neuroticism") * 0.4);
      return PACE * (who.hurry ? 1.7 : (GAIT[who.mood?.kind] ?? 1));
    }

    /** Step between a chair and the floor beside it, where walking isn't allowed. */
    function shuffle(who, to, dt) {
      return follow(who, [{ x: to[0], y: to[1] }], PACE * dt, () => false);
    }

    /** The same few routes are walked all day, so each is only worked out once. */
    const paths = new Map();
    function usualPath(who, x, y) {
      const key = [who.room, who.x, who.y, x, y].join();
      if (!paths.has(key)) {
        if (paths.size > 2000) paths.clear();
        paths.set(key, findPath(rooms[who.room], who, { x, y }, 12) || []);
      }
      return paths.get(key).map((point) => ({ ...point })); // walking it uses it up
    }

    function walkTo(who, step, [x, y], dt, player) {
      const room = rooms[who.room];
      step.path ||= usualPath(who, x, y);
      const before = who.walked;
      let hit = null;
      const done = follow(who, step.path, pace(who) * dt, (nx, ny) => {
        hit = inTheWay(who, player, nx, ny);
        return hit;
      });
      if (who.walked > before || !hit) who.blocked = 0;
      else {
        heldUp(who, hit, dt, player);
        if (who.blocked > 0.5 && clock > who.nextLook) {
          // Look for a way round everyone standing about.
          who.nextLook = clock + 1;
          const others = near(who, 60).filter(onFloor);
          if (player?.room === who.room) others.push(player);
          const round = findPath(room, who, { x, y }, 12, others.map((p) => feet(p.x, p.y)));
          if (round) step.path = round;
        }
      }
      return done;
    }

    /** Someone taking up floor: not in a chair, or half into one. */
    const onFloor = (p) =>
      !p.seated && !p.plan[0]?.getUp && !(p.plan[0]?.home && p.plan[0].there) && !p.plan[0]?.attend;

    /** Whoever `who` would walk into at (x, y). People already touching may step apart. */
    function inTheWay(who, player, x, y) {
      if (drill) return null; // thirty people and one door: everybody squeezes past
      const next = feet(x, y);
      const now = feet(who.x, who.y);
      const hits = (p) => {
        const them = feet(p.x, p.y);
        return p.room === who.room && overlap(next, them) && !overlap(now, them);
      };
      if (player && !player.sitting && hits(player)) return player;
      if (who.squeeze > 0) return null;
      return people.find((p) => p !== who && onFloor(p) && hits(p)) || null;
    }

    /** Stuck behind someone: a look, perhaps a word, and patience up to a point. */
    function heldUp(who, hit, dt, player) {
      if (who.blocked === 0 && hit !== player && clock > who.nextBump) {
        who.nextBump = hit.nextBump = clock + 12;
        if (random() < 0.5) collide(who, hit);
      }
      who.blocked += dt;
      if (hit === player) {
        if (who.blocked > 1 && clock > who.nextBump) {
          who.nextBump = clock + 8;
          lookAt(who, player, 2);
          who.hello = 1; // "excuse me"
          if (random() < 0.5) feel(who, "irritated");
        }
      } else if (who.blocked > 2.5) who.squeeze = 1.5; // colleagues shuffle past in the end
    }

    /** Would stepping to this spot land on the player? Then wait, and look at them. */
    function playerOn(who, [x, y], player) {
      if (!player || player.sitting || player.room !== who.room) return false;
      const them = feet(player.x, player.y);
      if (!overlap(feet(x, y), them) || overlap(feet(who.x, who.y), them)) return false;
      if (!who.gaze) lookAt(who, player, 2);
      return true;
    }

    /** Do the current step of someone's plan; true when it is finished. */
    function act(who, step, dt, player) {
      if (step.attend) {
        // On their feet behind the desk until the director moves on.
        const { from, over } = step.attend;
        const { seat } = who.home;
        step.done ||= step.until
          ? clock > step.until
          : over || !from.plan.includes(step.attend);
        if (step.done || from.room !== who.room) {
          step.done = true;
          if (!shuffle(who, seat.stand, dt)) return false;
          who.seated = seat;
          return true;
        }
        // Beside the chair, not on it.
        if (!step.up && playerOn(who, seat.rise || seat.aisle, player)) return false;
        if (!(step.up ||= shuffle(who, seat.rise || seat.aisle, dt))) return false;
        who.face = towards(who, [from.x - 4, from.y - 4, 8, 8]);
        return false;
      }
      if (step.wait !== undefined) return (step.wait -= dt) <= 0;
      if (step.muster) {
        step.there ||= walkTo(who, step, step.muster, dt, null);
        if (step.there) who.face = step.face;
        return false; // until they're sent back in
      }
      if (step.resume) return (step.there ||= walkTo(who, step, step.resume, dt, null)) && resume(who);
      if (step.getUp) {
        if (who.talk) who.talk = who.talk.with.talk = null;
        if (playerOn(who, who.home.seat.aisle, player)) return false;
        who.seated = null;
        return shuffle(who, who.home.seat.aisle, dt);
      }
      if (step.print) return printing.collect(who, step, dt, player);
      if (step.confront)
        return manners.confront(who, step, dt, player, { floor: rooms[who.room], walkTo });
      if (step.exit) {
        const exit = rooms[who.room].exits.find((e) => e.to === step.exit);
        if (!step.there) {
          step.there = walkTo(who, step, exit.arrive, dt, player);
          return false;
        }
        const before = who.walked;
        let hit = null;
        walk(who, exit.face, pace(who) * dt, (x, y) => {
          if (!isFree(rooms[who.room], x, y)) return true;
          hit = inTheWay(who, player, x, y);
          return hit;
        });
        if (who.walked > before || !hit) who.blocked = 0;
        else heldUp(who, hit, dt, player);
        if (!exitAt(rooms[who.room], who.x, who.y, who.face)) return false;
        Object.assign(who, arrival(rooms[step.exit], who.room), { room: step.exit });
        if (!drill) onEntrance(who);
        return true;
      }
      if (step.home) {
        const { seat } = who.home;
        step.there ||= walkTo(who, step, seat.aisle, dt, player);
        if (!step.there || !shuffle(who, seat.stand, dt)) return false;
        who.seated = seat;
        who.rested = 0;
        who.hurry = false;
        if (who.carry) for (const page of who.pages) desks.receive(seat, page);
        who.pages = [];
        if (who.robbed) {
          // Something is missing. They could have sworn it was here.
          who.robbed = false;
          who.nextHabit = "tidy";
          who.nextFidget = 1.5;
          feel(who, off(who, "neuroticism") > 0 ? "upset" : "irritated");
        }
        if (who.cup) desks.putCup(seat, who.cup);
        who.carry = false;
        who.cup = null;
        return true;
      }
      return runErrand(who, step, dt, player);
    }

    /** Where to stand for a turn with someone: in sight of them, and out of the player's way. */
    function waitingSpot(who, friend, player) {
      const room = rooms[who.room];
      const clear = ([x, y]) =>
        isFree(room, x, y) && Math.hypot(x - player.x, y - player.y) > 40 &&
        !people.some((p) => p !== who && p.room === who.room && onFloor(p) && Math.hypot(p.x - x, p.y - y) < 24);
      const away = Math.hypot(who.x - friend.x, who.y - friend.y);
      if (away > 55 && away < 100 && clear([who.x, who.y])) return [who.x, who.y];
      const spots = [62, 78, 96].flatMap((far) => COMPASS.map((_, n) => {
        const angle = (n / COMPASS.length) * Math.PI * 2;
        return [Math.round(friend.x + Math.cos(angle) * far), Math.round(friend.y + Math.sin(angle) * far * 0.8)];
      })).filter(clear);
      const far = ([x, y]) => Math.hypot(x - who.x, y - who.y);
      return spots.sort((a, b) => far(a) - far(b)).find(([x, y]) => findPath(room, who, { x, y }, 12)) ?? [who.x, who.y];
    }

    /**
     * The player is talking to whoever `who` has come to see, so they stand by for a turn. How
     * long depends on who they are, and they think less of the player if it runs out. Now and
     * then somebody senior cuts in instead, and so does anyone with a matter for a supervisor.
     */
    function waitTurn(who, step, dt, player) {
      const { friend } = step;
      if (step.oversee) return (step.over = true); // the boss will watch them work another time
      const turn = (step.turn ??= { waited: 0, stage: 0, limit: manners.patienceInLine(who), cuts: step.fetched || (rankOf(who) > 2 && rankOf(who) > rankOf(friend) && random() < 0.3) });
      Object.assign(step, { there: false, path: null });
      if (turn.cuts && friend !== manners.visitor()) {
        if (Math.hypot(who.x - friend.x, who.y - friend.y) > 130) return walkTo(who, turn, step.stop, dt, player) && false;
        Object.assign(friend, { withPlayer: false, pause: 0 });
        lookAt(friend, who, 2);
        notices.push({ kind: "cut-in", who: who.who, friend: friend.who, urgent: Boolean(step.fetched) });
        return false;
      }
      turn.at ??= waitingSpot(who, friend, player);
      if (!turn.there) {
        turn.there = walkTo(who, turn, turn.at, dt, player);
        return false;
      }
      who.waiting = true;
      who.face = faceTo(who, friend);
      turn.waited += dt;
      const share = turn.waited / turn.limit;
      if (share > 0.5 && turn.stage === 0) {
        turn.stage = 1;
        lookAt(who, player, 2.5);
        if (off(who, "neuroticism") > 0) feel(who, "irritated");
        notices.push({ kind: "queueing", who: who.who, friend: friend.who });
      } else if (share > 0.8 && turn.stage === 1) {
        turn.stage = 2;
        lookAt(who, player, 2.5);
        feel(who, "irritated");
      }
      if (share < 1) return false;
      manners.gaveUp(who, friend);
      notices.push({ kind: "gave-up", who: who.who, friend: friend.who });
      if (step.invites) step.invites.members = step.invites.members.filter((p) => p !== friend);
      who.waiting = false;
      return (step.over = true);
    }

    function runErrand(who, step, dt, player) {
      if (step.friend?.withPlayer && player && !step.over) return waitTurn(who, step, dt, player);
      if (step.turn && !step.turn.served) {
        // Their turn at last. If it took a while, an apology wouldn't come amiss.
        step.turn.served = true;
        if (step.turn.waited > step.turn.limit * 0.25) manners.wrong(who, "waiting", 0, `keeping them standing while you talked to ${step.friend.who.name}`);
      }
      if (!step.there) {
        // With the player still planted there, they have their word from where they stood.
        if (step.turn?.there && player?.room === who.room && Math.hypot(player.x - step.stop[0], player.y - step.stop[1]) < 34) {
          step.path = null;
          step.there = true;
          return false;
        }
        step.there = walkTo(who, step, step.stop, dt, player);
        return false;
      }
      if (step.sit) {
        // Down into the seat, stay a while, then back to where they stood.
        const [, x, y] = step.sit.sit;
        if (!step.settled) {
          if (step.sit.taken && step.huddle) {
            step.sit = null; // the player has the seat, so they stand next to it
            return false;
          }
          if (step.sit.taken) return !(step.meeting && anotherChair(step)); // the player got there first
          step.settled = shuffle(who, [x + 11, y + 23], dt);
          if (step.settled) who.seated = { sofa: step.sit };
          return false;
        }
        if (!step.done) {
          who.carry &&= !(step.meeting || step.huddle); // papers go on the table
          if (!finished(step, dt)) return false;
          step.done = true;
        }
        if (playerOn(who, step.stop, player)) return false;
        who.seated = null;
        return shuffle(who, step.stop, dt);
      }
      // Turn to whoever they are talking to, and otherwise to what they are doing.
      const company =
        (who.facing > 0 && player) || (step.friend && !step.oversee && step.friend) || who.talk?.with;
      who.face = company ? faceTo(who, company) : step.face || towards(who, step.thing.area);
      if (step.friend) {
        const { friend } = step;
        if (step.honour && !step.greeted && friend.seated === friend.home.seat) {
          step.greeted = true;
          step.from = who;
          friend.seated = null;
          friend.plan.unshift({ attend: step });
        }
        if (step.oversee) underTheEye(who, step, dt);
        else friend.chatting = 0.5;
      }
      if (step.thing.kind === "sink" && step.seconds < 3 && who.cup?.left === 0) who.cup = null;
      if (step.thing.kind === "coffee" && !who.cup && (step.brewing = (step.brewing || 0) + dt) > 6)
        who.cup = desks.freshCup();
      if (step.meeting) who.carry = false;
      if (step.deliver && !step.over && !step.handed) {
        step.handed = true;
        who.carry = false;
        for (const page of who.pages) desks.receive(step.friend.home.seat, page);
        who.pages = [];
      }
      if (!finished(step, dt)) return false;
      if (step.deliver) {
        Object.assign(step.friend, { nextHabit: "read", nextFidget: between(1, 5) });
        who.carry = step.bringBack;
        if (step.bringBack) who.pages = [desks.takePaper(step.friend.home.seat)];
        const unwelcome = hates(step.friend, who) ? 0.5 : 0.12 + off(step.friend, "neuroticism") * 0.08;
        if (random() < unwelcome) feel(step.friend, pick(["upset", "irritated"]));
        else if (random() < 0.2) feel(step.friend, "happy");
      } else if (step.bringBack) {
        who.carry = true; // something off the shelf
        who.pages = [undefined];
      }
      else if (step.friend && !step.oversee && !step.complaint && !step.invites && !step.fetched) {
        // Whatever they came about, they don't leave without the news.
        confide(who, step.friend);
        confide(step.friend, who);
      }
      finishScheme(who, step);
      if (step.filing) who.carry = false;
      onDone(step.thing);
      if (step.fetched) step.fetched();
      if (step.invites) join(step.friend, step.invites);
      if (step.oversee) verdict(who, step.friend);
      else if (step.honour && random() < 0.5) feel(step.friend, random() < 0.75 ? "happy" : "upset");
      step.over = true;
      return true;
    }

    /** Being watched while you work: diligence, and the odd nervous look round. */
    function underTheEye(boss, step, dt) {
      const { friend } = step;
      friend.busy = 1;
      friend.fidget = null;
      if (!boss.gaze) lookAt(boss, friend, 2);
      if ((step.peek = (step.peek ?? between(1, 3)) - dt) > 0) return;
      step.peek = between(3, 6);
      if (random() < 0.6) lookAt(friend, boss, 1.1);
      if (random() < 0.4) boss.hello = 1.2; // a remark
    }

    /** How that went. */
    function verdict(boss, friend) {
      // Good work helps. So do a pretty face and being on the right side.
      const favoured =
        0.45 + off(friend, "competence") * 0.2 + charm(friend.who) * 0.12 +
        (allied(boss, friend) ? 0.2 : hates(boss, friend) ? -0.35 : 0);
      if (random() < favoured) {
        feel(friend, "happy");
        if (random() < 0.5) feel(boss, "happy");
      } else if (random() < 0.5) feel(friend, off(friend, "neuroticism") > 0 ? "upset" : "irritated");
    }

    /** Time's up, or the meeting has ended and they have gathered their things. */
    function finished(step, dt) {
      const gathering = step.meeting || step.party || step.huddle;
      if (gathering) return gathering.over && (step.leave -= dt) <= 0;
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

    /** Which of the eight directions someone is in. */
    const faceTo = (who, at) =>
      COMPASS[(Math.round(Math.atan2(at.y - who.y, at.x - who.x) / (Math.PI / 4)) + 8) % 8];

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
        if (talk.kind === "whisper") turns(p, talk.with, talk.turn);
        else if (talk.kind === "hurry") p.bubble = talk.with.bubble = "hurry";
        else if (talk.total < 2) turns(p, talk.with, spent < talk.total / 2 ? 0 : 1);
        else turns(p, talk.with, Math.floor(spent / 1.6) % 3); // each speaks, then a pause
      }
      // Calling at someone's desk is a conversation from start to finish.
      for (const p of people) {
        const step = p.plan[0];
        if (step?.there && step.friend && !step.oversee && !p.moving && !p.talk)
          turns(p, step.friend, Math.floor(time / 1.6) % 3);
        if (p.hello > 0) p.bubble = "talk";
        if (p.rushed > 0) p.bubble = "hurry";
        if (p.wants) p.bubble = "wants";
        if (p.waiting && p.plan[0]?.turn?.stage) p.bubble = "wait";
      }
      if (meeting?.phase === "on" && meeting.speaker) meeting.speaker.bubble = "talk";
      for (const { phase, speaker } of huddles) if (phase === "on" && speaker) speaker.bubble = "talk";
      if (party?.length && party.speaker?.room === "break") party.speaker.bubble = "talk";
    }

    const owners = new Map(people.map((p) => [p.home.seat, p]));
    const isWorking = (seat) => {
      const p = owners.get(seat);
      return p.seated === seat && !p.plan.length && !p.nap;
    };

    const tidbits = createTidbits({ crew, random, sources: { facts: (who) => facts(who) } });
    const manners = createManners({ rooms, crew, people, random, between, pick, off: (p, trait) => (Nature.face(p.who)[trait] - 50) / 50, real: off, lookAt, feel, send, atDesk, near, hosting, tidbits });
    const whispers = createWhispers({ people, crew, random, between, pick, off, lookAt, feel, loitering, elevenses, tidbits, noted: manners.noted, confided: manners.confide });

    const printing = createPrinting({
      rooms, people, desks, random, between, pick, favour, off, atDesk, awayFrom, feel, lookAt, send, walkTo, towards, delivery,
      excused: (p) => STAY_PUT.includes(p.home.seat.role) || keptIn(p.home.room) || rankOf(p) > 3,
      most: MOST_WITH_COURIERS,
    });

    // ---- everybody out

    /** Where each of them stands on the grass: with their own department, more or less. */
    const GATHER = { executive: [300, 122], lobby: [300, 122], cfo: [150, 122], coo: [130, 262], sales: [370, 142], hr: [350, 262] };
    function places() {
      const free = [];
      for (let y = 110; y <= 290; y += 19)
        for (let x = 34 + ((y / 19) % 2 ? 9 : 0); x <= 446; x += 19)
          if (isFree(rooms.yard, x, y) && Math.abs(x - 240) > 26 && isFree(rooms.yard, x, y - 8)) free.push([x, y]);
      return new Map(people.map((p) => {
        const [cx, cy] = GATHER[p.home.room] ?? GATHER.lobby;
        const near = ([x, y]) => Math.hypot(x - cx, y - cy);
        const [spot] = free.sort((a, b) => near(a) - near(b)).splice(0, 1);
        return [p, spot];
      }));
    }

    /**
     * The alarm goes. Everybody drops what they're doing, and goes on with it afterwards from
     * where they left off: until then the rest of the office stands still. False if somebody
     * is in the middle of something with the player.
     */
    function evacuate() {
      if (drill || people.some((p) => p.withPlayer)) return false;
      const marshal = people.find((p) => p.who.job.title === "Office Manager") ?? pick(people);
      const spots = places();
      drill = { phase: "out", clock: 0, marshal, spots, kept: new Map(), player: null, next: 0, called: 0 };
      // Somebody always wants to finish an email first.
      const late = [...people].filter((p) => p !== marshal).sort((a, b) => off(a, "conscientiousness") - off(b, "conscientiousness") + between(-0.6, 0.6)).slice(0, 2);
      for (const p of people) {
        const { room, x, y, face, seated, plan, talk, carry, bubble, fidget } = p;
        drill.kept.set(p, { room, x, y, face, seated, plan, talk, carry, bubble, fidget });
        const wait = p === marshal ? 0 : late.includes(p) ? between(13, 20) : between(0.3, 5) - off(p, "conscientiousness");
        Object.assign(p, { talk: null, carry: p === marshal, bubble: false, fidget: null, plan: [] });
        if (seated?.sofa) Object.assign(p, { seated: null, x: seated.sofa.at[0], y: seated.sofa.at[1] });
        else if (seated) p.plan.push({ getUp: true });
        p.plan.unshift({ wait });
        const stop = p === marshal ? rooms.yard.uses.find((u) => u.kind === "muster").at : spots.get(p);
        p.plan.push(...route(room, "yard"), { muster: stop, face: p === marshal ? "down" : faceTo({ x: stop[0], y: stop[1] }, { x: 290, y: 104 }) });
      }
      return true;
    }

    /** Back exactly where they were, doing what they were doing. */
    function resume(who) {
      Object.assign(who, drill.kept.get(who));
      drill.kept.delete(who);
      return false; // their old plan is theirs again, and its first step isn't finished
    }

    function sendBack() {
      drill.phase = "back";
      drill.clock = 0;
      for (const p of people) {
        const { room, seated, x, y } = drill.kept.get(p);
        const to = seated?.sofa ? seated.sofa.at : seated ? p.home.seat.aisle : [x, y];
        p.bubble = false;
        p.plan = [{ wait: between(0, 9) }, ...route("yard", room), { resume: to }];
      }
    }

    function runDrill(dt, player) {
      drill.clock += dt;
      for (const who of people) {
        who.moving = false;
        who.nod = Math.max(0, who.nod - dt);
        if (who.mood && (who.mood.seconds -= dt) <= 0) who.mood = null;
        if (drill.phase === "back" && !drill.kept.has(who)) continue;
        if (who.plan.length && act(who, who.plan[0], dt, null)) who.plan.shift();
        updateGaze(who, dt);
      }
      const out = (p) => Boolean(p.plan[0]?.muster && p.plan[0].there);
      if (drill.phase !== "back" && player?.room === "yard") drill.player ??= drill.clock;
      if (drill.phase === "back") {
        // Whoever is still on the stairs, so to speak, when nobody can see them, is taken as read.
        if (drill.clock > 45) for (const p of [...drill.kept.keys()]) if (p.room !== player?.room || drill.clock > 80) resume(p);
        if (!drill.kept.size) drill = null;
        return;
      }
      if (drill.clock > 55) for (const p of people) if (!out(p) && (p.room !== player?.room || drill.clock > 80)) {
        const step = p.plan.at(-1);
        Object.assign(p, { room: "yard", x: step.muster[0], y: step.muster[1], seated: null, plan: [step] });
      }
      // A little talk on the grass.
      if ((drill.next -= dt) <= 0) {
        drill.next = between(1.6, 3.2);
        const here = people.filter(out);
        for (const p of here) p.bubble = false;
        for (let k = 0; k < here.length / 7; k++) {
          const p = favour(here, talkative);
          p.bubble = "talk";
          const mate = here.find((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 26);
          if (mate) lookAt(mate, p, 2);
        }
      }
      if (drill.phase === "out" && people.every(out) && (drill.player !== null || drill.clock > 75)) {
        drill.phase = "count";
        drill.called = drill.clock;
        notices.push({ kind: "drill", who: drill.marshal.who, seconds: drill.player, all: Math.round(drill.clock) });
      } else if (drill.phase === "count" && drill.clock - drill.called > 14) sendBack();
    }

    function update(dt, player) {
      if (drill) return runDrill(dt, player);
      watched = player?.room ?? null;
      clock += dt;
      nextTrip -= dt;
      if (nextTrip <= 0) {
        if (!meeting && bookings[0]?.at <= clock) callMeeting();
        else if (people.filter((p) => p.plan.length && !inMeeting(p) && !p.plan.some((s) => s.party || s.deliver || s.print)).length < MOST_AWAY) startTrip();
        nextTrip = between(3, 7);
      }
      if ((nextCourier -= dt) <= 0) {
        sendCourier();
        nextCourier = between(14, 30);
      }
      if ((nextRound -= dt) <= 0) nextRound = ceoOut() ? between(210, 360) : 5;
      if ((nextCard -= dt) <= 0) nextCard = toTheBoard() ? between(50, 120) : 6;
      if ((nextErrand -= dt) <= 0) nextErrand = toStorage() ? between(150, 320) : 8;
      if ((nextReboot -= dt) <= 0) nextReboot = toServers() ? between(140, 300) : 8;
      if ((nextTemper -= dt) <= 0) {
        temper();
        nextTemper = between(12, 30);
      }
      if ((nextToss -= dt) <= 0) {
        toss();
        nextToss = between(70, 180);
      }
      if ((nextScheme -= dt) <= 0)
        nextScheme = (random() < 0.5 ? sabotage() : complain()) ? between(240, 480) : 10;
      nextChat -= dt;
      if (nextChat <= 0) {
        neighbourChat();
        nextChat = between(9, 20);
      }
      if ((nextAcross -= dt) <= 0) {
        lookAcross(player);
        nextAcross = between(1.5, 3.5);
      }
      nextChatter -= dt;
      if (nextChatter <= 0) {
        chatter();
        nextChatter = between(3, 6);
      }
      for (const who of people) {
        if (who.withPlayer) manners.attendTo(who, player);
        who.moving = false;
        who.waiting = false;
        who.rested += dt;
        who.chatting = Math.max(0, who.chatting - dt);
        who.squeeze = Math.max(0, (who.squeeze || 0) - dt);
        if (who.talk) {
          who.talk.seconds -= dt;
          if (who.talk.seconds <= 0) who.talk = null;
          else who.chatting = Math.max(who.chatting, 0.1);
        }
        if (who.mood) {
          who.mood.age += dt;
          if ((who.mood.seconds -= dt) <= 0) who.mood = null;
        }
        who.nod = Math.max(0, who.nod - dt);
        if (who.pause > 0) who.pause -= dt;
        else if (who.plan.length && act(who, who.plan[0], dt, player)) who.plan.shift();
        fidget(who, dt);
        bodily(who, dt, player);
        updateGaze(who, dt);
      }
      runRoutines(dt);
      passing();
      noticePlayer(player, dt);
      runMeeting(dt, player);
      runHuddles(dt, player);
      playChess(dt);
      glances(player);
      manners.update(dt, player);
      whispers.update(dt, player);
      runEyeContact(dt, player);
      stares(dt, player);
      runParty(dt);
      runTosses(dt);
      runOddities(dt, player);
      desks.update(dt, isWorking);
      printing.update(dt);
      converse(clock);
      attend(dt);
    }

    /** A new month or quarter: fresh workloads, and desks to match. */
    function newRound() {
      if (drill) {
        for (const p of [...drill.kept.keys()]) resume(p);
        drill = null;
      }
      crew.newRound();
      desks.newPeriod();
      rituals.clear();
      feted = false;
      // If there's something to celebrate, it's early in the month: nobody can wait for cake.
      if (almanac.holiday() || almanac.birthday()) nextParty = Math.min(nextParty, between(50, 150));
    }

    // ---- what the drawing needs to know

    const using = (p, roomId) => {
      const step = p.plan[0];
      return p.room === roomId && step?.there && !p.moving && step.thing?.area ? step : null;
    };
    const busy = (roomId) => people.map((p) => using(p, roomId)?.thing).filter(Boolean);
    const playing = (roomId) => people.some((p) => using(p, roomId)?.chess && p.seated?.sofa);

    /** Once each time the player disturbs a meeting: "entered", "stayed" or "spoke". Else null. */
    function takeInterruption() {
      const was = interrupted;
      interrupted = null;
      return was;
    }

    // ---- somebody forgetting how to behave: see lapses.js
    const byId = (id) => people.find((p) => p.who.id === id);
    const whereIs = (id) => byId(id)?.room ?? null;
    const fume = (id) => byId(id) && feel(byId(id), "irritated", 12);
    /** The room that these two are talking in, or null. */
    function together(a, b) {
      const [p, q] = [byId(a), byId(b)];
      if (!p || !q || p.room !== q.room) return null;
      const step = p.plan[0];
      return p.talk?.with === q || (step?.friend === q && step.there && !step.over) ? p.room : null;
    }
    /** Send one over to stand at the other's desk and talk, as soon as both are free. */
    function approach(a, b) {
      const [p, q] = [byId(a), byId(b)];
      if (!p || !q || together(a, b) || !atDesk(p) || !atDesk(q) || p.talk || q.talk) return false;
      const [x, y, face] = q.home.seat.visit;
      send(p, { room: q.home.room, thing: q, stop: [x, y], face, friend: q, honour: false, seconds: 45 });
      return true;
    }

    // Where the two of them stand behind a door: hers first, then his.
    const NOOKS = { storage: [[60, 104], [92, 110]], servers: [[150, 120], [182, 126]], conference: [[244, 128], [266, 140]] };
    /** Take the two of them out of everybody's way. Nobody goes near the conference room with a meeting due. */
    function withdraw(a, b, room) {
      const [p, q] = [byId(a), byId(b)];
      if (!p || !q || (room === "conference" && (meeting || bookings[0]?.at - clock < 90))) return;
      if (together(a, b) === room || !atDesk(p) || !atDesk(q) || p.talk || q.talk) return;
      const [hers, his] = NOOKS[room];
      const errand = (stop, face, more) => ({ room, thing: { kind: "nook", area: [stop[0] - 8, stop[1] - 8, 16, 8] }, stop, face, seconds: 75, ...more });
      send(q, errand(hers, "right"));
      send(p, errand(his, "left", { friend: q, honour: false }));
    }

    return {
      fume, whereIs, together, approach, withdraw,
      embody, crew, people, events, desks, scraps, puffs, tosses, oddities, update, busy, playing, hoverer, brushOff, bump, takeInterruption,
      greet: (player) => speakUp(player, manners.greet(player)), excuseMe(player) {
        // Begging a meeting's pardon doesn't hold it up again. Asking for it unprompted does.
        const { to, apology } = manners.excuseMe(player);
        return apology ? to : speakUp(player, to);
      }, owed: manners.owed, show: manners.show, takeIncidents: manners.takeIncidents, takeNotice: () => notices.shift() ?? null, schedule, startChat(player, matters) {
        const chat = manners.startChat(player, matters);
        speakUp(player, chat?.who);
        return chat;
      },
       endChat: manners.endChat, accuse: manners.accuse, slip: manners.slip, closeHearing: manners.closeHearing, newRound, now: () => clock, printer: printing.at, takeRemark: manners.takeRemark, visitor: manners.visitor, warnings: manners.warnings, pressing: manners.pressing,
      whispers,
      meeting: () => (drill ? null : meeting),
      evacuate, drill: () => drill?.phase ?? null,
      huddles: () => huddles.filter((h) => h.phase === "on"),
      /** Hear from run.js what the month brings. */
      follow: ({ facts: known, ...source }) => {
        almanac = { ...almanac, ...source };
        if (known) facts = known;
        if (almanac.holiday() || almanac.birthday()) nextParty = Math.min(nextParty, between(60, 160));
      },
      celebrating: () => party && (party.holiday || party.honours) ? party : null,
      cake: () => (party && party.guests.some((p) => p.room === "break") ? table : null),
      chessTurn: () => chess.turn,
      inRoom: (id) => people.filter((p) => p.room === id),
    };
  }

  globalThis.createStaff = createStaff;
}
