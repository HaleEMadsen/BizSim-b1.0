// What the player overhears, with staff who do exactly as they're told, and then with the real ones.
const test = require("node:test");
const assert = require("node:assert/strict");
for (const file of ["../assets/data.js", "../src/rng.js", "../src/earshot.js"]) require(file);
const { rooms } = globalThis.BIZSIM;

/** An office where `people` are wherever they say, and a record of what was heard. */
function office(people) {
  const heard = [];
  let talkers = [];
  const ears = createEarshot({ rooms, effect: (name, place) => heard.push([name, place]), chatter: (list) => (talkers = list) });
  const staff = { inRoom: (id) => people.filter((p) => p.room === id) };
  const player = { room: "break", x: 120, y: 120 };
  return { heard, player, talkers: () => talkers, names: () => heard.map(([name]) => name), tick: (dt = 0.1) => ears.update(dt, player, staff) };
}
const somebody = (id, more = {}) => ({ who: { id, sex: id % 2 ? "man" : "woman" }, room: "break", x: 100, y: 100, plan: [], moving: false, ...more });

test("an appliance is heard once, when somebody starts on it", () => {
  const p = somebody(1, { plan: [{ there: false, thing: { kind: "fridge" } }] });
  const o = office([p]);
  o.tick();
  assert.deepEqual(o.names(), []);
  p.plan[0].there = true;
  for (let n = 0; n < 20; n++) o.tick();
  assert.deepEqual(o.names(), ["fridge"]);
});

test("walking into a room doesn't set off what was already going on there", () => {
  const p = somebody(1, { plan: [{ there: true, thing: { kind: "coffee" } }] });
  const o = office([p, somebody(2)]);
  o.tick();
  o.tick();
  assert.deepEqual(o.names(), []);
});

test("the door goes when somebody comes or leaves, but not over and over", () => {
  const [a, b] = [somebody(1, { room: "lobby" }), somebody(2)];
  const o = office([a, b]);
  for (let n = 0; n < 40; n++) o.tick();
  a.room = "break";
  o.tick();
  assert.deepEqual(o.names(), ["door"]);
  b.room = "lobby";
  o.tick();
  assert.deepEqual(o.names(), ["door"], "too soon after the last");
  for (let n = 0; n < 110; n++) o.tick();
  a.room = "lobby";
  o.tick();
  assert.deepEqual(o.names(), ["door", "door"]);
});

test("a conversation is heard while somebody is speaking, louder close by and from the right side", () => {
  const [near, far] = [somebody(1, { bubble: "talk", x: 110 }), somebody(2, { bubble: "talk", x: 230 })];
  const o = office([near, far, somebody(3, { bubble: "wait" })]);
  o.tick();
  const [a, b] = o.talkers();
  assert.equal(o.talkers().length, 2);
  assert.ok(a.gain > b.gain && a.pan < 0 && b.pan > 0);
  near.bubble = far.bubble = false;
  o.tick();
  assert.equal(o.talkers().length, 0);
});

test("whoever the player is talking to isn't background chatter", () => {
  const p = somebody(1, { bubble: "talk" });
  const o = office([p]);
  o.player.partner = p;
  o.tick();
  assert.equal(o.talkers().length, 0);
});

test("at your own desk you're spared other people's talk, unless it's for you and won't wait", () => {
  const talker = somebody(1, { bubble: "talk", x: 110 });
  const settled = [];
  let pressing = false;
  let talkers = [];
  const ears = createEarshot({ rooms, effect() {}, chatter: (list) => (talkers = list), settle: (on) => settled.push(on) });
  const staff = { inRoom: () => [talker], pressing: () => pressing };
  const hear = (atDesk) => (ears.update(0.1, { room: "break", x: 120, y: 120, atDesk }, staff), talkers.length);
  assert.equal(hear(false), 1);
  assert.equal(hear(true), 0);
  assert.deepEqual(settled, [false, true], "and the murmur of the room goes too");
  pressing = true;
  assert.equal(hear(true), 1);
});

test("a stray keyboard or telephone is heard from people at work, and only now and then", () => {
  const seat = {};
  const count = (atDesk, more = {}) => {
    const heard = { typing: 0, phone: 0 };
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const ears = createEarshot({ rooms, effect: (name, { gain }) => (heard[name]++, assert.ok(gain >= 0.4)), chatter() {}, random });
    const p = somebody(1, { home: { seat }, seated: seat, ...more });
    for (let t = 0; t < 1800; t += 0.5) ears.update(0.5, { room: "break", x: 230, y: 200, atDesk }, { inRoom: () => [p] });
    return heard;
  };
  const [about, sitting] = [count(false), count(true)];
  assert.ok(about.typing > 40 && about.typing < 100 && about.phone > 5 && about.phone < 16, JSON.stringify(about));
  assert.ok(sitting.typing > 20 && sitting.typing < about.typing && sitting.phone > 3, JSON.stringify(sitting));
  assert.deepEqual(count(true, { nap: 5 }), { typing: 0, phone: 0 });
});
