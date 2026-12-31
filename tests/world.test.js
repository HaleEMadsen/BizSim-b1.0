// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
require("../src/world.js");

const { rooms } = globalThis.BIZSIM;
const { DIRS, isFree, exitAt, arrival, findPath } = globalThis.World;

test("every exit leads to a room that leads back", () => {
  for (const [id, room] of Object.entries(rooms))
    for (const exit of room.exits)
      assert.ok(rooms[exit.to].exits.some((e) => e.to === id), `${id} -> ${exit.to}`);
});

test("you arrive standing somewhere free, not in a doorway", () => {
  for (const [id, room] of Object.entries(rooms))
    for (const { to } of room.exits) {
      const at = arrival(room, to);
      assert.ok(isFree(room, at.x, at.y), `${to} -> ${id}`);
      assert.equal(exitAt(room, at.x, at.y, at.face), undefined);
    }
});

test("walking on from each arrival point goes through the doorway", () => {
  for (const [id, room] of Object.entries(rooms))
    for (const exit of room.exits) {
      let [x, y] = exit.arrive;
      const [dx, dy] = DIRS[exit.face];
      while (!exitAt(room, x, y, exit.face)) {
        x += dx;
        y += dy;
        assert.ok(isFree(room, x, y), `${id} -> ${exit.to} is blocked at ${x},${y}`);
      }
    }
});

test("every exit can be reached from every other", () => {
  for (const [id, room] of Object.entries(rooms))
    for (const a of room.exits)
      for (const b of room.exits) {
        const path = findPath(room, arrival(room, a.to), arrival(room, b.to), 8);
        assert.ok(path, `${id}: ${a.to} -> ${b.to}`);
      }
});

test("paths never cross furniture", () => {
  const room = rooms.lobby;
  const path = findPath(room, arrival(room, "cfo"), arrival(room, "break"));
  for (let n = 1; n < path.length; n++) {
    const [a, b] = [path[n - 1], path[n]];
    const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    for (let s = 0; s <= steps; s++)
      assert.ok(isFree(room, a.x + ((b.x - a.x) * s) / steps, a.y + ((b.y - a.y) * s) / steps));
  }
});

test("the lobby has a wide path on both sides of the receptionist", () => {
  const free = (x) => isFree(rooms.lobby, x, 160);
  let left = 0;
  let right = 0;
  for (let x = 161; free(x - 5); x--) left++;
  for (let x = 239; free(x + 5); x++) right++;
  assert.ok(left >= 32, `left path has ${left}px of room to move`);
  assert.ok(right >= 32, `right path has ${right}px of room to move`);
});

test("people crossing the lobby keep their distance from the receptionist", () => {
  const room = rooms.lobby;
  const receptionist = { x: 200, y: 128 };
  for (const a of room.exits)
    for (const b of room.exits) {
      if (a === b) continue;
      const path = findPath(room, arrival(room, a.to), arrival(room, b.to), 8);
      for (let n = 1; n < path.length; n++) {
        const [p, q] = [path[n - 1], path[n]];
        for (let t = 0; t <= 1; t += 0.05) {
          const gap = Math.hypot(
            p.x + (q.x - p.x) * t - receptionist.x,
            p.y + (q.y - p.y) * t - receptionist.y,
          );
          assert.ok(gap >= 16, `${a.to} -> ${b.to} passes ${gap.toFixed()}px away`);
        }
      }
    }
});
