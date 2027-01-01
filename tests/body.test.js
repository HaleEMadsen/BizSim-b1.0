const test = require("node:test");
const assert = require("node:assert/strict");

for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "library/mannerisms", "body", "tells"]) require(`../src/${name}.js`);
const { createBody, createTells, createRandom, MANNERISMS, TICS, bodyParts } = globalThis;

const person = (id, traits = {}, more = {}) => ({
  id, name: `P${id}`, age: "middle-aged", job: { rank: 1 }, regard: 0, busyness: 40, traits: { extraversion: 50, agreeableness: 50, neuroticism: 50, conscientiousness: 50, ...traits }, ...more,
});
const standing = (who) => ({ who, x: 100, y: 100, face: "down", seated: null, home: { seat: {} }, moving: false });
const player = { x: 100, y: 130 };

/** Seconds spent with crossed arms and the like in `talks` talks of a minute each. */
function watch(who, feelings, talks = 60, seed = 3) {
  const body = createBody({ random: createRandom(seed) });
  const spent = {};
  for (let n = 0; n < talks; n++) {
    const p = standing(who);
    for (let t = 0; t < 60; t += 0.1) {
      body.ease(p, 0.1);
      body.talk(p, 0.1, { to: player, off: () => ({ x: 20, y: 20 }), leanings: () => feelings });
      for (const sign of [p.body.arms, p.body.turn && "turn", p.body.face, p.glance && "glance"]) if (sign) spent[sign] = (spent[sign] ?? 0) + 0.1 / talks;
    }
  }
  return spent;
}

test("everybody has a way of standing, and keeps it", () => {
  const body = createBody();
  const again = createBody();
  const rests = new Set();
  for (let id = 0; id < 40; id++) {
    const way = body.wayOf(person(id));
    assert.deepEqual(way, again.wayOf(person(id)));
    rests.add(way.rest);
  }
  assert.ok(rests.size >= 4, [...rests].join());
});

test("a feeling shows over a minute's talk, but the friendly do all of it too", () => {
  const body = createBody();
  const who = Array.from({ length: 60 }, (_, id) => person(id)).find((p) => body.wayOf(p).rest === null);
  const warm = watch(who, { warm: 3, plain: 2, cold: 0.1 });
  const cold = watch(who, { warm: 0.2, plain: 2, cold: 3 });
  assert.ok(cold.crossed > (warm.crossed ?? 0) * 2, "the cold cross their arms more");
  assert.ok(cold.crossed < 30, "and not all the time");
  // On somebody who always stands so, it says much less.
  const always = Array.from({ length: 60 }, (_, id) => person(id)).find((p) => body.wayOf(p).rest === "crossed");
  assert.ok(watch(always, { warm: 3, plain: 2 }).crossed > cold.crossed * 0.6);
  const busy = watch(who, { busy: 3, plain: 1 });
  assert.ok(busy.turn > (warm.turn ?? 0) * 2);
});

test("walking off ends it, and everything that's over is put back", () => {
  const body = createBody({ random: createRandom(1) });
  const p = standing(person(1));
  for (const what of Object.keys(bodyParts.LASTS)) assert.ok(body.move(p, what, { to: player }), what);
  for (let t = 0; t < 20; t += 0.1) body.ease(p, 0.1);
  assert.deepEqual([p.body.arms, p.body.dx, p.body.turn, p.body.face, p.body.droop, p.glance], [null, 0, 0, null, false, null]);
  body.move(p, "crossed");
  p.moving = true;
  body.ease(p, 0.1);
  assert.equal(p.body, null);
  assert.equal(body.move(p, "crossed"), false);
});

test("nobody on their feet pushes a chair or rolls a pen, and every movement named can be made", () => {
  const body = createBody();
  const tells = createTells({ random: createRandom(4), body });
  for (let n = 0; n < 800; n++) {
    const tell = tells.of(person(n % 30), ["open", "refused", "thinking"][n % 3], { seated: false });
    if (tell) assert.doesNotMatch(tell.text, /\b(pen|chair|desk|screen|cup|folder)\b/i);
  }
  const known = new Set([...Object.keys(bodyParts.LASTS), "none", "aside", "frown", "scratch", "think", "read", "tidy", "stretch", "phone"]);
  for (const [text, act] of [...Object.values(MANNERISMS).flat(), ...TICS]) assert.ok(known.has(act), `${text} ${act}`);
  for (const list of Object.values(bodyParts.SHOWS)) for (const what of Object.keys(list)) assert.ok(bodyParts.LASTS[what], what);
});
