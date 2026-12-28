// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
require("../src/world.js");
require("../src/staff.js");
require("../src/furniture.js");

const { rooms } = globalThis.BIZSIM;
const { arrival, findPath } = globalThis.World;
const seats = Object.values(rooms).flatMap((r) => r.seats);

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

test("everyone has their own desk, with one or two to spare", () => {
  const owners = seats.map((s) => s.person).filter((p) => p !== null);
  assert.equal(new Set(owners).size, owners.length);
  assert.equal(owners.length, globalThis.BIZSIM.people - 1, "everyone but the player");
  const spare = seats.length - owners.length;
  assert.ok(spare >= 1 && spare <= 2, `${spare} spare desks`);
});

test("every desk and piece of furniture can be reached", () => {
  for (const [id, room] of Object.entries(rooms)) {
    const door = arrival(room, room.exits[0].to);
    const spots = [
      ...room.uses.map((u) => [u.kind, u.at]),
      ...room.seats.flatMap((s) => [["aisle", s.aisle], ["visit", s.visit]]),
    ];
    for (const [what, [x, y]] of spots)
      assert.ok(findPath(room, door, { x, y }, 12), `${id}: ${what} at ${x},${y}`);
  }
});

const { isFree, reach } = globalThis.World;
const usable = (u) => Boolean(globalThis.FURNITURE[u.kind]);

test("only seats, readable things and slow appliances can be used", () => {
  const kinds = new Set(Object.values(rooms).flatMap((r) => r.uses.filter(usable).map((u) => u.kind)));
  for (const scenery of ["plant", "picture", "window", "fireplace", "safe", "cabinet"])
    assert.ok(!kinds.has(scenery), scenery);
  for (const kind of kinds) assert.ok(globalThis.FURNITURE[kind].say(), kind);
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

test("everyone reports to a director, and each team has one lead", () => {
  for (const id of ["cfo", "coo", "cao"]) {
    const list = rooms[id].seats;
    assert.equal(list.filter((s) => s.rank === 3).length, 1, id);
    const teams = new Set(list.filter((s) => s.rank < 3).map((s) => s.team));
    assert.equal(teams.size, 3, id);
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
    scratch: 0, phone: 0, glance: 0, think: 0, read: 0, sip: 0, stretch: 0, move: 0 };
  let lobby = 0;
  let steps = 0;
  for (let t = 0; t < 3600; t += DT) {
    staff.update(DT, null);
    steps++;
    if (staff.playing("lobby")) seen.chess += DT;
    if (staff.people.some((p) => p.bubble === "hurry")) seen.hurry++;
    if (staff.people.some((p) => p.pause > 0)) seen.paused++;
    if (staff.meeting()?.phase === "on") seen.meeting += DT;
    seen.papers = Math.max(seen.papers, staff.papers.length);
    for (const p of staff.people) if (p.fidget) seen[p.fidget.kind] += DT;
    const away = {};
    for (const p of staff.people) {
      const inMeeting = p.plan.some((step) => step.meeting);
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
    assert.ok(Math.max(0, ...Object.values(away)) <= 2, "departments stay mostly full");
  }
  assert.ok(seen.sofa > 0 && seen.chat > 0, "people sit and chat");
  assert.ok(seen.stood > 0, "someone stands up for their director");
  assert.ok(seen.paused > 0, "people stop to say hello");
  assert.ok(seen.hurry > 0, "someone passes in a hurry");
  assert.ok(seen.chess > 100 && seen.chess < 1500, `chess is occasional: ${seen.chess | 0}s`);
  assert.ok(seen.papers > 0, "documents land on desks");
  assert.ok(seen.scratch > 0 && seen.glance > 0, "people fidget and glance");
  assert.ok(seen.phone < seen.read / 3, "phones stay rare");
  for (const kind of ["read", "sip", "stretch", "think", "move"]) assert.ok(seen[kind] > 0, kind);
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
  assert.equal(staff.takeInterruption(), false);
  staff.update(0.1, { room: "conference", x: 80, y: 200, moving: true });
  assert.equal(staff.takeInterruption(), true);
  staff.update(0.1, { room: "conference", x: 80, y: 200, moving: true });
  const present = members.filter((p) => p.room === "conference");
  for (const p of present.filter((q) => q.seated)) assert.equal(p.fidget?.kind, "glance");
  assert.ok(present.every((p) => !p.bubble), "nobody speaks");
  assert.equal(staff.takeInterruption(), false, "only the once");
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
        if (p.hello) seen.hello.add(encounter);
        if (p.wants) seen.wants.add(encounter);
      }
    }
  }
  const { met, hello, wants } = seen;
  console.log(`met ${met.size}, greeted by ${hello.size}, hovered over by ${wants.size}`);
  assert.ok(wants.size > 0 && hello.size > 0);
  assert.ok(hello.size + wants.size < met.size * 0.35);
});
