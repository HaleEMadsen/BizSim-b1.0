// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
for (const name of ["rng", "pace", "pacing"]) require(`../src/${name}.js`);
const { createPacing, createDice, createRandom, seedFrom } = globalThis;

function run(seed, offers) {
  const state = {};
  const pacing = createPacing(state, (word) => createDice(createRandom(seedFrom(seed, word))));
  for (const [kind, offer] of Object.entries(offers)) pacing.offer(kind, offer);
  return { state, quarters: Array.from({ length: 20 }, (_, k) => pacing.deal(k + 1).slice()), pacing };
}
const ALL = { hard: { share: 7 }, negotiation: { share: 7 }, crisis: { share: 3, most: 4, from: 3 }, sidelining: { share: 2, most: 2, from: 5, to: 17 } };

test("about one drama a quarter, never three, never two in a month, and quiet quarters", () => {
  const totals = { all: 0 };
  const shapes = [0, 0, 0];
  for (let seed = 0; seed < 400; seed++) {
    const { quarters } = run(seed, ALL);
    assert.equal(quarters[0].length, 0);
    quarters.forEach((events, k) => {
      assert.ok(events.length <= 2);
      assert.equal(new Set(events.map((e) => e.m)).size, events.length);
      assert.equal(new Set(events.map((e) => e.kind)).size, events.length);
      for (const e of events) assert.equal(Math.ceil(e.m / 3), k + 1);
      if (k) shapes[events.length]++;
      for (const e of events) totals[e.kind] = (totals[e.kind] ?? 0) + 1;
      totals.all += events.length;
    });
    for (const kind of ["crisis", "sidelining"]) assert.ok(quarters.flat().filter((e) => e.kind === kind).length <= ALL[kind].most);
  }
  for (const key in totals) totals[key] /= 400;
  console.log(totals, shapes.map((s) => Math.round(s / 76) + "%"));
  assert.ok(totals.all > 15 && totals.all < 21);
  assert.ok(totals.crisis > 2 && totals.crisis < 4);
  assert.ok(shapes[0] / 7600 > 0.15 && shapes[2] / 7600 > 0.08);
});

test("one feature on its own doesn't fill the calendar", () => {
  for (let seed = 0; seed < 50; seed++) assert.ok(run(seed, { hard: ALL.hard }).quarters.flat().length <= 10);
});

test("a deal is remembered, and what the player brings on themselves counts", () => {
  const { pacing, state } = run(3, ALL);
  assert.deepEqual(pacing.deal(9), pacing.inQuarter(9));
  const again = createPacing(JSON.parse(JSON.stringify(state)), () => assert.fail("nothing to roll"));
  assert.deepEqual(again.deal(9), pacing.inQuarter(9));
  const fresh = createPacing({}, (word) => createDice(createRandom(seedFrom(1, word))));
  fresh.offer("hard", { share: 20 });
  fresh.book("crisis", 4);
  fresh.book("sidelining", 5);
  assert.equal(fresh.deal(2).length, 2);
});
