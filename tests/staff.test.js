// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
require("../src/world.js");
require("../src/relations.js");
require("../src/repute.js");
require("../src/people.js");
require("../src/nature.js");
require("../src/desks.js");
require("../src/remarks.js");
require("../src/talk.js");
require("../src/library/gossip.js");
require("../src/whispers.js");
require("../src/manners.js");
require("../src/printing.js");
require("../src/staff.js");
require("../src/furniture.js");
require("../src/company.js");
require("../src/boards.js");

const { rooms } = globalThis.BIZSIM;
const { arrival, findPath } = globalThis.World;
const seats = Object.values(rooms).flatMap((r) => r.seats);

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

test("everyone on the org chart has a desk, and those at home leave theirs empty", () => {
  assert.equal(globalThis.JOBS.length, 46);
  const spare = seats.filter((s) => s.role === "spare").length;
  assert.equal(seats.length - spare, 46);
  assert.ok(spare >= 1 && spare <= 4, `${spare} spare desks`);
  for (const seed of [1, 2, 3]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    const taken = new Set(staff.people.map((p) => p.home.seat));
    assert.equal(taken.size, staff.people.length);
    assert.ok(staff.people.every((p) => !p.who.remote && p.home.seat.team === p.who.job.team));
    const remote = staff.crew.people.filter((p) => p.remote).length;
    assert.equal(staff.people.length + remote, 46);
  }
});

test("every desk and piece of furniture can be reached", () => {
  for (const [id, room] of Object.entries(rooms)) {
    const door = arrival(room, room.exits[0].to);
    const spots = [
      ...room.uses.map((u) => [u.kind, u.at]),
      ...room.seats.flatMap((s) => [
        ["aisle", s.aisle], ["visit", s.visit], ["rise", s.rise || s.aisle],
        ...(s.behind ? [["behind", s.behind]] : []),
      ]),
    ];
    for (const [what, [x, y]] of spots)
      assert.ok(findPath(room, door, { x, y }, 12), `${id}: ${what} at ${x},${y}`);
  }
});

const { isFree, reach, behind } = globalThis.World;
const usable = (u) => Boolean(u.info || globalThis.FURNITURE[u.kind]);

test("only seats, readable things and slow appliances can be used", () => {
  const kinds = new Set(Object.values(rooms).flatMap((r) => r.uses.filter(usable).map((u) => u.kind)));
  for (const scenery of ["plant", "picture", "window", "fireplace", "safe"])
    assert.ok(!kinds.has(scenery), scenery);
  for (const room of Object.values(rooms))
    for (const use of room.uses.filter((u) => usable(u) && !u.info))
      assert.ok(globalThis.FURNITURE[use.kind].say(), use.kind);
});

test("furniture works from every side you can stand on", () => {
  const sides = { down: [0, -1], up: [0, 1], right: [-1, 0], left: [1, 0] };
  for (const [id, room] of Object.entries(rooms))
    for (const use of room.uses.filter(usable)) {
      const [x, y, w, h] = use.area;
      for (const [face, [sx, sy]] of Object.entries(sides)) {
        // The nearest spot on this side where someone can actually stand.
        const spot = [...Array(9).keys()]
          .map((n) => [
            x + w / 2 + sx * (w / 2 + 3 + n),
            y + h / 2 + sy * (h / 2 + 1 + n) + (sy >= 0 ? 4 * sy : 0),
          ])
          .find(([px, py]) => isFree(room, px, py));
        if (!spot) continue; // a wall or table is in the way
        const got = reach(room, ...spot, face, usable);
        assert.ok(got, `${id}: nothing from the ${face} side of ${use.kind} at ${use.area}`);
      }
    }
});

test("nobody gets into a seat from the back", () => {
  for (const [id, room] of Object.entries(rooms))
    for (const use of room.uses.filter((u) => u.sit))
      assert.ok(!behind(use, ...use.at), `${id}: ${use.kind} at ${use.at}`);
  const chair = rooms.cfo.uses.find((u) => u.kind === "chair"); // faces up
  const [x, y, w, h] = chair.area;
  assert.ok(behind(chair, x + w / 2, y + h + 6));
  assert.ok(!behind(chair, x + w + 6, y + h / 2));
});

test("visitors stand in view; only a boss stands behind", () => {
  const { DIRS } = globalThis.World;
  for (const [id, room] of Object.entries(rooms))
    for (const seat of room.seats) {
      // A desk chair faces its desk: in front of it, or no more than level with it.
      const [dx, dy] = DIRS[seat.pose];
      const ahead = ([x, y]) => (x - seat.stand[0]) * dx + (y - seat.stand[1]) * dy;
      assert.ok(ahead(seat.visit) > 0, `${id}: visitor at ${seat.visit}`);
      if (seat.behind) assert.ok(ahead(seat.behind) < 0, `${id}: boss at ${seat.behind}`);
    }
});

test("everyone reports to a director, and each team has one lead", () => {
  for (const [id, count] of [["cfo", 2], ["coo", 3], ["sales", 2], ["hr", 3]]) {
    const list = rooms[id].seats;
    assert.equal(list.filter((s) => s.rank === 3).length, 1, id);
    const teams = new Set(list.filter((s) => s.rank < 3).map((s) => s.team));
    assert.equal(teams.size, count, id);
    for (const team of teams)
      assert.equal(list.filter((s) => s.team === team && s.rank === 2).length, 1, team);
  }
});

test("an empty floor beside a desk chair can be walked on", () => {
  for (const [id, room] of Object.entries(rooms))
    for (const seat of room.seats.filter((s) => s.pose === "left" || s.pose === "right"))
      assert.ok(isFree(room, seat.x + 11, seat.y + 37), `${id}: under the chair at ${seat.x},${seat.y}`);
});

test("over an hour, people come and go and always get back to their desks", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(11));
  const DT = 0.1;
  const trips = new Map();
  const seen = { sofa: 0, chat: 0, stood: 0, hurry: 0, paused: 0, chess: 0, papers: 0, crossDept: 0, meeting: 0,
    scratch: 0, phone: 0, glance: 0, think: 0, read: 0, sip: 0, stretch: 0, move: 0,
    tidy: 0, snack: 0, nose: 0, washing: 0, oversee: 0, ceo: 0 };
  const moods = new Set();
  let lobby = 0;
  let steps = 0;
  for (let t = 0; t < 3600; t += DT) {
    staff.update(DT, null);
    steps++;
    if (staff.playing("lobby")) seen.chess += DT;
    if (staff.people.some((p) => p.bubble === "hurry")) seen.hurry++;
    if (staff.people.some((p) => p.pause > 0)) seen.paused++;
    if (staff.meeting()?.phase === "on") seen.meeting += DT;
    if (staff.people.some((p) => p.carry && !p.seated)) seen.papers += DT;
    for (const p of staff.people) {
      if (p.head) seen.glance += DT;
      if (p.mood) moods.add(p.mood.kind);
      if (p.cup?.left === 0) seen.washing += DT;
      if (p.plan[0]?.oversee && p.plan[0].there) seen.oversee += DT;
      if (p.home.seat.rank === 4 && !p.seated) seen.ceo += DT;
    }
    for (const p of staff.people) if (p.fidget) seen[p.fidget.kind] += DT;
    const away = {};
    for (const p of staff.people) {
      const inMeeting = p.plan.some((step) => step.meeting || step.party || step.huddle || step.fromHuddle);
      if (p.plan.length && !p.plan[0].attend && !inMeeting) away[p.home.room] = (away[p.home.room] || 0) + 1;
      if (p.room === "lobby" && !p.seated) lobby++;
      if (p.seated?.sofa) seen.sofa++;
      if (p.bubble) seen.chat++;
      const visit = p.carry && p.plan.find((step) => step.deliver);
      if (visit && visit.room !== p.home.room) seen.crossDept++;
      if (p.plan[0]?.attend) seen.stood++;
      if (!p.plan.length) trips.delete(p);
      else {
        trips.set(p, (trips.get(p) || 0) + DT);
        assert.ok(trips.get(p) < 700, `person ${p.look} is stuck in ${p.room}`);
      }
    }
    assert.ok(Math.max(0, ...Object.values(away)) <= 3, "departments stay mostly full");
  }
  assert.ok(seen.sofa > 0 && seen.chat > 0, "people sit and chat");
  assert.ok(seen.stood > 0, "someone stands up for their director");
  assert.ok(seen.paused > 0, "people stop to say hello");
  assert.ok(seen.hurry > 0, "someone passes in a hurry");
  assert.ok(seen.chess > 100 && seen.chess < 1500, `chess is occasional: ${seen.chess | 0}s`);
  assert.ok(seen.papers > 1200, `someone is often carrying a document: ${seen.papers | 0}s`);
  assert.ok(seen.ceo > 300 && seen.ceo < 2000, `the CEO gets about: ${seen.ceo | 0}s`);
  assert.ok(seen.oversee > 60, "leaders look over shoulders");
  assert.ok(seen.washing > 0, "empty cups go back to the break room");
  assert.ok(moods.has("happy") && moods.has("upset") && moods.has("irritated"));
  const odd = Object.values(staff.oddities).reduce((a, b) => a + b, 0);
  assert.ok(odd > 4 && odd < 25, `${odd} odd moments`);
  console.log("odd moments:", staff.oddities);
  assert.ok(seen.scratch > 0 && seen.glance > 0, "people fidget and glance");
  assert.ok(seen.phone < seen.read / 3, "phones stay rare");
  for (const kind of ["read", "sip", "stretch", "think", "move", "tidy"]) assert.ok(seen[kind] > 0, kind);
  assert.ok(seen.crossDept > 0, "documents go to other departments");
  assert.ok(seen.meeting > 100 && seen.meeting < 1500, `meetings are occasional: ${seen.meeting | 0}s`);
  const inLobby = lobby / steps;
  assert.ok(inLobby > 0.4 && inLobby < 3.2, `${inLobby.toFixed(1)} people crossing the lobby`);
  console.log(`crossing the lobby: ${inLobby.toFixed(2)}`);
});

test("walking in on a meeting stops the talk and turns every head", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(5));
  for (let t = 0; t < 2000 && !(staff.meeting()?.phase === "on"); t += 0.1) staff.update(0.1, null);
  const { members } = staff.meeting();
  assert.ok(members.length >= 3);
  for (let t = 0; t < 4; t += 0.1) staff.update(0.1, null);
  assert.equal(staff.takeInterruption(), null);
  const before = new Map(staff.people.map((p) => [p, p.who.regard]));
  staff.update(0.1, { room: "conference", x: 80, y: 200, moving: true });
  assert.equal(staff.takeInterruption(), "entered");
  staff.update(0.1, { room: "conference", x: 80, y: 200, moving: true });
  const present = members.filter((p) => p.room === "conference");
  for (const p of present.filter((q) => q.seated)) assert.equal(p.gaze?.at.room, "conference");
  assert.ok(present.every((p) => !p.bubble), "nobody speaks");
  assert.equal(staff.takeInterruption(), null, "only the once");
  const there = present.filter((p) => p.gaze?.at.room === "conference" && !p.moving);
  for (const p of there) {
    assert.ok(p.who.regard < before.get(p), "everyone there thinks less of you");
    assert.ok(staff.crew.known(p.who).some((fact) => /interrupted the/.test(fact.text)));
  }
  const once = there[0].who.regard;
  for (let t = 0; t < 16; t += 0.1) staff.update(0.1, { room: "conference", x: 80, y: 200, moving: false });
  assert.equal(staff.takeInterruption(), "stayed");
  assert.ok(there[0].who.regard < once, "and less again if you stay");
});

test("nearly a whole department meets, some of them on their feet, and the diary knows", () => {
  let [met, stood, most] = [0, 0, 0];
  for (const seed of [5, 13]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    staff.update(0.1, null);
    let known = staff.schedule();
    assert.equal(known.length, 3);
    for (let t = 0, last = null; t < 2400; t += 0.1) {
      staff.update(0.1, null);
      const now = staff.meeting();
      if (now && now !== last) assert.equal(now.title, known[0].title, "as announced");
      known = now ? known : staff.schedule();
      last = now;
      if (now?.phase === "on" && now.dept && !now.counted && now.clock > now.length * 0.5) {
        now.counted = true;
        const here = staff.people.filter((p) => p.room === "conference");
        const own = here.filter((p) => p.home.room === now.dept).length;
        const all = staff.people.filter((p) => p.home.room === now.dept).length;
        met++;
        most = Math.max(most, here.length);
        stood += here.filter((p) => !p.seated).length;
        console.log(`${now.title}: ${own} of ${all}, ${here.length} in the room, ${here.filter((p) => !p.seated).length} standing`);
        assert.ok(own >= all * 0.6, `${own} of ${all} came`);
      }
    }
  }
  assert.ok(met >= 3 && stood > met && most >= 9);
});

test("staff usually ignore the player, and rarely hover", () => {
  const seen = { met: new Set(), hello: new Set(), wants: new Set() };
  for (const seed of [1, 2, 3, 4]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    for (let t = 0; t < 1800; t += 0.1) {
      // Pacing up and down the lobby, as one does.
      staff.update(0.1, { room: "lobby", x: 200 + 130 * Math.sin(t / 15), y: 225, moving: true });
      for (const p of staff.people) {
        const encounter = `${seed} ${p.look} ${p.sawPlayer}`;
        if (p.sawPlayer > 0) seen.met.add(encounter);
        if (p.response === "hello") seen.hello.add(encounter);
        if (p.response === "wants") seen.wants.add(encounter);
      }
    }
  }
  const { met, hello, wants } = seen;
  console.log(`met ${met.size}, greeted by ${hello.size}, hovered over by ${wants.size}`);
  assert.ok(wants.size > 0 && hello.size > 0);
  assert.ok(hello.size + wants.size < met.size * 0.35);
});

test("people stand up beside their chairs, never on them", () => {
  for (const [id, room] of Object.entries(rooms))
    for (const seat of room.seats) {
      const [x, y] = seat.rise || seat.aisle;
      assert.ok(isFree(room, x, y), `${id}: no floor to stand on at ${x},${y}`);
    }
});

test("nobody walks through the player, wherever they stand", () => {
  const { feet, overlap } = globalThis.World;
  // Planted in a busy spot in the lobby.
  const player = { room: "lobby", x: 60, y: 110, face: "down", moving: false };
  const staff = globalThis.createStaff(rooms, seededRandom(9));
  const was = new Map();
  let deepest = 0;
  for (let t = 0; t < 1200; t += 0.05) {
    staff.update(0.05, player);
    for (const p of staff.inRoom("lobby")) {
      if (p.seated) continue;
      const [ax, ay, w, h] = feet(p.x, p.y);
      const [bx, by] = feet(player.x, player.y);
      const touching = overlap([ax, ay, w, h], [bx, by, w, h]);
      if (touching && !was.get(p)) deepest = Math.max(deepest, 1);
      was.set(p, touching);
    }
  }
  assert.equal(deepest, 0);
});

test("a bump is funny if they saw you coming and annoying if they didn't", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(2));
  const [a, b] = staff.people.filter((p) => p.home.seat.rank === 1);
  const player = { room: a.room, x: a.x + 12, y: a.y, face: "left", moving: true };
  a.eyes = 2;
  assert.ok(staff.bump(a, player));
  assert.ok(["laugh", "happy"].includes(a.mood.kind));
  assert.ok(staff.bump(b, player));
  assert.ok(["irritated", "startled"].includes(b.mood.kind));
  assert.equal(staff.bump(b, player), false, "one reaction at a time");
});

test("departments hold mini-meetings at their own tables", () => {
  const held = new Set();
  const spoke = new Set();
  let moved = 0;
  let turned = 0;
  let time = 0;
  for (const seed of [3, 4, 5]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    let sheet = null;
    for (let t = 0; t < 1800; t += 0.1) {
      staff.update(0.1, null);
      const [group] = staff.huddles().filter((h) => h.papers);
      if (!group) continue;
      time += 0.1;
      held.add(group.room);
      assert.ok(group.members.length <= 3 && group.members.every((p) => p.home.room === group.room));
      if (group.speaker) spoke.add(group.speaker);
      if (group.members.some((p) => p.gaze && group.members.includes(p.gaze.at))) turned += 0.1;
      if (sheet !== null && Math.abs(group.papers[0].x - sheet) > 0.5) moved++;
      sheet = group.papers[0].x;
    }
  }
  console.log(`mini-meetings: ${time | 0}s in ${[...held]}, papers moved ${moved}`);
  assert.equal(held.size, 4);
  assert.ok(time > 200 && time < 2700);
  assert.ok(spoke.size > 5 && moved > 5);
  assert.ok(turned > time * 0.6, "they look at each other");
});

test("people in a chat look at each other, and away", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(6));
  let looking = 0;
  let away = 0;
  for (let t = 0; t < 1200; t += 0.1) {
    staff.update(0.1, null);
    for (const p of staff.people) {
      if (!p.talk || p.talk.total < 4) continue;
      if (p.gaze?.at === p.talk.with) looking++;
      else away++;
    }
  }
  assert.ok(looking > away && away > looking * 0.1, `${looking} looking, ${away} not`);
});

test("stare at anyone for long enough and they acknowledge you", () => {
  for (const seed of [1, 2, 3]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    for (const p of staff.people) {
      if (!p.seated || p.seated !== p.home.seat || p.plan.length) continue;
      const player = { room: p.room, x: p.x + 40, y: p.y, face: "left", moving: false };
      let noticed = false;
      for (let t = 0; t < 8 && !noticed; t += 0.1) {
        staff.update(0.1, player);
        if (p.room !== player.room || p.moving) Object.assign(player, { room: p.room, x: p.x + 40, y: p.y });
        noticed = p.noted > 0 && p.gaze?.at === player;
      }
      assert.ok(noticed, `person ${p.look}`);
    }
  }
});

test("people sit down in front of a boss's desk to talk", () => {
  const held = new Set();
  let visitors = 0;
  let crossed = 0;
  let pairs = 0;
  for (const seed of [3, 4]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    for (let t = 0; t < 1800; t += 0.1) {
      staff.update(0.1, null);
      for (const { host, members } of staff.huddles().filter((h) => h.host)) {
        assert.equal(host.seated, host.home.seat);
        assert.ok(host.home.seat.rank >= 3 && members.length <= 2);
        for (const p of members) if (p.seated?.sofa?.kind === "chair") visitors += 0.1;
        if (members.length === 2) pairs += 0.1;
        if (members.some((p) => p.home.room !== host.home.room)) crossed += 0.1;
        held.add(host.home.room);
      }
    }
  }
  console.log(`boss's desk: ${visitors | 0}s in ${[...held]}, ${crossed | 0}s with another department, ${pairs | 0}s with two`);
  assert.equal(held.size, 5, "the CEO and all four heads");
  assert.ok(visitors > 300 && crossed > 100 && pairs > 200);
});

test("Operations uses its hidden closet now and then", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(8));
  let inside = 0;
  for (let t = 0; t < 2400; t += 0.1) {
    staff.update(0.1, null);
    const here = staff.inRoom("storage");
    if (here.length) inside += 0.1;
    assert.ok(here.every((p) => p.home.room === "coo"));
  }
  console.log(`closet in use: ${inside | 0}s`);
  assert.ok(inside > 60 && inside < 1000);
});

test("greetings get all sorts of answers, and wear thin", () => {
  const replies = new Set();
  let staff;
  for (const seed of [1, 2, 3, 4]) {
    staff = globalThis.createStaff(rooms, seededRandom(seed));
    for (const p of staff.people) {
      const player = { room: p.room, x: p.x + 12, y: p.y, face: "left", moving: false, sitting: true };
      const to = staff.greet(player);
      assert.ok(to);
      replies.add(to.reply);
      staff.update(0.1, player);
    }
  }
  assert.ok(replies.size >= 6, [...replies].join());
  const [p] = staff.people;
  const player = { room: p.room, x: p.x + 12, y: p.y, face: "left", moving: false, sitting: true };
  let to;
  for (let n = 0; n < 5; n++) to = staff.greet(player);
  assert.equal(to.reply, "irritated");
  assert.equal(staff.greet({ ...player, x: -500 }), null, "nobody there");
});

/** An office where only loitering matters: how close you stand is for space.test.js. */
function thickSkinned(seed) {
  const staff = globalThis.createStaff(rooms, seededRandom(seed));
  const { update } = staff;
  staff.update = (dt, player) => {
    for (const p of staff.people) p.crowded = 0;
    update(dt, player);
  };
  return staff;
}

test("loiter in a department and someone comes, until you act normal", () => {
  for (const [room, seed] of [["hr", 1], ["cfo", 2], ["coo", 3]]) {
    const staff = thickSkinned(seed);
    const [x, y] = rooms[room].exits[0].arrive;
    const player = { room, x: room === "hr" ? x + 30 : x - 30, y: y + 20, face: "down", moving: false };
    const tiers = [];
    const listen = () => {
      const said = staff.takeRemark();
      // Whoever else is near may mind how close you are, which is space.test.js.
      if (said && said.kind !== "too-close") tiers.push(said.kind === "satisfied" ? "satisfied" : said.stage);
    };
    for (let t = 0; t < 150 && tiers.length < 4; t += 0.1) {
      staff.update(0.1, player);
      listen();
    }
    const who = staff.visitor();
    assert.ok(who && Math.hypot(who.x - player.x, who.y - player.y) < 50, `${room}: ${tiers}`);
    assert.deepEqual(tiers.slice(0, 4), [0, 1, 2, 3], "patience runs out by degrees");
    player.sitting = true;
    for (let t = 0; t < 3; t += 0.1) {
      staff.update(0.1, player);
      listen();
    }
    assert.equal(tiers.at(-1), "satisfied");
    assert.equal(staff.visitor(), null);
  }
});

test("passing through a department with purpose bothers nobody", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(4));
  for (let t = 0; t < 80; t += 0.1) {
    const room = ["lobby", "hr"][Math.floor(t / 20) % 2];
    const { exits } = rooms[room];
    staff.update(0.1, { room, x: exits[0].arrive[0] + ((t % 5) * 35), y: 150, face: "right", moving: true });
    assert.equal(staff.visitor(), null);
  }
});

test("running turns far more heads than walking", () => {
  const { exits } = rooms.hr;
  const dash = (running) => {
    let looks = 0;
    const faces = new Set();
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const staff = globalThis.createStaff(rooms, seededRandom(seed));
      const seen = new Set();
      const player = { room: "hr", y: exits[0].arrive[1] + 20, face: "right", moving: true, running };
      for (let t = 0; t < 3; t += 0.05) {
        staff.update(0.05, Object.assign(player, { x: 40 + t * (running ? 98 : 55) }));
        for (const p of staff.inRoom("hr")) {
          if (p.gaze?.at !== player) continue;
          seen.add(p);
          if (running && p.sawRun && p.mood) faces.add(p.mood.kind);
        }
      }
      looks += seen.size;
    }
    return { looks, faces };
  };
  const walking = dash(false);
  const running = dash(true);
  console.log(`looks: ${walking.looks} walking, ${running.looks} running`, ...running.faces);
  assert.ok(running.looks > walking.looks * 1.5 && running.looks >= 12);
  assert.ok(running.faces.size >= 2);
});

test("allies seek each other out, and what goes on behind backs is remembered", () => {
  const kinds = new Set();
  const together = { ally: 0, enemy: 0 };
  for (const seed of [21, 22]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    const pairs = { ally: 0, enemy: 0 };
    for (const a of staff.people)
      for (const b of staff.people) {
        pairs.ally += staff.crew.isAlly(a.who, b.who);
        pairs.enemy += staff.crew.isEnemy(a.who, b.who);
      }
    for (let t = 0; t < 1500; t += 0.1) {
      staff.update(0.1, null);
      for (const p of staff.people) {
        const other = p.talk?.with || (p.plan[0]?.there && !p.plan[0].oversee && p.plan[0].friend);
        if (!other) continue;
        if (staff.crew.isAlly(p.who, other.who)) together.ally += 0.1 / pairs.ally;
        else if (staff.crew.isEnemy(p.who, other.who)) together.enemy += 0.1 / pairs.enemy;
      }
    }
    for (const event of staff.events) kinds.add(event.kind);
  }
  console.log(`seconds together per pair: allies ${together.ally.toFixed(1)}, enemies ${together.enemy.toFixed(1)}`, [...kinds]);
  assert.ok(together.ally > together.enemy * 1.5);
  assert.ok(kinds.has("gossip") && kinds.has("argument"));
  assert.ok(kinds.has("complaint") || kinds.has("sabotage"));
});

test("the outgoing say hello more than the shy", () => {
  const warm = { shy: 0, outgoing: 0 };
  const staff = globalThis.createStaff(rooms, seededRandom(3));
  for (const p of staff.people) {
    const player = { room: p.room, x: p.x + 12, y: p.y, face: "left", moving: false, sitting: true };
    for (const [kind, extraversion] of [["shy", 5], ["outgoing", 95]])
      for (let n = 0; n < 12; n++) {
        p.who.traits.extraversion = extraversion;
        const to = staff.greet(player);
        if (to !== p) continue;
        warm[kind] += ["hello", "stop"].includes(to.reply);
        to.greetedAt = -999;
      }
  }
  assert.ok(warm.outgoing > warm.shy * 1.3, JSON.stringify(warm));
});

test("engineers and IT look in on the server room", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(12));
  let inside = 0;
  for (let t = 0; t < 1500; t += 0.1) {
    staff.update(0.1, null);
    const here = staff.inRoom("servers");
    if (here.length) inside += 0.1;
    for (const p of here)
      assert.ok(p.home.seat.team === "Engineering" || p.who.job.title === "IT Support", p.who.job.title);
  }
  console.log(`server room in use: ${inside | 0}s`);
  assert.ok(inside > 40 && inside < 800);
});

test("the more neurotic, the sooner they come, the sharper they are and the less they think of you", () => {
  const loiter = (neuroticism) => {
    const seen = { wait: 0, temper: 0, remarks: 0, regard: 0 };
    for (const seed of [1, 2, 3]) {
      const staff = globalThis.createStaff(rooms, seededRandom(seed));
      for (const p of staff.people) p.who.traits.neuroticism = neuroticism;
      const before = new Map(staff.people.map((p) => [p, p.who.regard]));
      const [x, y] = rooms.hr.exits[0].arrive;
      const player = { room: "hr", x: x + 30, y: y + 20, face: "down", moving: false };
      let came = false;
      const saw = new Set(); // anybody who called in on HR, and may have gone home again
      for (let t = 0; t < 55; t += 0.1) {
        staff.update(0.1, player);
        for (const p of staff.inRoom("hr")) saw.add(p);
        if (!came && staff.visitor()) seen.wait += t;
        came ||= Boolean(staff.visitor());
        const said = staff.takeRemark();
        if (said?.kind !== "loitering") continue;
        assert.ok(said.text);
        seen.remarks++;
        seen.temper += staff.visitor().mood?.kind === "irritated" ? 1 : 0;
      }
      seen.regard += Math.min(...staff.people.map((p) => p.who.regard - before.get(p)));
      assert.ok(staff.people.filter((p) => p.home.room === "cfo" && !saw.has(p)).every((p) => p.who.regard === before.get(p)));
    }
    return { ...seen, temper: seen.temper / seen.remarks };
  };
  const scale = [5, 35, 65, 95].map(loiter);
  console.log(scale.map((s) => `waits ${s.wait | 0}s, temper ${s.temper.toFixed(1)}, regard ${s.regard | 0}`).join("; "));
  assert.ok(scale[3].temper > scale[0].temper + 0.3, "sharper by the end");
  for (let n = 1; n < scale.length; n++) {
    assert.ok(scale[n].wait < scale[n - 1].wait, "sooner");
    assert.ok(scale[n].temper >= scale[n - 1].temper, "sharper");
    assert.ok(scale[n].regard < scale[n - 1].regard, "worse");
  }
});

test("keep loitering and it goes up the chain, as far as the CEO", () => {
  let climbs = 0; // busy bosses are skipped, so not every complaint takes every step
  for (const [room, seed] of [["coo", 1], ["lobby", 2], ["sales", 4], ["hr", 3]]) {
    const staff = thickSkinned(seed);
    let when = 0;
    const player = { room, x: room === "coo" ? 440 : 270, y: room === "coo" ? 160 : 240, face: "down", moving: false };
    const ranks = [];
    const heard = new Set();
    let fetched = 0;
    for (let t = 0; t < 700 && ranks.at(-1) !== 4; t += 0.1) {
      staff.update(0.1, player);
      when = Math.round(t);
      const said = staff.takeRemark();
      if (said) assert.ok(said.text && !/undefined|{boss}/.test(said.text), said.kind);
      if (said) assert.ok(!heard.has(said.text), `said twice: ${said.text}`);
      if (said) heard.add(said.text);
      if (said?.kind === "fetching") fetched++;
      if (said?.kind === "scolding") ranks.push(said.rank);
    }
    console.log(room, `fetched ${fetched}, scolded by ranks ${ranks}, the CEO at ${when}s`);
    assert.equal(ranks.at(-1), 4, "the CEO comes in the end");
    assert.ok(ranks.every((r, n) => !n || r >= ranks[n - 1]), "nobody is followed by a junior");
    if (new Set(ranks).size > 1) climbs++;
    const ceo = staff.visitor();
    assert.equal(ceo.home.seat.rank, 4);
    assert.equal(ceo.room, room);
    player.sitting = true; // which is all the CEO wanted, once heard out
    let back = false;
    for (let t = 0; t < 120 && !back; t += 0.1) {
      staff.update(0.1, player);
      back = ceo.seated === ceo.home.seat;
    }
    assert.ok(back, "and goes back to work");
    assert.notEqual(staff.visitor(), ceo);
  }
  assert.ok(climbs >= 2, "and usually by way of somebody in between");
});

test("printing is regular, sometimes across departments, and now and then it backs up", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(6));
  const printers = ["cfo", "hr"].map((id) => staff.printer(id));
  const seen = { jobs: 0, abroad: 0, jams: 0, longest: 0, slowest: 0 };
  const jobs = new Map();
  for (let t = 0; t < 2700; t += 0.1) {
    staff.update(0.1, null);
    for (const p of staff.people) {
      const step = p.plan.find((s) => s.print);
      if (step && !jobs.has(step)) {
        jobs.set(step, t);
        seen.jobs++;
        if (step.room !== p.home.room) seen.abroad++;
      }
      if (step) seen.slowest = Math.max(seen.slowest, t - jobs.get(step));
    }
    for (const printer of printers) {
      seen.longest = Math.max(seen.longest, printer.queue.length);
      if (printer.takeSound() === "jam") seen.jams++;
    }
  }
  console.log(seen);
  assert.ok(seen.jobs > 60 && seen.jobs < 200, "regular");
  assert.ok(seen.abroad > 15 && seen.abroad < seen.jobs * 0.75, "some have to walk");
  assert.ok(seen.jams >= 3 && seen.longest >= 2, "and it backs up");
  assert.ok(seen.slowest < 420, "but nobody waits for ever");
});

test("a document keeps its looks as it changes desks", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(8));
  let followed = 0;
  for (let t = 0; t < 600; t += 0.1) {
    const couriers = staff.people.filter((p) => p.plan[0]?.deliver && !p.plan[0].handed && p.pages[0]).map((p) => [p, p.plan[0], p.pages[0]]);
    staff.update(0.1, null);
    for (const [, step, page] of couriers) {
      if (!step.handed) continue;
      const { tray, papers } = staff.desks.at(step.friend.home.seat);
      if ([...tray, ...papers].some((s) => s && s.kind === page.kind && s.shade === page.shade)) followed++;
    }
  }
  assert.ok(followed > 5, `${followed} documents arrived as they left`);
});

test("excuse me: the placid relent and forgive, the highly strung do neither", () => {
  const calm = (neuroticism) => {
    const got = { appeased: 0, unmoved: 0, forgiven: 0, not: 0, pardon: 0 };
    for (let seed = 1; seed <= 16; seed++) {
      const staff = globalThis.createStaff(rooms, seededRandom(seed));
      for (const p of staff.people) p.who.traits.neuroticism = neuroticism;
      const player = { room: "hr", x: 60, y: 160, face: "right", moving: false };
      // Bump into someone and say sorry.
      const near = staff.people.find((p) => p.room === "hr" && p.seated);
      Object.assign(player, { x: near.x + 20, y: near.y });
      staff.bump(near, player);
      assert.equal(staff.excuseMe(player), near);
      const sorry = staff.takeRemark();
      assert.equal(sorry.kind, "apology");
      got[sorry.forgiven ? "forgiven" : "not"]++;
      // Nobody is sore any more, so this only begs pardon in advance.
      assert.ok(staff.excuseMe(player));
      const word = staff.takeRemark();
      assert.equal(word.kind, "pardon");
      assert.ok(globalThis.LINES.pardon(word) && globalThis.LINES.apology(sorry));
      got.pardon++;
      // Then hang about until someone comes, and plead.
      Object.assign(player, { x: 60, y: 160 });
      for (let t = 0; t < 90; t += 0.1) {
        staff.update(0.1, player);
        if (staff.takeRemark()?.kind !== "loitering") continue;
        staff.excuseMe(player);
        const answer = staff.takeRemark();
        assert.ok(globalThis.LINES[answer.kind](answer));
        got[answer.kind]++;
        if (answer.kind === "appeased") assert.equal(staff.visitor(), null);
        else assert.ok(staff.visitor(), "still here");
        break;
      }
    }
    return got;
  };
  const [placid, normal, tense] = [5, 50, 95].map(calm);
  console.log(placid, normal, tense);
  assert.ok(placid.appeased >= 9 && normal.appeased === 0 && tense.appeased === 0);
  assert.ok(normal.unmoved >= 13 && tense.unmoved >= 13);
  assert.ok(placid.forgiven > normal.forgiven && normal.forgiven > tense.forgiven);
});

/** Loiter in a department until somebody of `rank` has come over and spoken. */
function provoke(staff, player, rank) {
  for (let t = 0; t < 900; t += 0.1) {
    staff.update(0.1, player);
    const said = staff.takeRemark();
    if (said?.kind === "scolding" && said.rank >= rank) return staff.visitor();
  }
  assert.fail(`nobody of rank ${rank} came`);
}

test("walk out on a manager and they come after you, then go to their boss", () => {
  let tried = 0;
  for (const seed of [2, 3, 4, 6]) {
    const staff = thickSkinned(seed);
    const player = { room: "coo", x: 440, y: 160, face: "down", moving: false };
    const boss = provoke(staff, player, 2);
    if (boss.home.seat.rank > 3) continue; // everyone else was out
    tried++;
    const heard = [];
    const listen = (seconds) => {
      for (let t = 0; t < seconds; t += 0.1) {
        staff.update(0.1, player);
        const said = staff.takeRemark();
        if (said) heard.push([said.kind, said.rank]);
      }
    };
    // Off to the break room. They follow, whatever department it is.
    Object.assign(player, { room: "break", x: 150, y: 110 });
    for (let n = 0; n < 390 && !heard.some(([kind]) => kind === "chasing"); n++) listen(0.1);
    assert.equal(boss.room, "break", "after you");
    assert.ok(heard.some(([kind]) => kind === "chasing"), `${heard}`);
    assert.equal(staff.visitor(), boss);
    // And again.
    Object.assign(player, { room: "sales", x: 440, y: 160 });
    for (let t = 0; t < 400 && !heard.some(([, rank]) => rank > boss.home.seat.rank); t += 5) listen(5);
    const above = staff.visitor();
    assert.ok(above.home.seat.rank > boss.home.seat.rank, `their boss comes: ${heard}`);
    assert.equal(above.room, player.room);
  }
  assert.ok(tried > 1);
});

test("hear a manager out and they let you go", () => {
  const staff = thickSkinned(2);
  const player = { room: "coo", x: 440, y: 160, face: "down", moving: false };
  const boss = provoke(staff, player, 2);
  let released = false;
  for (let t = 0; t < 20 && !released; t += 0.1) {
    staff.update(0.1, player);
    released = staff.takeRemark()?.kind === "releasing";
  }
  assert.ok(released && staff.visitor() === boss);
  Object.assign(player, { room: "lobby", x: 270, y: 240 });
  staff.update(0.1, player);
  assert.equal(staff.visitor(), null, "no hard feelings, or not many");
});

test("ignore the CEO and you are warned, then fired", () => {
  for (const flee of [false, true]) {
    const staff = thickSkinned(5);
    const player = { room: "coo", x: 440, y: 160, face: "down", moving: false };
    const ceo = provoke(staff, player, 4);
    const kinds = [];
    const hideouts = [["break", 150, 110], ["sales", 440, 160], ["hr", 60, 160]];
    for (let t = 0; t < 300 && kinds.at(-1) !== "fired"; t += 0.1) {
      if (flee && staff.visitor() === ceo && ceo.room === player.room && Math.hypot(ceo.x - player.x, ceo.y - player.y) < 35 && kinds.at(-1) !== "gone") {
        const [room, x, y] = hideouts.shift();
        Object.assign(player, { room, x, y });
        kinds.push("gone");
      }
      staff.update(0.1, player);
      const said = staff.takeRemark();
      if (!said) continue;
      kinds.push(said.kind);
      if (said.kind === "fired") assert.ok(said.text && said.by === ceo.who.name && said.reason);
    }
    console.log(flee ? "fleeing:" : "standing:", kinds.join(", "));
    assert.equal(kinds.at(-1), "fired");
    assert.equal(kinds.filter((k) => k === "warning").length, 1, "but not without warning");
    assert.equal(staff.visitor(), null);
  }
});

test("there are hundreds of remarks, matched to temperament, and none is used up early", () => {
  assert.ok(globalThis.createRemarks.total > 300);
  const remarks = globalThis.createRemarks(seededRandom(1));
  assert.deepEqual(remarks.voiceOf({ neuroticism: 5, agreeableness: 95 }), [0, 2]);
  assert.deepEqual(remarks.voiceOf({ neuroticism: 95, agreeableness: 5 }), [2, 0]);
  assert.ok(remarks.toneOf({ neuroticism: 90, agreeableness: 10 }) > remarks.toneOf({ neuroticism: 10, agreeableness: 90 }));
  const first = Array.from({ length: 5 }, () => remarks.loitering([1, 1], 0));
  assert.equal(new Set(first).size, 5, "all five before any comes round again");
  const said = new Set();
  for (let n = 0; n < 5; n++) assert.ok(remarks.loitering([1, 1], 4, said));
  assert.equal(remarks.loitering([1, 1], 4, said), undefined, "and one person never repeats themselves");
});

test("whoever tells you off says what for, and a chat tried in the middle of it is part of it", () => {
  require("../src/journal.js");
  const staff = thickSkinned(3);
  const [x, y] = rooms.coo.exits[0].arrive;
  const player = { room: "coo", x: x - 30, y: y + 20, face: "down", moving: false };
  const journal = globalThis.createJournal({}, () => 1);
  const run = (seconds, until = () => false) => {
    for (let t = 0; t < seconds && !until(); t += 0.1) {
      staff.update(0.1, player);
      for (const incident of staff.takeIncidents()) journal.incident(incident);
      staff.takeRemark();
    }
  };
  const told = () => journal.entries.find((e) => e.tag === "told-off" && e.story);
  run(200, () => told()?.seen.length > 1);
  const entry = told();
  assert.match(entry.seen[0], /came over because you were (standing|wandering) about in the Operations department with nothing to do.*They said: \u201c/);
  assert.match(entry.seen[1], /hadn't moved on.*the second time: \u201c/);
  const chat = staff.startChat(player);
  assert.equal(chat.patience, 0);
  journal.begin({ who: chat.who.who, line: chat.line, room: "here", doing: "there", refused: true, why: chat.why, story: chat.story });
  assert.equal(journal.end("They wouldn't talk to you."), null);
  assert.match(entry.seen.at(-1), /You tried to start a chat instead/);
  assert.equal(journal.entries.filter((e) => e.who?.name === entry.who.name).length, 1, "one story");
  player.room = "lobby";
  run(3);
  assert.match(entry.seen.at(-1), /You left the room/);
});
