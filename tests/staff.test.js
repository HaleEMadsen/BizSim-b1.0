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

test("all furniture has something to say", () => {
  for (const room of Object.values(rooms))
    for (const { kind } of room.uses) assert.ok(globalThis.FURNITURE[kind]?.say(), kind);
});

test("over an hour, people come and go and always get back to their desks", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(11));
  const DT = 0.1;
  const trips = new Map();
  const seen = { sofa: 0, chat: 0 };
  let lobby = 0;
  let steps = 0;
  for (let t = 0; t < 3600; t += DT) {
    staff.update(DT, null);
    steps++;
    const away = {};
    for (const p of staff.people) {
      if (p.plan.length) away[p.home.room] = (away[p.home.room] || 0) + 1;
      if (p.room === "lobby" && !p.seated) lobby++;
      if (p.seated?.sofa) seen.sofa++;
      if (p.bubble) seen.chat++;
      if (!p.plan.length) trips.delete(p);
      else {
        trips.set(p, (trips.get(p) || 0) + DT);
        assert.ok(trips.get(p) < 180, `person ${p.look} is stuck in ${p.room}`);
      }
    }
    assert.ok(Math.max(0, ...Object.values(away)) <= 2, "departments stay mostly full");
  }
  assert.ok(seen.sofa > 0 && seen.chat > 0, "people sit and chat");
  const inLobby = lobby / steps;
  assert.ok(inLobby > 0.4 && inLobby < 3.2, `${inLobby.toFixed(1)} people crossing the lobby`);
  console.log(`crossing the lobby: ${inLobby.toFixed(2)}`);
});
